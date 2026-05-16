import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { dashboardAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { FileText, Mic, Zap, Brain, TrendingUp, AlertTriangle, Plus, ArrowRight } from 'lucide-react';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Filler } from 'chart.js';
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Filler);

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardAPI.get().then(res => setData(res.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  const chartData = data ? {
    labels: data.interviewHistory.map(h => new Date(h.date).toLocaleDateString('en', { month: 'short', day: 'numeric' })),
    datasets: [{
      label: 'Interview Score',
      data: data.interviewHistory.map(h => h.score),
      borderColor: '#6366f1',
      backgroundColor: 'rgba(99,102,241,0.1)',
      fill: true,
      tension: 0.4,
      pointBackgroundColor: '#6366f1',
    }]
  } : null;

  const chartOptions = {
    responsive: true,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { color: '#2e2e42' }, ticks: { color: '#9ca3af', font: { size: 11 } } },
      y: { grid: { color: '#2e2e42' }, ticks: { color: '#9ca3af', font: { size: 11 } }, min: 0, max: 100 }
    }
  };

  if (loading) return (
    <div className="space-y-4 animate-pulse">
      {[...Array(3)].map((_, i) => <div key={i} className="skeleton h-32" />)}
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="section-title">Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
        <p className="section-subtitle">Here's your performance overview</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Resumes', value: data?.stats.totalResumes || 0, icon: FileText, color: 'text-blue-400', bg: 'bg-blue-900/30' },
          { label: 'Interviews', value: data?.stats.totalInterviews || 0, icon: Mic, color: 'text-purple-400', bg: 'bg-purple-900/30' },
          { label: 'Avg ATS Score', value: data?.stats.avgResumeScore ? `${data.stats.avgResumeScore}%` : 'N/A', icon: Zap, color: 'text-emerald-400', bg: 'bg-emerald-900/30' },
          { label: 'AI Usage', value: data?.stats.aiUsageCount || 0, icon: Brain, color: 'text-primary-400', bg: 'bg-primary-900/30' },
        ].map(s => (
          <div key={s.label} className="card flex items-center gap-4">
            <div className={`w-12 h-12 ${s.bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
              <s.icon size={22} className={s.color} />
            </div>
            <div>
              <div className="text-2xl font-bold text-white">{s.value}</div>
              <div className="text-xs text-gray-400">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Chart */}
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-white flex items-center gap-2"><TrendingUp size={18} className="text-primary-400" /> Interview Progress</h2>
          </div>
          {chartData && chartData.labels.length > 0 ? (
            <Line data={chartData} options={chartOptions} height={80} />
          ) : (
            <div className="flex flex-col items-center justify-center h-40 text-gray-500">
              <Mic size={32} className="mb-2 opacity-30" />
              <p className="text-sm">No interview data yet</p>
              <Link to="/interview" className="btn-primary mt-3 text-sm inline-flex items-center gap-1">
                <Plus size={14} /> Start Interview
              </Link>
            </div>
          )}
        </div>

        {/* Weak Areas */}
        <div className="card">
          <h2 className="font-bold text-white flex items-center gap-2 mb-4"><AlertTriangle size={18} className="text-amber-400" /> Weak Areas</h2>
          {data?.weakAreas?.length > 0 ? (
            <div className="space-y-3">
              {data.weakAreas.map(area => (
                <div key={area.type}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-300">{area.type}</span>
                    <span className="text-amber-400">{area.avgScore}%</span>
                  </div>
                  <div className="h-2 bg-dark-800 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-red-500 to-amber-500 rounded-full" style={{ width: `${area.avgScore}%` }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm">Complete interviews to see weak areas</p>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Build Resume', to: '/resume', icon: FileText, desc: 'Create or edit resumes', color: 'from-blue-600 to-blue-700' },
          { label: 'Analyze Resume', to: '/resume/analyze', icon: Zap, desc: 'Get AI feedback', color: 'from-purple-600 to-purple-700' },
          { label: 'Mock Interview', to: '/interview', icon: Mic, desc: 'Practice & improve', color: 'from-orange-600 to-orange-700' },
          { label: 'AI Chatbot', to: '/chatbot', icon: Brain, desc: 'Ask anything', color: 'from-emerald-600 to-emerald-700' },
        ].map(a => (
          <Link key={a.label} to={a.to}
            className={`card bg-gradient-to-br ${a.color} border-0 hover:opacity-90 transition-all group`}>
            <a.icon size={24} className="text-white mb-3" />
            <h3 className="text-white font-bold text-sm mb-1">{a.label}</h3>
            <p className="text-white/70 text-xs">{a.desc}</p>
            <ArrowRight size={14} className="text-white mt-3 group-hover:translate-x-1 transition-transform" />
          </Link>
        ))}
      </div>

      {/* Recent */}
      {data?.recentInterviews?.length > 0 && (
        <div className="card">
          <h2 className="font-bold text-white mb-4">Recent Interviews</h2>
          <div className="space-y-2">
            {data.recentInterviews.map(interview => (
              <div key={interview._id} className="flex items-center justify-between py-2 border-b border-dark-border last:border-0">
                <div>
                  <span className="text-sm font-medium text-white">{interview.type}</span>
                  <span className="text-xs text-gray-500 ml-2">{new Date(interview.createdAt).toLocaleDateString()}</span>
                </div>
                <div className={`badge ${interview.overallScore >= 7 ? 'badge-success' : interview.overallScore >= 5 ? 'badge-warning' : 'badge-danger'}`}>
                  {interview.overallScore}/10
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
