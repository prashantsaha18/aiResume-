import json
import logging
from google import genai
from django.conf import settings
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from resumes.models import Resume
from .models import Analysis, JobMatch
from .serializers import AnalysisSerializer, JobMatchSerializer

logger = logging.getLogger(__name__)

GEMINI_MODEL = 'gemini-2.0-flash'


def get_client():
    return genai.Client(api_key=settings.GEMINI_API_KEY)


def ask_gemini(prompt: str, expect_json: bool = False) -> str:
    client = get_client()
    if expect_json:
        prompt += "\n\nIMPORTANT: Respond with ONLY valid JSON. No markdown code fences, no explanation."
    response = client.models.generate_content(model=GEMINI_MODEL, contents=prompt)
    return response.text.strip()


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def analyze_resume(request):
    """Full AI resume analysis returning ATS score, keywords, suggestions."""
    resume_text = request.data.get('resume_text', '')
    resume_id = request.data.get('resume_id')
    job_description = request.data.get('job_description', '')

    if not resume_text.strip():
        return Response({'error': 'Resume text is required'}, status=400)

    try:
        prompt = f"""You are an expert ATS (Applicant Tracking System) specialist and resume coach.
Analyze the following resume and return a detailed JSON analysis.

Resume:
{resume_text}

{f'Job Description for context:{chr(10)}{job_description}' if job_description else ''}

Return JSON with EXACTLY this structure:
{{
  "ats_score": <0-100 integer>,
  "formatting_score": <0-100>,
  "content_score": <0-100>,
  "skills_score": <0-100>,
  "keywords_score": <0-100>,
  "readability_score": <0-100>,
  "found_keywords": ["keyword1", "keyword2"],
  "missing_keywords": ["kw1", "kw2", "kw3"],
  "strengths": ["strength1", "strength2", "strength3"],
  "weaknesses": ["weakness1", "weakness2", "weakness3"],
  "suggestions": ["actionable suggestion 1", "suggestion 2", "suggestion 3", "suggestion 4"],
  "grammar_issues": ["issue description 1", "issue 2"],
  "action_verbs": {{"strong": ["Led", "Built"], "weak": ["Was responsible for", "Helped"]}},
  "overall_feedback": "2-3 sentence summary of the resume quality and main recommendations"
}}"""

        raw = ask_gemini(prompt, expect_json=True)
        # Strip any residual markdown fences
        raw = raw.replace('```json', '').replace('```', '').strip()
        data = json.loads(raw)

        # Save to DB if resume_id provided
        analysis_obj = None
        if resume_id:
            try:
                resume = Resume.objects.get(id=resume_id, user=request.user)
                analysis_obj = Analysis.objects.create(
                    resume=resume,
                    resume_text=resume_text,
                    job_description=job_description,
                    ats_score=data.get('ats_score', 0),
                    formatting_score=data.get('formatting_score', 0),
                    content_score=data.get('content_score', 0),
                    skills_score=data.get('skills_score', 0),
                    keywords_score=data.get('keywords_score', 0),
                    readability_score=data.get('readability_score', 0),
                    found_keywords=data.get('found_keywords', []),
                    missing_keywords=data.get('missing_keywords', []),
                    strengths=data.get('strengths', []),
                    weaknesses=data.get('weaknesses', []),
                    suggestions=data.get('suggestions', []),
                    grammar_issues=data.get('grammar_issues', []),
                    action_verbs=data.get('action_verbs', {}),
                    overall_feedback=data.get('overall_feedback', ''),
                )
                resume.last_score = data.get('ats_score', 0)
                resume.save(update_fields=['last_score'])
            except Resume.DoesNotExist:
                pass

        return Response({
            **data,
            'analysis_id': analysis_obj.id if analysis_obj else None
        })

    except json.JSONDecodeError as e:
        logger.error(f"JSON parse error in analyze_resume: {e}\nRaw: {raw[:500]}")
        return Response({'error': 'AI returned invalid JSON. Please try again.'}, status=500)
    except Exception as e:
        logger.error(f"analyze_resume error: {e}")
        return Response({'error': str(e)}, status=500)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def ats_keyword_match(request):
    """Compare resume against job description for ATS keyword match."""
    resume_text = request.data.get('resume_text', '')
    job_description = request.data.get('job_description', '')

    if not resume_text or not job_description:
        return Response({'error': 'Both resume_text and job_description are required'}, status=400)

    try:
        prompt = f"""You are an expert ATS recruiter. Compare this resume against the job description.

Resume:
{resume_text}

Job Description:
{job_description}

Return JSON:
{{
  "match_score": <0-100 integer>,
  "keyword_match_percentage": <0-100 integer>,
  "matched_keywords": ["keyword1", "keyword2"],
  "missing_critical_keywords": ["kw1", "kw2"],
  "missing_nice_to_have": ["kw3"],
  "recommendation": "Apply / Apply with modifications / Don't apply",
  "reasoning": "2-3 sentences explaining the recommendation",
  "optimization_tips": ["tip1", "tip2", "tip3"]
}}"""

        raw = ask_gemini(prompt, expect_json=True)
        raw = raw.replace('```json', '').replace('```', '').strip()
        data = json.loads(raw)
        return Response(data)

    except Exception as e:
        logger.error(f"ats_keyword_match error: {e}")
        return Response({'error': str(e)}, status=500)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def skill_gap_analysis(request):
    """Identify skill gaps between resume and job description."""
    resume_text = request.data.get('resume_text', '')
    job_description = request.data.get('job_description', '')

    if not resume_text or not job_description:
        return Response({'error': 'Both fields are required'}, status=400)

    try:
        prompt = f"""Analyze the skill gap between this candidate's resume and the target job.

Resume:
{resume_text}

Job Description:
{job_description}

Return JSON:
{{
  "matching_skills": ["skill1", "skill2"],
  "critical_missing_skills": ["skill1", "skill2"],
  "nice_to_have_missing": ["skill3"],
  "transferable_skills": ["skill that transfers"],
  "learning_path": [
    {{"skill": "Skill Name", "resources": ["Resource 1", "Resource 2"], "estimated_time": "2-3 weeks"}}
  ],
  "overall_readiness": <0-100>,
  "summary": "Brief summary of skill alignment"
}}"""

        raw = ask_gemini(prompt, expect_json=True)
        raw = raw.replace('```json', '').replace('```', '').strip()
        data = json.loads(raw)
        return Response(data)

    except Exception as e:
        logger.error(f"skill_gap error: {e}")
        return Response({'error': str(e)}, status=500)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def analysis_history(request):
    """Get analysis history for the authenticated user."""
    resume_id = request.query_params.get('resume_id')
    qs = Analysis.objects.filter(resume__user=request.user)
    if resume_id:
        qs = qs.filter(resume_id=resume_id)
    qs = qs[:20]
    serializer = AnalysisSerializer(qs, many=True)
    return Response(serializer.data)
