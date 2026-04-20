import React from 'react';

export default function ResumePreview({ data }) {
  if (!data) return null;

  const {
    full_name, email, phone, location, linkedin_url, github_url, portfolio_url,
    summary, education = [], experience = [], projects = [],
    technical_skills = [], soft_skills = [], certifications = [], languages = [], awards = [],
  } = data;

  const contactParts = [email, phone, location, linkedin_url, github_url, portfolio_url].filter(Boolean);

  return (
    <div className="resume-paper">
      {/* Header */}
      <h1>{full_name || 'Your Name'}</h1>
      {contactParts.length > 0 && (
        <p className="contact-line">{contactParts.join(' · ')}</p>
      )}

      {/* Summary */}
      {summary && (
        <>
          <h2>Professional Summary</h2>
          <p style={{ fontSize: 12, lineHeight: 1.65 }}>{summary}</p>
        </>
      )}

      {/* Experience */}
      {experience.length > 0 && (
        <>
          <h2>Work Experience</h2>
          {experience.map((exp, i) => (
            <div key={i} className="entry">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span className="entry-title">{exp.title}</span>
                <span style={{ fontSize: 11, color: '#666' }}>{exp.period}</span>
              </div>
              <div className="entry-sub">{exp.company}{exp.location ? ` · ${exp.location}` : ''}</div>
              {exp.bullets?.length > 0 && (
                <ul>{exp.bullets.filter(Boolean).map((b, j) => <li key={j}>{b}</li>)}</ul>
              )}
            </div>
          ))}
        </>
      )}

      {/* Education */}
      {education.length > 0 && (
        <>
          <h2>Education</h2>
          {education.map((edu, i) => (
            <div key={i} className="entry">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span className="entry-title">{edu.degree}</span>
                <span style={{ fontSize: 11, color: '#666' }}>{edu.year}</span>
              </div>
              <div className="entry-sub">
                {edu.school}{edu.gpa ? ` · GPA: ${edu.gpa}` : ''}
              </div>
            </div>
          ))}
        </>
      )}

      {/* Skills */}
      {(technical_skills.length > 0 || soft_skills.length > 0) && (
        <>
          <h2>Skills</h2>
          {technical_skills.length > 0 && (
            <p style={{ fontSize: 12, marginBottom: 4 }}>
              <strong>Technical:</strong> {technical_skills.join(', ')}
            </p>
          )}
          {soft_skills.length > 0 && (
            <p style={{ fontSize: 12 }}>
              <strong>Soft Skills:</strong> {soft_skills.join(', ')}
            </p>
          )}
          {languages.length > 0 && (
            <p style={{ fontSize: 12 }}>
              <strong>Languages:</strong> {languages.join(', ')}
            </p>
          )}
        </>
      )}

      {/* Projects */}
      {projects.length > 0 && (
        <>
          <h2>Projects</h2>
          {projects.map((proj, i) => (
            <div key={i} className="entry">
              <span className="entry-title">{proj.name}</span>
              {proj.tech && <span style={{ fontSize: 11, color: '#555' }}> · {proj.tech}</span>}
              {proj.desc && <p style={{ fontSize: 12, marginTop: 2 }}>{proj.desc}</p>}
            </div>
          ))}
        </>
      )}

      {/* Certifications */}
      {certifications.length > 0 && (
        <>
          <h2>Certifications</h2>
          <ul>{certifications.map((c, i) => <li key={i}>{typeof c === 'string' ? c : c.name}</li>)}</ul>
        </>
      )}

      {/* Awards */}
      {awards.length > 0 && (
        <>
          <h2>Awards & Recognition</h2>
          <ul>{awards.map((a, i) => <li key={i}>{typeof a === 'string' ? a : a.title}</li>)}</ul>
        </>
      )}
    </div>
  );
}
