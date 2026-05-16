import { useState, useRef, useEffect } from 'react';
import { aiAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { Send, Bot, User, Loader, Plus, MessageSquare, Trash2 } from 'lucide-react';

const QUICK_PROMPTS = [
  'What is useEffect in React?',
  'Explain JWT authentication',
  'What is event loop in Node.js?',
  'Difference between SQL and NoSQL',
  'What is REST API?',
  'Explain closures in JavaScript',
];

export default function ChatbotPage() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessions, setSessions] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    aiAPI.getChatSessions().then(res => setSessions(res.data.sessions)).catch(() => {});
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text) => {
    const msg = text || input.trim();
    if (!msg || loading) return;
    setInput('');
    const userMsg = { role: 'user', content: msg, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);
    try {
      const res = await aiAPI.chat({
        message: msg,
        sessionId: activeSession,
        history: messages.slice(-10),
      });
      setMessages(prev => [...prev, { role: 'assistant', content: res.data.response, timestamp: new Date() }]);
    } catch {
      toast.error('Failed to get response');
      setMessages(prev => prev.slice(0, -1));
    } finally { setLoading(false); }
  };

  const newSession = async () => {
    try {
      const res = await aiAPI.createChatSession({ title: 'New Chat' });
      setActiveSession(res.data.session._id);
      setSessions(prev => [res.data.session, ...prev]);
      setMessages([]);
    } catch { toast.error('Failed to create session'); }
  };

  const loadSession = async (sid) => {
    try {
      const res = await aiAPI.getChatSession(sid);
      setActiveSession(sid);
      setMessages(res.data.session.messages);
    } catch { toast.error('Failed to load session'); }
  };

  return (
    <div className="flex h-full gap-4 -mt-2">
      {/* Sidebar */}
      <div className="hidden lg:flex flex-col w-60 flex-shrink-0 space-y-2">
        <button onClick={newSession} className="btn-primary flex items-center gap-2 text-sm">
          <Plus size={15} /> New Chat
        </button>
        <div className="flex-1 space-y-1 overflow-y-auto">
          {sessions.map(s => (
            <button key={s._id} onClick={() => loadSession(s._id)}
              className={`w-full text-left px-3 py-2.5 rounded-xl text-sm transition-all flex items-center gap-2
              ${activeSession === s._id ? 'bg-primary-600/20 text-primary-300 border border-primary-500/30' : 'text-gray-400 hover:bg-dark-card hover:text-white'}`}>
              <MessageSquare size={13} />
              <span className="truncate">{s.title}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Chat */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="flex items-center justify-between mb-3">
          <h1 className="section-title mb-0">AI Career Coach</h1>
          <button onClick={newSession} className="lg:hidden btn-secondary text-xs flex items-center gap-1">
            <Plus size={13} /> New
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto space-y-4 mb-4">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="w-16 h-16 bg-primary-900/50 rounded-2xl flex items-center justify-center mb-4">
                <Bot size={32} className="text-primary-400" />
              </div>
              <h3 className="text-white font-semibold mb-2">Ask me anything!</h3>
              <p className="text-gray-400 text-sm mb-6 max-w-sm">I can help with technical interview questions, resume tips, and career advice.</p>
              <div className="grid grid-cols-2 gap-2 max-w-lg w-full">
                {QUICK_PROMPTS.map(p => (
                  <button key={p} onClick={() => sendMessage(p)}
                    className="btn-secondary text-xs text-left p-3 rounded-xl hover:border-primary-500/50 transition-all">
                    {p}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg, i) => (
              <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 text-white
                  ${msg.role === 'user' ? 'bg-primary-600' : 'bg-dark-card border border-dark-border'}`}>
                  {msg.role === 'user' ? <User size={15} /> : <Bot size={15} className="text-primary-400" />}
                </div>
                <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed
                  ${msg.role === 'user' ? 'bg-primary-600 text-white rounded-tr-sm' : 'bg-dark-card border border-dark-border text-gray-200 rounded-tl-sm'}`}>
                  <pre className="whitespace-pre-wrap font-sans">{msg.content}</pre>
                </div>
              </div>
            ))
          )}
          {loading && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-xl bg-dark-card border border-dark-border flex items-center justify-center">
                <Bot size={15} className="text-primary-400" />
              </div>
              <div className="bg-dark-card border border-dark-border rounded-2xl rounded-tl-sm px-4 py-3">
                <div className="flex gap-1.5 items-center h-4">
                  {[0, 1, 2].map(i => (
                    <div key={i} className="w-1.5 h-1.5 bg-primary-400 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="flex gap-3">
          <input className="input flex-1" value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
            placeholder="Ask about React, Node.js, interview tips..." />
          <button onClick={() => sendMessage()} disabled={loading || !input.trim()} className="btn-primary px-4 flex-shrink-0">
            {loading ? <Loader size={18} className="animate-spin" /> : <Send size={18} />}
          </button>
        </div>
      </div>
    </div>
  );
}
