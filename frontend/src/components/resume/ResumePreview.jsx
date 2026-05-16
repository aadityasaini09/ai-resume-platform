import { useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import { Download } from 'lucide-react';

export default function ResumePreview({ resume }) {
  const printRef = useRef();
  const handlePrint = useReactToPrint({ content: () => printRef.current });
  const color = resume.themeColor || '#6366f1';

  return (
    <div className="relative">
      <div className="sticky top-0 z-10 flex justify-end p-3 bg-gray-200 border-b border-gray-300">
        <button onClick={handlePrint} className="flex items-center gap-2 bg-primary-600 text-white text-xs px-4 py-2 rounded-lg hover:bg-primary-500 transition-all">
          <Download size={14} /> Download PDF
        </button>
      </div>
      <div ref={printRef} className="bg-white text-gray-900 min-h-[297mm] p-10 text-[13px] leading-relaxed font-sans">
        {/* Header */}
        <div className="border-b-4 pb-5 mb-6" style={{ borderColor: color }}>
          <h1 className="text-3xl font-bold" style={{ color }}>{resume.personalInfo?.fullName || 'Your Name'}</h1>
          <div className="flex flex-wrap gap-3 text-gray-600 text-xs mt-2">
            {resume.personalInfo?.email && <span>✉ {resume.personalInfo.email}</span>}
            {resume.personalInfo?.phone && <span>📞 {resume.personalInfo.phone}</span>}
            {resume.personalInfo?.location && <span>📍 {resume.personalInfo.location}</span>}
            {resume.personalInfo?.linkedIn && <span>🔗 {resume.personalInfo.linkedIn}</span>}
            {resume.personalInfo?.github && <span>💻 {resume.personalInfo.github}</span>}
          </div>
        </div>

        {/* Summary */}
        {resume.personalInfo?.summary && (
          <Section title="Professional Summary" color={color}>
            <p className="text-gray-700">{resume.personalInfo.summary}</p>
          </Section>
        )}

        {/* Experience */}
        {resume.experience?.length > 0 && (
          <Section title="Work Experience" color={color}>
            {resume.experience.map((exp, i) => (
              <div key={i} className="mb-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-gray-900">{exp.position}</h3>
                    <p className="font-medium" style={{ color }}>{exp.company}</p>
                  </div>
                  <div className="text-right text-xs text-gray-500">
                    <p>{exp.location}</p>
                    <p>{exp.startDate} – {exp.current ? 'Present' : exp.endDate}</p>
                  </div>
                </div>
                {exp.description && <p className="mt-1 text-gray-700 text-xs whitespace-pre-line">{exp.description}</p>}
              </div>
            ))}
          </Section>
        )}

        {/* Education */}
        {resume.education?.length > 0 && (
          <Section title="Education" color={color}>
            {resume.education.map((edu, i) => (
              <div key={i} className="mb-3 flex justify-between">
                <div>
                  <h3 className="font-bold">{edu.degree} in {edu.field}</h3>
                  <p style={{ color }}>{edu.institution}</p>
                  {edu.gpa && <p className="text-xs text-gray-500">GPA: {edu.gpa}</p>}
                </div>
                <div className="text-xs text-gray-500 text-right">
                  <p>{edu.startDate} – {edu.current ? 'Present' : edu.endDate}</p>
                </div>
              </div>
            ))}
          </Section>
        )}

        {/* Skills */}
        {resume.skills?.length > 0 && (
          <Section title="Skills" color={color}>
            {resume.skills.map((s, i) => (
              <div key={i} className="mb-2">
                <span className="font-semibold text-gray-800">{s.category}: </span>
                <span className="text-gray-600">{(s.items || []).join(', ')}</span>
              </div>
            ))}
          </Section>
        )}

        {/* Projects */}
        {resume.projects?.length > 0 && (
          <Section title="Projects" color={color}>
            {resume.projects.map((p, i) => (
              <div key={i} className="mb-4">
                <div className="flex justify-between">
                  <h3 className="font-bold">{p.name}</h3>
                  <div className="text-xs text-gray-500 flex gap-3">
                    {p.liveUrl && <a href={p.liveUrl} style={{ color }}>Live</a>}
                    {p.githubUrl && <a href={p.githubUrl} style={{ color }}>GitHub</a>}
                  </div>
                </div>
                {p.technologies?.length > 0 && (
                  <p className="text-xs" style={{ color }}>{p.technologies.join(' • ')}</p>
                )}
                {p.description && <p className="text-gray-700 text-xs mt-1">{p.description}</p>}
              </div>
            ))}
          </Section>
        )}

        {/* Certifications */}
        {resume.certifications?.length > 0 && (
          <Section title="Certifications" color={color}>
            {resume.certifications.map((c, i) => (
              <div key={i} className="mb-1 flex justify-between">
                <span className="font-medium">{c.name} – {c.issuer}</span>
                <span className="text-xs text-gray-500">{c.date}</span>
              </div>
            ))}
          </Section>
        )}
      </div>
    </div>
  );
}

function Section({ title, children, color }) {
  return (
    <div className="mb-5">
      <h2 className="text-sm font-bold uppercase tracking-widest mb-2 pb-1 border-b" style={{ color, borderColor: color }}>
        {title}
      </h2>
      {children}
    </div>
  );
}
