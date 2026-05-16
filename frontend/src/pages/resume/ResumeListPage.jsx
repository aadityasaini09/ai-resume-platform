import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { resumeAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { Plus, FileText, Trash2, Edit, Copy, Share2, Eye, BarChart } from 'lucide-react';

export default function ResumeListPage() {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchResumes = () => {
    resumeAPI.getAll().then(res => setResumes(res.data.resumes)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchResumes(); }, []);

  const createNew = async () => {
    try {
      const res = await resumeAPI.create({ title: 'Untitled Resume' });
      navigate(`/resume/builder/${res.data.resume._id}`);
    } catch { toast.error('Failed to create resume'); }
  };

  const deleteResume = async (id) => {
    if (!confirm('Delete this resume?')) return;
    try {
      await resumeAPI.delete(id);
      setResumes(prev => prev.filter(r => r._id !== id));
      toast.success('Resume deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const duplicate = async (id) => {
    try {
      const res = await resumeAPI.duplicate(id);
      setResumes(prev => [res.data.resume, ...prev]);
      toast.success('Resume duplicated');
    } catch { toast.error('Failed to duplicate'); }
  };

  const share = async (id) => {
    try {
      const res = await resumeAPI.share(id);
      await navigator.clipboard.writeText(res.data.shareUrl);
      toast.success('Share link copied to clipboard!');
    } catch { toast.error('Failed to share'); }
  };

  const scoreColor = (score) => {
    if (!score) return 'text-gray-500';
    if (score >= 80) return 'text-emerald-400';
    if (score >= 60) return 'text-amber-400';
    return 'text-red-400';
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="section-title">My Resumes</h1>
          <p className="section-subtitle">{resumes.length} resume{resumes.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={createNew} className="btn-primary flex items-center gap-2">
          <Plus size={18} /> New Resume
        </button>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => <div key={i} className="skeleton h-48" />)}
        </div>
      ) : resumes.length === 0 ? (
        <div className="card text-center py-16">
          <FileText size={48} className="text-gray-600 mx-auto mb-4" />
          <h3 className="text-white font-semibold mb-2">No resumes yet</h3>
          <p className="text-gray-400 mb-6 text-sm">Create your first AI-powered resume</p>
          <button onClick={createNew} className="btn-primary inline-flex items-center gap-2">
            <Plus size={18} /> Create Resume
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {resumes.map(resume => (
            <div key={resume._id} className="card hover:border-primary-500/40 transition-all group">
              <div className="flex items-start justify-between mb-4">
                <div className="w-10 h-10 bg-primary-900/50 rounded-xl flex items-center justify-center">
                  <FileText size={20} className="text-primary-400" />
                </div>
                {resume.atsScore && (
                  <div className={`text-sm font-bold ${scoreColor(resume.atsScore)}`}>
                    ATS: {resume.atsScore}%
                  </div>
                )}
              </div>
              <h3 className="text-white font-semibold mb-1 truncate">{resume.title}</h3>
              <p className="text-gray-500 text-xs mb-1">Template: {resume.template}</p>
              <p className="text-gray-500 text-xs">Updated {new Date(resume.updatedAt).toLocaleDateString()}</p>

              <div className="flex items-center gap-2 mt-4 pt-4 border-t border-dark-border">
                <button onClick={() => navigate(`/resume/builder/${resume._id}`)}
                  className="flex-1 btn-secondary text-xs py-2 flex items-center justify-center gap-1">
                  <Edit size={13} /> Edit
                </button>
                <button onClick={() => duplicate(resume._id)}
                  title="Duplicate" className="p-2 btn-ghost rounded-lg">
                  <Copy size={15} />
                </button>
                <button onClick={() => share(resume._id)}
                  title="Share" className="p-2 btn-ghost rounded-lg">
                  <Share2 size={15} />
                </button>
                <button onClick={() => deleteResume(resume._id)}
                  title="Delete" className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-900/10 rounded-lg transition-all">
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
