import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { interviewAPI, aiAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { Send, Mic, MicOff, CheckCircle, Loader, Clock, ChevronLeft, ChevronRight } from 'lucide-react';

export default function InterviewSessionPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [interview, setInterview] = useState(null);
  const [currentQ, setCurrentQ] = useState(0);
  const [answer, setAnswer] = useState('');
  const [evaluation, setEvaluation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [evaluating, setEvaluating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [answered, setAnswered] = useState([]);
  const [timeStart] = useState(Date.now());
  const [elapsed, setElapsed] = useState(0);
  const timerRef = useRef();

  useEffect(() => {
    interviewAPI.getOne(id).then(res => setInterview(res.data.interview)).catch(() => navigate('/interview')).finally(() => setLoading(false));
    timerRef.current = setInterval(() => setElapsed(Math.floor((Date.now() - timeStart) / 1000)), 1000);
    return () => clearInterval(timerRef.current);
  }, [id]);

  const formatTime = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const submitAnswer = async () => {
    if (!answer.trim()) return toast.error('Please enter an answer');
    setEvaluating(true);
    try {
      const q = interview.questions[currentQ];
      const evalRes = await aiAPI.evaluateAnswer({ question: q.question, answer, type: interview.type });
      const eval_ = evalRes.data.evaluation;
      setEvaluation(eval_);
      await interviewAPI.submitAnswer(id, {
        questionIndex: currentQ,
        answer,
        evaluation: eval_,
        timeSpent: Math.floor((Date.now() - timeStart) / 1000),
      });
      setAnswered(prev => [...new Set([...prev, currentQ])]);
    } catch { toast.error('Evaluation failed'); }
    finally { setEvaluating(false); }
  };

  const nextQuestion = () => {
    setEvaluation(null);
    setAnswer('');
    setCurrentQ(prev => prev + 1);
  };

  const finishInterview = async () => {
    setSubmitting(true);
    try {
      await interviewAPI.complete(id, { duration: elapsed });
      navigate(`/interview/results/${id}`);
    } catch { toast.error('Failed to complete interview'); }
    finally { setSubmitting(false); }
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" /></div>;
  if (!interview) return null;

  const question = interview.questions[currentQ];
  const isLast = currentQ === interview.questions.length - 1;
  const progress = (answered.length / interview.questions.length) * 100;

  return (
    <div className="max-w-3xl mx-auto space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-white">{interview.type} Interview</h1>
          <p className="text-xs text-gray-500 capitalize">{interview.difficulty} difficulty</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-gray-400 text-sm">
            <Clock size={14} /> {formatTime(elapsed)}
          </div>
          <div className="text-sm text-gray-400">
            <span className="text-white font-semibold">{currentQ + 1}</span> / {interview.questions.length}
          </div>
        </div>
      </div>

      {/* Progress */}
      <div className="h-2 bg-dark-800 rounded-full overflow-hidden">
        <div className="h-full bg-gradient-to-r from-primary-600 to-purple-500 rounded-full transition-all duration-500" style={{ width: `${((currentQ + 1) / interview.questions.length) * 100}%` }} />
      </div>

      {/* Question Navigator */}
      <div className="flex gap-1.5 flex-wrap">
        {interview.questions.map((_, i) => (
          <div key={i} className={`w-8 h-8 rounded-lg text-xs font-bold flex items-center justify-center transition-all
            ${i === currentQ ? 'bg-primary-600 text-white' : answered.includes(i) ? 'bg-emerald-700 text-white' : 'bg-dark-800 text-gray-500'}`}>
            {answered.includes(i) ? '✓' : i + 1}
          </div>
        ))}
      </div>

      {/* Question */}
      <div className="card border-primary-500/30 bg-primary-900/10">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center flex-shrink-0 text-white text-sm font-bold">
            Q{currentQ + 1}
          </div>
          <p className="text-white text-base leading-relaxed">{question.question}</p>
        </div>
        {question.tips && (
          <p className="text-xs text-gray-500 mt-3 pl-11">💡 Tip: {question.tips}</p>
        )}
      </div>

      {/* Answer */}
      {!evaluation ? (
        <div className="card space-y-4">
          <label className="label">Your Answer</label>
          <textarea className="input resize-none text-sm" rows={6} value={answer}
            onChange={e => setAnswer(e.target.value)}
            placeholder="Type your answer here. Be specific and include examples where possible..." />
          <button onClick={submitAnswer} disabled={evaluating || !answer.trim()} className="btn-primary w-full flex items-center justify-center gap-2">
            {evaluating ? <><Loader size={18} className="animate-spin" /> Evaluating...</> : <><Send size={18} /> Submit Answer</>}
          </button>
        </div>
      ) : (
        <div className="space-y-4 animate-slide-up">
          {/* Score */}
          <div className="card text-center border-primary-500/30">
            <div className={`text-5xl font-black mb-2 ${evaluation.score >= 7 ? 'text-emerald-400' : evaluation.score >= 5 ? 'text-amber-400' : 'text-red-400'}`}>
              {evaluation.score}/10
            </div>
            <p className="text-gray-400 text-sm">{evaluation.correctness}</p>
            <div className="flex justify-center gap-4 mt-3 text-xs text-gray-400">
              <span>Confidence: {evaluation.confidenceScore}/10</span>
              <span>Communication: {evaluation.communicationScore}/10</span>
            </div>
          </div>

          {/* Feedback */}
          <div className="grid sm:grid-cols-2 gap-4">
            {evaluation.strengths?.length > 0 && (
              <div className="card border-emerald-500/20 bg-emerald-900/10">
                <h3 className="text-emerald-400 font-semibold text-sm mb-2">✓ Strengths</h3>
                <ul className="space-y-1">{evaluation.strengths.map((s, i) => <li key={i} className="text-xs text-gray-300">• {s}</li>)}</ul>
              </div>
            )}
            {evaluation.improvements?.length > 0 && (
              <div className="card border-amber-500/20 bg-amber-900/10">
                <h3 className="text-amber-400 font-semibold text-sm mb-2">⚡ Improve</h3>
                <ul className="space-y-1">{evaluation.improvements.map((s, i) => <li key={i} className="text-xs text-gray-300">• {s}</li>)}</ul>
              </div>
            )}
          </div>

          {evaluation.betterAnswer && (
            <div className="card border-primary-500/30 bg-primary-900/10">
              <h3 className="text-primary-400 font-semibold text-sm mb-2">✨ Model Answer</h3>
              <p className="text-xs text-gray-300 leading-relaxed">{evaluation.betterAnswer}</p>
            </div>
          )}

          {isLast ? (
            <button onClick={finishInterview} disabled={submitting}
              className="btn-primary w-full flex items-center justify-center gap-2 py-4">
              {submitting ? <Loader size={18} className="animate-spin" /> : <CheckCircle size={18} />}
              {submitting ? 'Finishing...' : 'Finish & See Results'}
            </button>
          ) : (
            <button onClick={nextQuestion} className="btn-primary w-full flex items-center justify-center gap-2">
              Next Question <ChevronRight size={18} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
