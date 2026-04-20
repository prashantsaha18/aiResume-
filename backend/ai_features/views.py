import json
import logging
from google import genai
from google.genai import types
from django.conf import settings
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

logger = logging.getLogger(__name__)

GEMINI_MODEL = 'gemini-2.0-flash'


def get_client():
    return genai.Client(api_key=settings.GEMINI_API_KEY)


def gemini(prompt: str, max_tokens: int = 2048) -> str:
    client = get_client()
    response = client.models.generate_content(
        model=GEMINI_MODEL,
        contents=prompt,
        config=types.GenerateContentConfig(max_output_tokens=max_tokens)
    )
    return response.text.strip()


def gemini_json(prompt: str) -> dict:
    result = gemini(prompt + "\n\nRespond with ONLY valid JSON. No markdown, no explanation.")
    clean = result.replace('```json', '').replace('```', '').strip()
    return json.loads(clean)


# ─────────────────────────────────────────────────────────────────────────────
# Resume Improver
# ─────────────────────────────────────────────────────────────────────────────

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def improve_resume(request):
    """Rewrite entire resume with professional language and ATS keywords."""
    resume_text = request.data.get('resume_text', '')
    target_role = request.data.get('target_role', '')
    if not resume_text:
        return Response({'error': 'resume_text is required'}, status=400)

    try:
        prompt = f"""You are an elite professional resume writer and ATS optimization expert.
Rewrite the following resume to be significantly more impactful, professional, and ATS-friendly.

Guidelines:
- Use powerful action verbs (Led, Engineered, Architected, Spearheaded, Optimized)
- Quantify achievements wherever possible (added realistic numbers if missing)
- Remove weak phrases like "responsible for", "helped with", "worked on"
- Make bullets follow the CAR format (Challenge, Action, Result)
- Optimize for ATS with relevant industry keywords
- Maintain all factual information — only improve language and structure
{f'- Target role: {target_role}' if target_role else ''}

Original Resume:
{resume_text}

Return the improved resume as clean plain text, maintaining the same section structure."""

        improved = gemini(prompt, max_tokens=2000)
        return Response({'improved_resume': improved})

    except Exception as e:
        logger.error(f"improve_resume error: {e}")
        return Response({'error': str(e)}, status=500)


# ─────────────────────────────────────────────────────────────────────────────
# Bullet Point Enhancer
# ─────────────────────────────────────────────────────────────────────────────

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def enhance_bullet(request):
    """Improve a single resume bullet point."""
    bullet = request.data.get('bullet', '')
    context = request.data.get('context', '')
    if not bullet:
        return Response({'error': 'bullet is required'}, status=400)

    try:
        prompt = f"""You are an expert resume writer. Improve this bullet point to be more impactful.

Original bullet: "{bullet}"
{f'Job context: {context}' if context else ''}

Provide exactly 3 improved alternatives in JSON:
{{
  "alternatives": [
    {{"text": "Enhanced bullet 1", "reason": "Why this is better"}},
    {{"text": "Enhanced bullet 2", "reason": "Why this is better"}},
    {{"text": "Enhanced bullet 3", "reason": "Why this is better"}}
  ],
  "issues_with_original": ["Issue 1", "Issue 2"],
  "techniques_used": ["Strong action verb", "Quantified impact", "CAR format"]
}}"""

        data = gemini_json(prompt)
        return Response(data)

    except Exception as e:
        logger.error(f"enhance_bullet error: {e}")
        return Response({'error': str(e)}, status=500)


# ─────────────────────────────────────────────────────────────────────────────
# Weakness Detector
# ─────────────────────────────────────────────────────────────────────────────

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def detect_weaknesses(request):
    """Detect resume weaknesses in depth."""
    resume_text = request.data.get('resume_text', '')
    if not resume_text:
        return Response({'error': 'resume_text is required'}, status=400)

    try:
        prompt = f"""Analyze this resume for all weaknesses and issues.

Resume:
{resume_text}

Return JSON:
{{
  "overall_weakness_score": <0-100, where 100 = many weaknesses>,
  "categories": {{
    "achievements": {{
      "score": <0-10>,
      "issues": ["specific issue"],
      "fixes": ["specific fix"]
    }},
    "action_verbs": {{
      "score": <0-10>,
      "weak_phrases_found": ["phrase1"],
      "suggested_replacements": {{"old": "new"}}
    }},
    "quantification": {{
      "score": <0-10>,
      "unquantified_bullets": ["bullet text"],
      "quantification_suggestions": ["how to add numbers"]
    }},
    "structure": {{
      "score": <0-10>,
      "issues": ["issue"],
      "fixes": ["fix"]
    }},
    "keywords": {{
      "score": <0-10>,
      "overused_buzzwords": ["buzzword"],
      "missing_impact_words": ["word"]
    }}
  }},
  "top_priorities": ["Most important fix 1", "Fix 2", "Fix 3"],
  "estimated_improvement_potential": "X% ATS score improvement possible"
}}"""

        data = gemini_json(prompt)
        return Response(data)

    except Exception as e:
        logger.error(f"detect_weaknesses error: {e}")
        return Response({'error': str(e)}, status=500)


# ─────────────────────────────────────────────────────────────────────────────
# Grammar & Readability Checker
# ─────────────────────────────────────────────────────────────────────────────

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def check_grammar(request):
    """Check grammar, passive voice, and readability."""
    resume_text = request.data.get('resume_text', '')
    if not resume_text:
        return Response({'error': 'resume_text is required'}, status=400)

    try:
        prompt = f"""You are a professional editor. Analyze this resume for grammar and readability.

Resume:
{resume_text}

Return JSON:
{{
  "grammar_errors": [
    {{"original": "text with error", "correction": "corrected text", "explanation": "why"}}
  ],
  "passive_voice_instances": [
    {{"original": "passive sentence", "active_version": "active version"}}
  ],
  "long_sentences": ["sentence that is too long"],
  "readability_score": <0-100>,
  "reading_level": "Grade X / Professional / Executive",
  "consistency_issues": ["e.g., mixed tense in bullet points"],
  "formatting_issues": ["e.g., inconsistent date format"],
  "overall_grade": "A/B/C/D",
  "summary": "Brief assessment paragraph"
}}"""

        data = gemini_json(prompt)
        return Response(data)

    except Exception as e:
        logger.error(f"check_grammar error: {e}")
        return Response({'error': str(e)}, status=500)


# ─────────────────────────────────────────────────────────────────────────────
# Cover Letter Generator
# ─────────────────────────────────────────────────────────────────────────────

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def generate_cover_letter(request):
    resume_text = request.data.get('resume_text', '')
    job_description = request.data.get('job_description', '')
    company = request.data.get('company', '')
    role = request.data.get('role', '')
    tone = request.data.get('tone', 'professional')

    if not resume_text or not company or not role:
        return Response({'error': 'resume_text, company, and role are required'}, status=400)

    try:
        prompt = f"""Write a {tone} cover letter for a candidate applying to {role} at {company}.

Candidate Resume:
{resume_text}

{f'Job Description:{chr(10)}{job_description}' if job_description else ''}

Requirements:
- Tone: {tone}
- Strong, attention-grabbing opening paragraph (do NOT start with "I am writing to apply")
- 2 body paragraphs highlighting most relevant experience and achievements
- Enthusiastic closing with clear call to action
- Professional sign-off
- Length: 3-4 paragraphs, ~300 words
- ATS-friendly with keywords from the job description

Return ONLY the cover letter text, ready to send."""

        letter = gemini(prompt, max_tokens=800)
        return Response({'cover_letter': letter})

    except Exception as e:
        logger.error(f"cover_letter error: {e}")
        return Response({'error': str(e)}, status=500)


# ─────────────────────────────────────────────────────────────────────────────
# Job Role Recommender
# ─────────────────────────────────────────────────────────────────────────────

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def recommend_job_roles(request):
    resume_text = request.data.get('resume_text', '')
    if not resume_text:
        return Response({'error': 'resume_text is required'}, status=400)

    try:
        prompt = f"""Based on this resume, recommend the best-fit job roles.

Resume:
{resume_text}

Return JSON:
{{
  "recommendations": [
    {{
      "title": "Job Title",
      "match_percentage": <0-100>,
      "why_good_fit": "2 sentence explanation",
      "salary_range": "$X - $Y USD",
      "required_upskilling": ["skill to learn"],
      "top_companies_hiring": ["Company A", "Company B"],
      "job_search_keywords": ["keyword1", "keyword2"]
    }}
  ],
  "career_trajectory": {{
    "current_level": "Junior/Mid/Senior/Lead",
    "next_step": "Recommended next role",
    "long_term_path": "5-year career vision"
  }},
  "strongest_industries": ["Industry 1", "Industry 2"]
}}

Include 6-8 role recommendations sorted by match percentage."""

        data = gemini_json(prompt)
        return Response(data)

    except Exception as e:
        logger.error(f"recommend_roles error: {e}")
        return Response({'error': str(e)}, status=500)


# ─────────────────────────────────────────────────────────────────────────────
# Job Apply Assistant
# ─────────────────────────────────────────────────────────────────────────────

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def job_apply_assistant(request):
    resume_text = request.data.get('resume_text', '')
    job_description = request.data.get('job_description', '')
    job_title = request.data.get('job_title', '')

    if not resume_text or not job_description:
        return Response({'error': 'resume_text and job_description are required'}, status=400)

    try:
        prompt = f"""As a senior recruiter, analyze if this candidate should apply for "{job_title}".

Resume:
{resume_text}

Job Description:
{job_description}

Return JSON:
{{
  "match_score": <0-100>,
  "verdict": "Strong Apply / Apply / Apply with Modifications / Stretch Role / Don't Apply",
  "verdict_color": "green/yellow/red",
  "top_strengths": ["strength 1", "strength 2", "strength 3"],
  "key_gaps": ["gap 1", "gap 2"],
  "application_tips": ["Tip to improve application", "tip 2"],
  "interview_talking_points": ["talking point 1", "point 2", "point 3"],
  "resume_tweaks_needed": ["Specific change to make before applying"],
  "likelihood_of_callback": "Low/Medium/High",
  "reasoning": "3-4 sentence detailed assessment"
}}"""

        data = gemini_json(prompt)
        return Response(data)

    except Exception as e:
        logger.error(f"job_apply error: {e}")
        return Response({'error': str(e)}, status=500)


# ─────────────────────────────────────────────────────────────────────────────
# Fake Resume Detector
# ─────────────────────────────────────────────────────────────────────────────

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def detect_fake_resume(request):
    resume_text = request.data.get('resume_text', '')
    if not resume_text:
        return Response({'error': 'resume_text is required'}, status=400)

    try:
        prompt = f"""As an expert recruiter with 20 years of experience, analyze this resume for red flags.

Resume:
{resume_text}

Return JSON:
{{
  "credibility_score": <0-100, 100 = fully credible>,
  "risk_level": "Low / Medium / High",
  "red_flags": [
    {{"issue": "description", "severity": "High/Medium/Low", "location": "which section"}}
  ],
  "exaggerated_claims": ["Claim that seems exaggerated"],
  "overused_buzzwords": ["buzzword1", "buzzword2"],
  "vague_statements": ["Vague or unverifiable claim"],
  "timeline_inconsistencies": ["Any date/timeline issues noted"],
  "suspicious_achievements": ["Achievement that seems unrealistic"],
  "authenticity_indicators": ["Positive: realistic detail that suggests authenticity"],
  "recommendations_for_candidate": ["How to make resume more credible"],
  "overall_assessment": "Summary paragraph"
}}"""

        data = gemini_json(prompt)
        return Response(data)

    except Exception as e:
        logger.error(f"fake_detect error: {e}")
        return Response({'error': str(e)}, status=500)


# ─────────────────────────────────────────────────────────────────────────────
# Portfolio Generator
# ─────────────────────────────────────────────────────────────────────────────

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def generate_portfolio(request):
    resume_text = request.data.get('resume_text', '')
    theme = request.data.get('theme', 'dark')
    if not resume_text:
        return Response({'error': 'resume_text is required'}, status=400)

    try:
        prompt = f"""Generate a complete, production-ready single-file HTML portfolio website.

Candidate info from resume:
{resume_text}

Theme preference: {theme}

Create a stunning portfolio with:
- Hero section with name, title, and tagline
- About Me section
- Skills section with visual progress bars
- Work Experience timeline
- Projects grid with cards
- Contact section with links
- Smooth scroll navigation
- Mobile responsive design
- Inline CSS (no external stylesheets except Google Fonts CDN)
- Pure JS animations (no jQuery)
- Dark navy/blue color scheme if dark theme (#0a0d1a bg, #4f8ef7 accent)

Return ONLY raw HTML. No explanation. Start with <!DOCTYPE html>."""

        html = gemini(prompt, max_tokens=4096)
        # Ensure it starts with DOCTYPE
        if not html.strip().startswith('<!'):
            html = html[html.find('<!DOCTYPE'):]
        return Response({'portfolio_html': html})

    except Exception as e:
        logger.error(f"portfolio error: {e}")
        return Response({'error': str(e)}, status=500)
