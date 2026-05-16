import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { resumeAPI } from '../../services/api';
import ResumePreview from '../../components/resume/ResumePreview';
import { Brain } from 'lucide-react';

export default function PublicResumePage() {
  const { publicId } = useParams();
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    resumeAPI.getPublic(publicId)
      .then(res => setResume(res.data.resume))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [publicId]);

  if (loading) return <div className="min-h-screen bg-dark-900 flex items-center justify-center"><div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" /></div>;
  if (error) return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center">
      <div className="card text-center">
        <h2 className="text-white text-xl font-bold mb-2">Resume Not Found</h2>
        <p className="text-gray-400 mb-4">This resume is private or doesn't exist.</p>
        <Link to="/" className="btn-primary inline-block">Go Home</Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-200">
      <div className="bg-dark-card border-b border-dark-border px-6 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-white">
          <Brain size={20} className="text-primary-500" />
          <span className="font-bold">ResumeAI</span>
        </Link>
        <Link to="/register" className="btn-primary text-sm">Create Your Resume</Link>
      </div>
      <div className="max-w-4xl mx-auto py-8 px-4">
        <ResumePreview resume={resume} />
      </div>
    </div>
  );
}
