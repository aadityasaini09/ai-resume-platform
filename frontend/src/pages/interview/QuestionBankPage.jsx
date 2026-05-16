import { useEffect, useState } from 'react';
import { questionsAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { BookOpen, Bookmark, BookmarkCheck, ChevronDown, ChevronUp, Search, Filter } from 'lucide-react';

const CATEGORIES = ['', 'MERN', 'React', 'Node', 'JavaScript', 'MongoDB', 'Express', 'Python', 'DSA', 'HR', 'System Design', 'General'];
const DIFFICULTIES = ['', 'easy', 'medium', 'hard'];

export default function QuestionBankPage() {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState(null);
  const [savedIds, setSavedIds] = useState(new Set());
  const [tab, setTab] = useState('all');
  const [saved, setSaved] = useState([]);

  const fetchQuestions = async () => {
    setLoading(true);
    try {
      const res = await questionsAPI.getAll({ category, difficulty, search });
      setQuestions(res.data.questions);
    } catch { toast.error('Failed to load questions'); }
    finally { setLoading(false); }
  };

  const fetchSaved = async () => {
    try {
      const res = await questionsAPI.getSaved();
      setSaved(res.data.questions);
      setSavedIds(new Set(res.data.questions.map(q => q._id)));
    } catch {}
  };

  useEffect(() => { fetchQuestions(); fetchSaved(); }, []);
  useEffect(() => { if (tab === 'all') fetchQuestions(); }, [category, difficulty, search, tab]);

  const toggleSave = async (id) => {
    try {
      const res = await questionsAPI.toggleSave(id);
      if (res.data.saved) {
        setSavedIds(prev => new Set([...prev, id]));
        toast.success('Question saved!');
      } else {
        setSavedIds(prev => { const s = new Set(prev); s.delete(id); return s; });
        setSaved(prev => prev.filter(q => q._id !== id));
        toast.success('Removed from saved');
      }
    } catch { toast.error('Failed to save'); }
  };

  const diffBadge = (d) => ({
    easy: 'badge-success', medium: 'badge-warning', hard: 'badge-danger'
  }[d] || 'badge-primary');

  const displayList = tab === 'saved' ? saved : questions;

  return (
    <div className="max-w-4xl mx-auto space-y-5 animate-fade-in">
      <div>
        <h1 className="section-title">Question Bank</h1>
        <p className="section-subtitle">500+ curated interview questions across all categories</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 p-1 bg-dark-card rounded-xl w-fit border border-dark-border">
        {[['all', 'All Questions'], ['saved', `Saved (${savedIds.size})`]].map(([v, l]) => (
          <button key={v} onClick={() => setTab(v)}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-all
            ${tab === v ? 'bg-primary-600 text-white' : 'text-gray-400 hover:text-white'}`}>{l}</button>
        ))}
      </div>

      {/* Filters (only for all tab) */}
      {tab === 'all' && (
        <div className="card flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input className="input pl-9 text-sm" placeholder="Search questions..."
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="input text-sm w-auto" value={category} onChange={e => setCategory(e.target.value)}>
            {CATEGORIES.map(c => <option key={c} value={c}>{c || 'All Categories'}</option>)}
          </select>
          <select className="input text-sm w-auto" value={difficulty} onChange={e => setDifficulty(e.target.value)}>
            {DIFFICULTIES.map(d => <option key={d} value={d}>{d ? d.charAt(0).toUpperCase() + d.slice(1) : 'All Levels'}</option>)}
          </select>
        </div>
      )}

      {/* Questions */}
      {loading ? (
        <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="skeleton h-16" />)}</div>
      ) : displayList.length === 0 ? (
        <div className="card text-center py-12">
          <BookOpen size={40} className="text-gray-600 mx-auto mb-3" />
          <p className="text-gray-400">{tab === 'saved' ? 'No saved questions yet' : 'No questions found'}</p>
        </div>
      ) : (
        <div className="space-y-2">
          {displayList.map((q, i) => (
            <div key={q._id} className="card hover:border-dark-border transition-all">
              <div className="flex items-start gap-3">
                <button onClick={() => setExpanded(expanded === q._id ? null : q._id)} className="flex-1 text-left">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`badge ${diffBadge(q.difficulty)}`}>{q.difficulty}</span>
                    <span className="badge badge-primary">{q.category}</span>
                  </div>
                  <p className="text-sm text-white font-medium leading-relaxed">{q.question}</p>
                </button>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button onClick={() => toggleSave(q._id)}
                    className={`p-2 rounded-lg transition-all ${savedIds.has(q._id) ? 'text-primary-400 bg-primary-900/30' : 'text-gray-400 hover:text-primary-400 hover:bg-dark-800'}`}>
                    {savedIds.has(q._id) ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
                  </button>
                  <button onClick={() => setExpanded(expanded === q._id ? null : q._id)}
                    className="p-2 text-gray-400 hover:text-white rounded-lg hover:bg-dark-800 transition-all">
                    {expanded === q._id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>
                </div>
              </div>
              {expanded === q._id && (
                <div className="mt-3 pt-3 border-t border-dark-border animate-fade-in">
                  <p className="text-xs text-primary-400 font-semibold mb-2">✨ Answer</p>
                  <p className="text-sm text-gray-300 leading-relaxed whitespace-pre-line">{q.answer}</p>
                  {q.tags?.length > 0 && (
                    <div className="flex gap-1.5 flex-wrap mt-3">
                      {q.tags.map(t => <span key={t} className="text-xs bg-dark-800 text-gray-400 px-2 py-1 rounded-lg">#{t}</span>)}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
