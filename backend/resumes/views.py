import fitz  # PyMuPDF
import logging
from django.shortcuts import get_object_or_404
from rest_framework import status, viewsets
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser

from .models import Resume, ResumeFile
from .serializers import ResumeSerializer, ResumeListSerializer, ResumeFileSerializer

logger = logging.getLogger(__name__)


class ResumeViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    parser_classes = [JSONParser, MultiPartParser, FormParser]

    def get_queryset(self):
        return Resume.objects.filter(user=self.request.user).order_by('-updated_at')

    def get_serializer_class(self):
        if self.action == 'list':
            return ResumeListSerializer
        return ResumeSerializer

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=True, methods=['post'], url_path='duplicate')
    def duplicate(self, request, pk=None):
        """Create a copy of a resume as a new version."""
        original = self.get_object()
        original.pk = None
        original.name = f"{original.name} (Copy)"
        original.is_primary = False
        count = Resume.objects.filter(user=request.user).count()
        original.version_number = count + 1
        original.save()
        serializer = ResumeSerializer(original, context={'request': request})
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'], url_path='set-primary')
    def set_primary(self, request, pk=None):
        """Set this resume as the primary resume."""
        Resume.objects.filter(user=request.user).update(is_primary=False)
        resume = self.get_object()
        resume.is_primary = True
        resume.save()
        return Response({'message': 'Primary resume updated'})

    @action(detail=False, methods=['get'], url_path='primary')
    def primary(self, request):
        """Get the primary resume."""
        resume = Resume.objects.filter(user=request.user, is_primary=True).first()
        if not resume:
            resume = Resume.objects.filter(user=request.user).first()
        if not resume:
            return Response({'message': 'No resume found'}, status=404)
        serializer = ResumeSerializer(resume, context={'request': request})
        return Response(serializer.data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def upload_pdf(request):
    """Upload a PDF resume and extract text using PyMuPDF."""
    if 'file' not in request.FILES:
        return Response({'error': 'No file provided'}, status=400)

    file = request.FILES['file']
    if not file.name.lower().endswith('.pdf'):
        return Response({'error': 'Only PDF files are supported'}, status=400)

    if file.size > 10 * 1024 * 1024:
        return Response({'error': 'File size exceeds 10MB limit'}, status=400)

    try:
        pdf_bytes = file.read()
        doc = fitz.open(stream=pdf_bytes, filetype="pdf")
        text_parts = []
        for page in doc:
            text_parts.append(page.get_text("text"))
        doc.close()
        extracted_text = '\n'.join(text_parts).strip()

        if not extracted_text:
            return Response({'error': 'Could not extract text from PDF. The file may be scanned/image-based.'}, status=400)

        # Optionally save the file
        resume_id = request.data.get('resume_id')
        resume_file = None
        if resume_id:
            try:
                resume = Resume.objects.get(id=resume_id, user=request.user)
                file.seek(0)
                resume_file = ResumeFile.objects.create(
                    resume=resume,
                    file=file,
                    file_type='pdf',
                    extracted_text=extracted_text
                )
            except Resume.DoesNotExist:
                pass

        return Response({
            'text': extracted_text,
            'pages': len(text_parts),
            'file_id': resume_file.id if resume_file else None,
            'word_count': len(extracted_text.split())
        })

    except Exception as e:
        logger.error(f"PDF extraction error: {e}")
        return Response({'error': f'Failed to process PDF: {str(e)}'}, status=500)
