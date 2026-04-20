import { useMemo } from 'react';
import { useResume } from '../context/ResumeContext';

/**
 * Returns the active resume as a plain text string for AI analysis.
 * Also provides helpers for checking if resume is populated.
 */
export function useResumeText() {
  const { activeResume } = useResume();

  const resumeText = useMemo(() => {
    if (!activeResume) return '';
    const r = activeResume;

    const lines = [
      r.full_name,
      [r.email, r.phone, r.location].filter(Boolean).join(' | '),
      r.linkedin_url && `LinkedIn: ${r.linkedin_url}`,
      r.github_url && `GitHub: ${r.github_url}`,
      '',
      r.summary && `SUMMARY\n${r.summary}`,
      '',
    ];

    if (r.experience?.length) {
      lines.push('EXPERIENCE');
      r.experience.forEach((e) => {
        lines.push(`${e.title} | ${e.company} | ${e.period}`);
        (e.bullets || []).forEach((b) => b && lines.push(`• ${b}`));
      });
      lines.push('');
    }

    if (r.education?.length) {
      lines.push('EDUCATION');
      r.education.forEach((e) => {
        lines.push(`${e.degree} | ${e.school} | ${e.year}${e.gpa ? ` | GPA: ${e.gpa}` : ''}`);
      });
      lines.push('');
    }

    if (r.technical_skills?.length || r.soft_skills?.length) {
      lines.push('SKILLS');
      if (r.technical_skills?.length) lines.push(`Technical: ${r.technical_skills.join(', ')}`);
      if (r.soft_skills?.length) lines.push(`Soft Skills: ${r.soft_skills.join(', ')}`);
      if (r.languages?.length) lines.push(`Languages: ${r.languages.join(', ')}`);
      lines.push('');
    }

    if (r.projects?.length) {
      lines.push('PROJECTS');
      r.projects.forEach((p) => {
        lines.push(`${p.name}${p.tech ? ` (${p.tech})` : ''}`);
        if (p.desc) lines.push(p.desc);
      });
      lines.push('');
    }

    if (r.certifications?.length) {
      lines.push('CERTIFICATIONS');
      r.certifications.forEach((c) => lines.push(`• ${typeof c === 'string' ? c : c.name}`));
    }

    return lines.filter((l) => l !== undefined).join('\n').trim();
  }, [activeResume]);

  const isEmpty = !activeResume?.full_name && !activeResume?.summary;
  const wordCount = resumeText.split(/\s+/).filter(Boolean).length;

  return { resumeText, isEmpty, wordCount, resume: activeResume };
}
