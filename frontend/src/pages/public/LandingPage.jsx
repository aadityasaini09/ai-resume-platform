import { Link } from 'react-router-dom';
import { Brain, FileText, Mic, MessageSquare, BarChart3, Zap, Star, ArrowRight, CheckCircle } from 'lucide-react';

const features = [
  { icon: FileText, title: 'AI Resume Builder', desc: 'Build ATS-optimized resumes with live preview, drag-and-drop sections, and beautiful templates.', color: 'from-blue-500 to-cyan-500' },
  { icon: Zap, title: 'AI Resume Analyzer', desc: 'Get instant ATS score, grammar feedback, keyword suggestions, and improvement tips powered by GROQ AI.', color: 'from-purple-500 to-pink-500' },
  { icon: Mic, title: 'Mock Interview', desc: 'Practice with AI-generated questions in MERN, React, Node, HR and more. Get real-time evaluation.', color: 'from-orange-500 to-red-500' },
  { icon: MessageSquare, title: 'AI Chatbot', desc: 'Ask anything about tech interviews, get explanations, tips, and guidance from your AI career coach.', color: 'from-emerald-500 to-teal-500' },
  { icon: BarChart3, title: 'Performance Analytics', desc: 'Track your progress with detailed charts, identify weak areas, and monitor improvement over time.', color: 'from-yellow-500 to-orange-500' },
  { icon: Brain, title: 'Question Bank', desc: '500+ curated questions across MERN, DSA, and HR categories with difficulty levels and save feature.', color: 'from-pink-500 to-rose-500' },
];

const stats = [
  { value: '10K+', label: 'Resumes Built' },
  { value: '95%', label: 'ATS Pass Rate' },
  { value: '500+', label: 'Interview Questions' },
  { value: '4.9★', label: 'User Rating' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-dark-900 text-white">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-dark-border glass px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <Brain size={18} className="text-white" />
            </div>
            <span className="font-bold text-lg">ResumeAI</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="btn-ghost text-sm">Sign In</Link>
            <Link to="/register" className="btn-primary text-sm">Get Started Free</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-6 text-center relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-primary-600/10 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-4xl mx-auto">
          <div className="badge-primary inline-flex mb-6">
            <Zap size={12} /> Powered by GROQ AI (Llama 3 70B)
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold leading-tight mb-6">
            Build. Analyze.
            <span className="block bg-gradient-to-r from-primary-400 to-purple-400 bg-clip-text text-transparent">Ace Interviews.</span>
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            The all-in-one AI platform for job seekers. Create stunning resumes, get ATS scores, practice mock interviews, and land your dream job.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="btn-primary text-base px-8 py-4 inline-flex items-center gap-2">
              Start for Free <ArrowRight size={18} />
            </Link>
            <Link to="/login" className="btn-secondary text-base px-8 py-4">Sign In</Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-20">
            {stats.map(s => (
              <div key={s.label} className="card text-center">
                <div className="text-3xl font-extrabold text-primary-400 mb-1">{s.value}</div>
                <div className="text-sm text-gray-400">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-bold mb-4">Everything You Need to Land the Job</h2>
            <p className="text-gray-400 text-lg max-w-xl mx-auto">From resume creation to interview preparation, we've got every step covered.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, desc, color }) => (
              <div key={title} className="card hover:border-primary-500/40 transition-all duration-300 group">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-4 shadow-lg`}>
                  <Icon size={22} className="text-white" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2 group-hover:text-primary-300 transition-colors">{title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6">
        <div className="max-w-2xl mx-auto card text-center border-primary-500/30 bg-primary-900/20">
          <h2 className="text-3xl font-bold mb-4">Ready to Land Your Dream Job?</h2>
          <p className="text-gray-400 mb-8">Join thousands of job seekers who've boosted their careers with ResumeAI.</p>
          <Link to="/register" className="btn-primary inline-flex items-center gap-2 text-base px-8 py-4">
            Create Free Account <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-dark-border py-8 px-6 text-center text-gray-500 text-sm">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Brain size={16} className="text-primary-500" />
          <span className="font-semibold text-white">ResumeAI</span>
        </div>
        <p>© {new Date().getFullYear()} ResumeAI. Built with MERN Stack + GROQ AI.</p>
      </footer>
    </div>
  );
}
