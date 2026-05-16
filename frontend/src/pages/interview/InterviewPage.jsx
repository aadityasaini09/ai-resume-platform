import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { aiAPI, interviewAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { Mic, Play, History, Loader, ChevronRight } from 'lucide-react';
import { useEffect } from 'react';
import { interviewAPI as iAPI } from '../../services/api';

const TYPES = ['MERN', 'React', 'Node', 'JavaScript', 'Python', 'DSA', 'HR', 'System Design', 'General'];
const DIFFICULTIES = ['easy', 'medium', 'hard'];
const COUNTS = [3, 5, 7, 10];

export default function InterviewPage() {
  const [type, setType] = useState('MERN');
  const [difficulty, setDifficulty] = useState('medium');
  const [count, setCount] = useState(5);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    iAPI.getAll().then(res => setHistory(res.data.interviews.slice(0, 5))).catch(() => {});
  }, []);

  const startInterview = async () => {
    setLoading(true);
    try {
      toast.loading('Generating questions with AI...', { id: 'gen' });
      const qRes = await aiAPI.generateQuestions({ type, difficulty, count });
      toast.dismiss('gen');
      const iRes = await interviewAPI.start({ type, difficulty, questions: qRes.data.questions });
      navigate(`/interview/session/${iRes.data.interview._id}`);
    } catch (err) {
      toast.dismiss('gen');
      toast.error(err.response?.data?.message || 'Failed to start interview');
    } finally { setLoading(false); }
  };

  const scoreColor = (s) => s >= 7 ? 'badge-success' : s >= 5 ? 'badge-warning' : 'badge-danger';

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="section-title">Mock Interview</h1>
        <p className="section-subtitle">AI-generated questions with real-time evaluation</p>
      </div>

      <div className="card space-y-5">
        <div>
          <label className="label">Interview Type</label>
          <div className="flex flex-wrap gap-2">
            {TYPES.map(t => (
              <button key={t} onClick={() => setType(t)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all
                ${type === t ? 'bg-primary-600 text-white' : 'bg-dark-800 text-gray-400 hover:text-white'}`}>
                {t}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="label">Difficulty</label>
          <div className="flex gap-2">
            {DIFFICULTIES.map(d => (
              <button key={d} onClick={() => setDifficulty(d)}
                className={`flex-1 py-2 rounded-xl text-sm font-medium capitalize transition-all
                ${difficulty === d
                  ? d === 'easy' ? 'bg-emerald-600 text-white' : d === 'medium' ? 'bg-amber-600 text-white' : 'bg-red-600 text-white'
                  : 'bg-dark-800 text-gray-400 hover:text-white'}`}>
                {d}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="label">Number of Questions</label>
          <div className="flex gap-2">
            {COUNTS.map(c => (
              <button key={c} onClick={() => setCount(c)}
                className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all
                ${count === c ? 'bg-primary-600 text-white' : 'bg-dark-800 text-gray-400 hover:text-white'}`}>
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-dark-800 rounded-xl p-4 text-sm text-gray-400 space-y-1">
          <p>📋 <strong className="text-white">{count}</strong> {type} questions ({difficulty})</p>
          <p>🤖 AI will evaluate your answers in real-time</p>
          <p>📊 Get detailed feedback and score</p>
        </div>

        <button onClick={startInterview} disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 py-4 text-base">
          {loading ? <><Loader size={20} className="animate-spin" /> Generating Questions...</> : <><Play size={20} /> Start Interview</>}
        </button>
      </div>

      {/* History */}
      {history.length > 0 && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-white flex items-center gap-2"><History size={16} /> Recent Interviews</h3>
            <Link to="/dashboard" className="text-xs text-primary-400 hover:text-primary-300">View all</Link>
          </div>
          <div className="space-y-2">
            {history.map(h => (
              <Link key={h._id} to={`/interview/results/${h._id}`}
                className="flex items-center justify-between p-3 bg-dark-800 rounded-xl hover:bg-dark-800/80 transition-all group">
                <div>
                  <span className="text-sm font-medium text-white">{h.type}</span>
                  <span className="text-xs text-gray-500 ml-2 capitalize">{h.difficulty}</span>
                  <p className="text-xs text-gray-500">{new Date(h.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`badge ${scoreColor(h.overallScore)}`}>{h.overallScore}/10</span>
                  <ChevronRight size={14} className="text-gray-500 group-hover:text-white transition-colors" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
