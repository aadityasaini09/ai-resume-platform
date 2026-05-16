import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { resumeAPI, aiAPI } from '../../services/api';
import toast from 'react-hot-toast';
import {
  Save, Download, Eye, EyeOff, Plus, Trash2, ChevronDown, ChevronUp,
  Wand2, Palette, LayoutTemplate, ArrowLeft, Loader
} from 'lucide-react';
import ResumePreview from '../../components/resume/ResumePreview';

const TEMPLATES = ['modern', 'ats', 'classic', 'minimal'];
const COLORS = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

const defaultResume = {
  title: 'My Resume', template: 'modern', themeColor: '#6366f1',
  personalInfo: { fullName: '', email: '', phone: '', location: '', website: '', linkedIn: '', github: '', summary: '' },
  education: [], experience: [], skills: [], projects: [], certifications: [], languages: [],
  sectionOrder: ['personalInfo', 'education', 'experience', 'skills', 'projects'],
};

export default function ResumeBuilderPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [resume, setResume] = useState(defaultResume);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const [activeSection, setActiveSection] = useState('personalInfo');
  const [generatingAI, setGeneratingAI] = useState('');
  const saveTimeout = useRef(null);

  useEffect(() => {
    resumeAPI.getOne(id)
      .then(res => setResume({ ...defaultResume, ...res.data.resume }))
      .catch(() => { toast.error('Resume not found'); navigate('/resume'); })
      .finally(() => setLoading(false));
  }, [id]);

  const autoSave = useCallback((updated) => {
    if (saveTimeout.current) clearTimeout(saveTimeout.current);
    saveTimeout.current = setTimeout(async () => {
      try {
        await resumeAPI.update(id, updated);
      } catch {}
    }, 1500);
  }, [id]);

  const update = (updates) => {
    const updated = { ...resume, ...updates };
    setResume(updated);
    autoSave(updated);
  };

  const updatePersonal = (field, val) => {
    const updated = { ...resume, personalInfo: { ...resume.personalInfo, [field]: val } };
    setResume(updated);
    autoSave(updated);
  };

  const addItem = (section, item) => update({ [section]: [...(resume[section] || []), item] });
  const removeItem = (section, idx) => update({ [section]: resume[section].filter((_, i) => i !== idx) });
  const updateItem = (section, idx, field, val) => {
    const arr = [...resume[section]];
    arr[idx] = { ...arr[idx], [field]: val };
    update({ [section]: arr });
  };

  const save = async () => {
    setSaving(true);
    try {
      await resumeAPI.update(id, resume);
      toast.success('Saved!');
    } catch { toast.error('Save failed'); }
    finally { setSaving(false); }
  };

  const generateSummary = async () => {
    if (!resume.personalInfo.fullName) return toast.error('Add your name first');
    setGeneratingAI('summary');
    try {
      const res = await aiAPI.generateContent({
        type: 'summary',
        role: activeSection,
        context: `Name: ${resume.personalInfo.fullName}, Skills: ${resume.skills.flatMap(s => s.items || []).join(', ')}`
      });
      updatePersonal('summary', res.data.content);
      toast.success('Summary generated!');
    } catch { toast.error('AI generation failed'); }
    finally { setGeneratingAI(''); }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="flex flex-col h-full gap-0 -m-4 lg:-m-6">
      {/* Toolbar */}
      <div className="flex items-center gap-3 px-4 lg:px-6 py-3 border-b border-dark-border bg-dark-card flex-shrink-0">
        <button onClick={() => navigate('/resume')} className="btn-ghost p-2">
          <ArrowLeft size={18} />
        </button>
        <input value={resume.title} onChange={e => update({ title: e.target.value })}
          className="bg-transparent text-white font-semibold text-sm border-0 outline-none flex-1 max-w-xs" />
        <div className="flex items-center gap-2 ml-auto">
          {/* Color picker */}
          <div className="flex items-center gap-1">
            {COLORS.map(c => (
              <button key={c} onClick={() => update({ themeColor: c })}
                className={`w-5 h-5 rounded-full transition-all ${resume.themeColor === c ? 'ring-2 ring-white ring-offset-1 ring-offset-dark-card scale-110' : ''}`}
                style={{ backgroundColor: c }} />
            ))}
          </div>
          <button onClick={() => setShowPreview(!showPreview)} className="btn-secondary text-xs py-2 flex items-center gap-1 hidden lg:flex">
            {showPreview ? <EyeOff size={14} /> : <Eye size={14} />}
            {showPreview ? 'Hide' : 'Show'} Preview
          </button>
          <button onClick={save} disabled={saving} className="btn-primary text-xs py-2 flex items-center gap-1">
            {saving ? <Loader size={14} className="animate-spin" /> : <Save size={14} />}
            Save
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Editor */}
        <div className={`${showPreview ? 'w-full lg:w-1/2' : 'w-full'} overflow-y-auto p-4 lg:p-6 space-y-4 flex-shrink-0`}>
          {/* Template selector */}
          <div className="card">
            <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2"><LayoutTemplate size={15} /> Template</h3>
            <div className="flex gap-2 flex-wrap">
              {TEMPLATES.map(t => (
                <button key={t} onClick={() => update({ template: t })}
                  className={`px-4 py-1.5 rounded-lg text-sm capitalize font-medium transition-all
                  ${resume.template === t ? 'bg-primary-600 text-white' : 'bg-dark-800 text-gray-400 hover:text-white'}`}>
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Personal Info */}
          <SectionCard title="Personal Info" open={activeSection === 'personalInfo'} onToggle={() => setActiveSection(activeSection === 'personalInfo' ? '' : 'personalInfo')}>
            <div className="grid grid-cols-2 gap-3">
              {['fullName', 'email', 'phone', 'location', 'website', 'linkedIn', 'github'].map(field => (
                <div key={field} className={field === 'fullName' ? 'col-span-2' : ''}>
                  <label className="label capitalize">{field.replace(/([A-Z])/g, ' $1')}</label>
                  <input className="input text-sm" value={resume.personalInfo[field] || ''}
                    onChange={e => updatePersonal(field, e.target.value)} placeholder={field} />
                </div>
              ))}
              <div className="col-span-2">
                <div className="flex items-center justify-between mb-1.5">
                  <label className="label mb-0">Summary</label>
                  <button onClick={generateSummary} disabled={!!generatingAI}
                    className="text-xs text-primary-400 hover:text-primary-300 flex items-center gap-1">
                    {generatingAI === 'summary' ? <Loader size={12} className="animate-spin" /> : <Wand2 size={12} />}
                    AI Generate
                  </button>
                </div>
                <textarea className="input text-sm resize-none" rows={4} value={resume.personalInfo.summary || ''}
                  onChange={e => updatePersonal('summary', e.target.value)} placeholder="Professional summary..." />
              </div>
            </div>
          </SectionCard>

          {/* Experience */}
          <SectionCard title={`Experience (${resume.experience.length})`} open={activeSection === 'experience'} onToggle={() => setActiveSection(activeSection === 'experience' ? '' : 'experience')}>
            {resume.experience.map((exp, i) => (
              <div key={i} className="bg-dark-800 rounded-xl p-4 mb-3 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-white">{exp.position || 'Experience'} {exp.company ? `at ${exp.company}` : ''}</span>
                  <button onClick={() => removeItem('experience', i)} className="text-red-400 hover:text-red-300"><Trash2 size={14} /></button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {['company', 'position', 'location', 'startDate', 'endDate'].map(f => (
                    <input key={f} className="input text-xs" placeholder={f} value={exp[f] || ''}
                      onChange={e => updateItem('experience', i, f, e.target.value)} />
                  ))}
                </div>
                <textarea className="input text-xs resize-none" rows={3} placeholder="Description / bullet points"
                  value={exp.description || ''} onChange={e => updateItem('experience', i, 'description', e.target.value)} />
              </div>
            ))}
            <button onClick={() => addItem('experience', { company: '', position: '', location: '', startDate: '', endDate: '', description: '' })}
              className="btn-secondary w-full text-xs flex items-center justify-center gap-1"><Plus size={13} /> Add Experience</button>
          </SectionCard>

          {/* Education */}
          <SectionCard title={`Education (${resume.education.length})`} open={activeSection === 'education'} onToggle={() => setActiveSection(activeSection === 'education' ? '' : 'education')}>
            {resume.education.map((edu, i) => (
              <div key={i} className="bg-dark-800 rounded-xl p-4 mb-3 space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-white">{edu.institution || 'Education'}</span>
                  <button onClick={() => removeItem('education', i)} className="text-red-400"><Trash2 size={14} /></button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {['institution', 'degree', 'field', 'startDate', 'endDate', 'gpa'].map(f => (
                    <input key={f} className="input text-xs" placeholder={f} value={edu[f] || ''}
                      onChange={e => updateItem('education', i, f, e.target.value)} />
                  ))}
                </div>
              </div>
            ))}
            <button onClick={() => addItem('education', { institution: '', degree: '', field: '', startDate: '', endDate: '', gpa: '' })}
              className="btn-secondary w-full text-xs flex items-center justify-center gap-1"><Plus size={13} /> Add Education</button>
          </SectionCard>

          {/* Skills */}
          <SectionCard title={`Skills (${resume.skills.length})`} open={activeSection === 'skills'} onToggle={() => setActiveSection(activeSection === 'skills' ? '' : 'skills')}>
            {resume.skills.map((skill, i) => (
              <div key={i} className="bg-dark-800 rounded-xl p-3 mb-2 space-y-2">
                <div className="flex justify-between items-center">
                  <input className="input text-xs flex-1 mr-2" placeholder="Category (e.g. Frontend)" value={skill.category || ''}
                    onChange={e => updateItem('skills', i, 'category', e.target.value)} />
                  <button onClick={() => removeItem('skills', i)} className="text-red-400"><Trash2 size={14} /></button>
                </div>
                <input className="input text-xs" placeholder="Skills (comma separated)"
                  value={(skill.items || []).join(', ')}
                  onChange={e => updateItem('skills', i, 'items', e.target.value.split(',').map(s => s.trim()).filter(Boolean))} />
              </div>
            ))}
            <button onClick={() => addItem('skills', { category: '', items: [] })}
              className="btn-secondary w-full text-xs flex items-center justify-center gap-1"><Plus size={13} /> Add Skill Category</button>
          </SectionCard>

          {/* Projects */}
          <SectionCard title={`Projects (${resume.projects.length})`} open={activeSection === 'projects'} onToggle={() => setActiveSection(activeSection === 'projects' ? '' : 'projects')}>
            {resume.projects.map((proj, i) => (
              <div key={i} className="bg-dark-800 rounded-xl p-4 mb-3 space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-white">{proj.name || 'Project'}</span>
                  <button onClick={() => removeItem('projects', i)} className="text-red-400"><Trash2 size={14} /></button>
                </div>
                <input className="input text-xs" placeholder="Project Name" value={proj.name || ''}
                  onChange={e => updateItem('projects', i, 'name', e.target.value)} />
                <textarea className="input text-xs resize-none" rows={3} placeholder="Description"
                  value={proj.description || ''} onChange={e => updateItem('projects', i, 'description', e.target.value)} />
                <input className="input text-xs" placeholder="Technologies (comma separated)"
                  value={(proj.technologies || []).join(', ')}
                  onChange={e => updateItem('projects', i, 'technologies', e.target.value.split(',').map(s => s.trim()))} />
                <div className="grid grid-cols-2 gap-2">
                  <input className="input text-xs" placeholder="Live URL" value={proj.liveUrl || ''}
                    onChange={e => updateItem('projects', i, 'liveUrl', e.target.value)} />
                  <input className="input text-xs" placeholder="GitHub URL" value={proj.githubUrl || ''}
                    onChange={e => updateItem('projects', i, 'githubUrl', e.target.value)} />
                </div>
              </div>
            ))}
            <button onClick={() => addItem('projects', { name: '', description: '', technologies: [], liveUrl: '', githubUrl: '' })}
              className="btn-secondary w-full text-xs flex items-center justify-center gap-1"><Plus size={13} /> Add Project</button>
          </SectionCard>
        </div>

        {/* Preview */}
        {showPreview && (
          <div className="hidden lg:block w-1/2 border-l border-dark-border overflow-y-auto bg-gray-100">
            <ResumePreview resume={resume} />
          </div>
        )}
      </div>
    </div>
  );
}

function SectionCard({ title, children, open, onToggle }) {
  return (
    <div className="card">
      <button onClick={onToggle} className="w-full flex items-center justify-between text-left mb-0">
        <h3 className="text-sm font-semibold text-white">{title}</h3>
        {open ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
      </button>
      {open && <div className="mt-4">{children}</div>}
    </div>
  );
}
