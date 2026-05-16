import { useState } from 'react';
import { aiAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { Upload, Zap, CheckCircle, XCircle, AlertTriangle, Loader, Target, Lightbulb } from 'lucide-react';

export default function ResumeAnalyzerPage() {
  const [file, setFile] = useState(null);
  const [text, setText] = useState('');
  const [role, setRole] = useState('MERN Developer');
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [mode, setMode] = useState('file');

  const analyze = async () => {
    if (mode === 'file' && !file) return toast.error('Please upload a PDF file');
    if (mode === 'text' && !text.trim()) return toast.error('Please paste resume text');
    setLoading(true);
    setAnalysis(null);
    try {
      const formData = new FormData();
      if (mode === 'file') formData.append('resume', file);
      else formData.append('text', text);
      formData.append('targetRole', role);
      const res = await aiAPI.analyzeResume(formData);
      setAnalysis(res.data.analysis);
      toast.success('Analysis complete!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Analysis failed');
    } finally { setLoading(false); }
  };

  const scoreColor = (s) => s >= 80 ? '#10b981' : s >= 60 ? '#f59e0b' : '#ef4444';
  const scoreBg = (s) => s >= 80 ? 'bg-emerald-900/30 border-emerald-500/30' : s >= 60 ? 'bg-amber-900/30 border-amber-500/30' : 'bg-red-900/30 border-red-500/30';

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="section-title">AI Resume Analyzer</h1>
        <p className="section-subtitle">Get instant ATS score and improvement suggestions powered by GROQ AI</p>
      </div>

      <div className="card space-y-4">
        {/* Mode toggle */}
        <div className="flex gap-2 p-1 bg-dark-800 rounded-xl w-fit">
          {['file', 'text'].map(m => (
            <button key={m} onClick={() => setMode(m)}
              className={`px-5 py-2 rounded-lg text-sm font-medium capitalize transition-all
              ${mode === m ? 'bg-primary-600 text-white' : 'text-gray-400 hover:text-white'}`}>{m}</button>
          ))}
        </div>

        {mode === 'file' ? (
          <label className={`flex flex-col items-center justify-center h-40 border-2 border-dashed rounded-xl cursor-pointer transition-all
            ${file ? 'border-primary-500 bg-primary-900/10' : 'border-dark-border hover:border-primary-500/50 hover:bg-dark-800/50'}`}>
            <Upload size={28} className="text-gray-400 mb-2" />
            <span className="text-sm text-gray-400">{file ? file.name : 'Click to upload PDF (max 5MB)'}</span>
            <input type="file" className="hidden" accept=".pdf,.txt" onChange={e => setFile(e.target.files[0])} />
          </label>
        ) : (
          <textarea className="input resize-none text-sm" rows={10}
            placeholder="Paste your resume text here..." value={text} onChange={e => setText(e.target.value)} />
        )}

        <div>
          <label className="label">Target Role</label>
          <input className="input" value={role} onChange={e => setRole(e.target.value)} placeholder="e.g. MERN Developer, Frontend Developer" />
        </div>

        <button onClick={analyze} disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
          {loading ? <><Loader size={18} className="animate-spin" /> Analyzing with AI...</> : <><Zap size={18} /> Analyze Resume</>}
        </button>
      </div>

      {analysis && (
        <div className="space-y-4 animate-slide-up">
          {/* Scores */}
          <div className="grid grid-cols-2 gap-4">
            <div className={`card border text-center ${scoreBg(analysis.atsScore)}`}>
              <div className="text-4xl font-black mb-1" style={{ color: scoreColor(analysis.atsScore) }}>{analysis.atsScore}%</div>
              <p className="text-sm text-gray-400">ATS Score</p>
            </div>
            <div className={`card border text-center ${scoreBg(analysis.overallRating * 10)}`}>
              <div className="text-4xl font-black mb-1" style={{ color: scoreColor(analysis.overallRating * 10) }}>{analysis.overallRating}/10</div>
              <p className="text-sm text-gray-400">Overall Rating</p>
            </div>
          </div>

          {/* Summary */}
          {analysis.summary && (
            <div className="card">
              <h3 className="font-semibold text-white mb-2 flex items-center gap-2"><Target size={16} className="text-primary-400" /> Overview</h3>
              <p className="text-gray-300 text-sm">{analysis.summary}</p>
            </div>
          )}

          {/* Strengths */}
          {analysis.strengths?.length > 0 && (
            <div className="card border-emerald-500/20">
              <h3 className="font-semibold text-emerald-400 mb-3 flex items-center gap-2"><CheckCircle size={16} /> Strengths</h3>
              <ul className="space-y-1">
                {analysis.strengths.map((s, i) => <li key={i} className="text-sm text-gray-300 flex items-start gap-2"><span className="text-emerald-400 mt-0.5">✓</span>{s}</li>)}
              </ul>
            </div>
          )}

          {/* Issues */}
          {analysis.improvements?.length > 0 && (
            <div className="card">
              <h3 className="font-semibold text-white mb-3 flex items-center gap-2"><AlertTriangle size={16} className="text-amber-400" /> Improvements Needed</h3>
              <div className="space-y-3">
                {analysis.improvements.map((imp, i) => (
                  <div key={i} className="bg-dark-800 rounded-xl p-3">
                    <p className="text-xs text-primary-400 font-semibold uppercase mb-1">{imp.section}</p>
                    <p className="text-sm text-red-300 mb-1">⚠ {imp.issue}</p>
                    <p className="text-sm text-emerald-300">→ {imp.suggestion}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Missing Keywords */}
          {analysis.missingKeywords?.length > 0 && (
            <div className="card">
              <h3 className="font-semibold text-white mb-3 flex items-center gap-2"><XCircle size={16} className="text-red-400" /> Missing Keywords</h3>
              <div className="flex flex-wrap gap-2">
                {analysis.missingKeywords.map((kw, i) => <span key={i} className="badge badge-danger">{kw}</span>)}
              </div>
            </div>
          )}

          {/* Recommended Skills */}
          {analysis.recommendedSkills?.length > 0 && (
            <div className="card">
              <h3 className="font-semibold text-white mb-3 flex items-center gap-2"><Lightbulb size={16} className="text-yellow-400" /> Recommended Skills to Add</h3>
              <div className="flex flex-wrap gap-2">
                {analysis.recommendedSkills.map((s, i) => <span key={i} className="badge badge-primary">{s}</span>)}
              </div>
            </div>
          )}

          {/* Suggested Summary */}
          {analysis.suggestedSummary && (
            <div className="card border-primary-500/30 bg-primary-900/10">
              <h3 className="font-semibold text-primary-400 mb-2 flex items-center gap-2"><Lightbulb size={16} /> AI Suggested Summary</h3>
              <p className="text-sm text-gray-300 leading-relaxed">{analysis.suggestedSummary}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
