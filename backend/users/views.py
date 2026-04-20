from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from .serializers import UserSerializer, UserUpdateSerializer
from .models import User


class ProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)

    def patch(self, request):
        serializer = UserUpdateSerializer(request.user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(UserSerializer(request.user).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def sync_user(request):
    """Called after Firebase login to ensure user exists in PostgreSQL."""
    user = request.user
    serializer = UserSerializer(user)
    return Response({
        'message': 'User synced successfully',
        'user': serializer.data,
        'created': False
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def dashboard_stats(request):
    user = request.user
    from resumes.models import Resume
    from analysis.models import Analysis

    resume_count = Resume.objects.filter(user=user).count()
    version_count = Resume.objects.filter(user=user).count()
    analysis_count = Analysis.objects.filter(resume__user=user).count()
    latest_analysis = Analysis.objects.filter(resume__user=user).order_by('-created_at').first()

    return Response({
        'resume_count': resume_count,
        'version_count': version_count,
        'analysis_count': analysis_count,
        'latest_ats_score': latest_analysis.ats_score if latest_analysis else 0,
        'plan': user.plan,
        'credits_used': user.credits_used,
    })
