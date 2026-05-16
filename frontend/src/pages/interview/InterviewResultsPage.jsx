// InterviewResultsPage.jsx
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { interviewAPI } from '../../services/api';
import { Trophy, ChevronDown, ChevronUp, ArrowLeft, Mic } from 'lucide-react';

export default function InterviewResultsPage() {
  const { id } = useParams();
  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    interviewAPI.getOne(id).then(res => setInterview(res.data.interview)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" /></div>;
  if (!interview) return null;

  const scoreColor = interview.overallScore >= 7 ? 'text-emerald-400' : interview.overallScore >= 5 ? 'text-amber-400' : 'text-red-400';

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <Link to="/interview" className="flex items-center gap-2 text-gray-400 hover:text-white text-sm">
        <ArrowLeft size={16} /> Back to Interviews
      </Link>

      <div className="card text-center border-primary-500/30 bg-gradient-to-b from-primary-900/20 to-transparent">
        <Trophy size={40} className={`mx-auto mb-3 ${scoreColor}`} />
        <div className={`text-6xl font-black mb-2 ${scoreColor}`}>{interview.overallScore}/10</div>
        <h2 className="text-xl font-bold text-white mb-1">{interview.type} Interview Complete</h2>
        <p className="text-gray-400 text-sm capitalize">{interview.difficulty} difficulty • {interview.questions.length} questions</p>
      </div>

      <div className="card">
        <h3 className="font-semibold text-white mb-4">Question Breakdown</h3>
        <div className="space-y-3">
          {interview.questions.map((q, i) => (
            <div key={i} className="bg-dark-800 rounded-xl overflow-hidden">
              <button onClick={() => setExpanded(expanded === i ? null : i)}
                className="w-full flex items-center justify-between p-4 text-left">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold
                    ${(q.score || 0) >= 7 ? 'bg-emerald-700 text-white' : (q.score || 0) >= 5 ? 'bg-amber-700 text-white' : 'bg-red-700 text-white'}`}>
                    {q.score || 0}
                  </div>
                  <p className="text-sm text-gray-200 line-clamp-1">{q.question}</p>
                </div>
                {expanded === i ? <ChevronUp size={14} className="text-gray-400 flex-shrink-0" /> : <ChevronDown size={14} className="text-gray-400 flex-shrink-0" />}
              </button>
              {expanded === i && (
                <div className="px-4 pb-4 space-y-3 border-t border-dark-border pt-3">
                  {q.userAnswer && <div><p className="text-xs text-gray-500 mb-1">Your Answer:</p><p className="text-xs text-gray-300">{q.userAnswer}</p></div>}
                  {q.aiFeedback && <div><p className="text-xs text-primary-400 mb-1">AI Suggested:</p><p className="text-xs text-gray-300">{q.aiFeedback}</p></div>}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="flex gap-3">
        <Link to="/interview" className="btn-primary flex-1 flex items-center justify-center gap-2">
          <Mic size={16} /> Try Again
        </Link>
        <Link to="/dashboard" className="btn-secondary flex-1 flex items-center justify-center gap-2">
          Dashboard
        </Link>
      </div>
    </div>
  );
}
