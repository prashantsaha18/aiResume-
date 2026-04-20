import logging
from google import genai
from google.genai import types
from django.conf import settings
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import Conversation, Message
from .serializers import ConversationSerializer, ConversationListSerializer, MessageSerializer

logger = logging.getLogger(__name__)

GEMINI_MODEL = 'gemini-2.0-flash'

SYSTEM_PROMPT = """You are an expert career coach and resume specialist with 15+ years of experience.
You help users with:
- Resume writing, optimization, and ATS strategies
- Job searching, applications, and cover letters
- Interview preparation and salary negotiation
- Career transitions and skill development
- LinkedIn profile optimization
- Professional branding

Be concise, specific, and actionable. Give concrete examples. Use bullet points sparingly — only when listing 3+ distinct items. 
Always tailor advice to the user's specific situation."""


def get_client():
    return genai.Client(api_key=settings.GEMINI_API_KEY)


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def conversations(request):
    if request.method == 'GET':
        convs = Conversation.objects.filter(user=request.user)
        serializer = ConversationListSerializer(convs, many=True)
        return Response(serializer.data)

    # POST: create new conversation
    title = request.data.get('title', 'New Conversation')
    conv = Conversation.objects.create(user=request.user, title=title)
    return Response(ConversationSerializer(conv).data, status=status.HTTP_201_CREATED)


@api_view(['GET', 'DELETE'])
@permission_classes([IsAuthenticated])
def conversation_detail(request, pk):
    try:
        conv = Conversation.objects.get(pk=pk, user=request.user)
    except Conversation.DoesNotExist:
        return Response({'error': 'Not found'}, status=404)

    if request.method == 'DELETE':
        conv.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    serializer = ConversationSerializer(conv)
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def send_message(request, pk):
    """Send a message and get AI response."""
    try:
        conv = Conversation.objects.get(pk=pk, user=request.user)
    except Conversation.DoesNotExist:
        return Response({'error': 'Conversation not found'}, status=404)

    user_text = request.data.get('message', '').strip()
    if not user_text:
        return Response({'error': 'message is required'}, status=400)

    # Save user message
    Message.objects.create(conversation=conv, role='user', content=user_text)

    # Build chat history for Gemini (last 10 messages for context)
    history_qs = conv.messages.order_by('-created_at')[1:11]  # exclude the one we just saved
    contents = []
    # Add system prompt as first user message (new SDK pattern)
    contents.append(types.Content(
        role='user',
        parts=[types.Part(text=SYSTEM_PROMPT)]
    ))
    contents.append(types.Content(
        role='model',
        parts=[types.Part(text='Understood. I am ready to help as your expert career coach and resume specialist.')]
    ))
    for msg in reversed(list(history_qs)):
        role = 'model' if msg.role == 'assistant' else 'user'
        contents.append(types.Content(role=role, parts=[types.Part(text=msg.content)]))
    # Add the current user message
    contents.append(types.Content(role='user', parts=[types.Part(text=user_text)]))

    try:
        client = get_client()
        response = client.models.generate_content(model=GEMINI_MODEL, contents=contents)
        ai_text = response.text.strip()

        # Save AI response
        ai_msg = Message.objects.create(conversation=conv, role='assistant', content=ai_text)

        # Update conversation title from first message
        if conv.messages.count() <= 2:
            title_words = user_text[:50]
            conv.title = title_words + ('...' if len(user_text) > 50 else '')
            conv.save(update_fields=['title', 'updated_at'])

        return Response({
            'user_message': {'role': 'user', 'content': user_text},
            'ai_message': MessageSerializer(ai_msg).data
        })

    except Exception as e:
        logger.error(f"Gemini chat error: {e}")
        return Response({'error': str(e)}, status=500)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def quick_chat(request):
    """Stateless single-turn chat (no conversation saved)."""
    message = request.data.get('message', '').strip()
    context = request.data.get('context', '')
    if not message:
        return Response({'error': 'message is required'}, status=400)

    try:
        client = get_client()
        prompt = f"{context}\n\nUser question: {message}" if context else message
        # Prepend system prompt for stateless calls
        contents = [
            types.Content(role='user', parts=[types.Part(text=SYSTEM_PROMPT)]),
            types.Content(role='model', parts=[types.Part(text='Understood. I am ready to help.')]),
            types.Content(role='user', parts=[types.Part(text=prompt)]),
        ]
        response = client.models.generate_content(model=GEMINI_MODEL, contents=contents)
        return Response({'reply': response.text.strip()})
    except Exception as e:
        logger.error(f"quick_chat error: {e}")
        return Response({'error': str(e)}, status=500)
