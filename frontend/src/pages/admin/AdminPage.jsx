import { useEffect, useState } from 'react';
import { adminAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { Users, BarChart3, Ban, Trash2, Bell, Shield, TrendingUp } from 'lucide-react';

export default function AdminPage() {
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [tab, setTab] = useState('analytics');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [notif, setNotif] = useState({ title: '', message: '', type: 'info' });
  const [sending, setSending] = useState(false);

  useEffect(() => {
    Promise.all([adminAPI.getAnalytics(), adminAPI.getUsers()])
      .then(([a, u]) => { setAnalytics(a.data.analytics); setUsers(u.data.users); })
      .finally(() => setLoading(false));
  }, []);

  const toggleBan = async (id) => {
    try {
      const res = await adminAPI.toggleBan(id);
      setUsers(prev => prev.map(u => u._id === id ? { ...u, isBanned: res.data.isBanned } : u));
      toast.success(res.data.message);
    } catch { toast.error('Action failed'); }
  };

  const deleteUser = async (id) => {
    if (!confirm('Delete this user and all their data?')) return;
    try {
      await adminAPI.deleteUser(id);
      setUsers(prev => prev.filter(u => u._id !== id));
      toast.success('User deleted');
    } catch { toast.error('Delete failed'); }
  };

  const broadcast = async () => {
    if (!notif.title || !notif.message) return toast.error('Fill all fields');
    setSending(true);
    try {
      const res = await adminAPI.broadcast(notif);
      toast.success(res.data.message);
      setNotif({ title: '', message: '', type: 'info' });
    } catch { toast.error('Broadcast failed'); }
    finally { setSending(false); }
  };

  const filteredUsers = users.filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <Shield size={24} className="text-amber-400" />
        <div>
          <h1 className="section-title mb-0">Admin Panel</h1>
          <p className="section-subtitle">Platform management</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 p-1 bg-dark-card rounded-xl w-fit border border-dark-border">
        {[['analytics', BarChart3, 'Analytics'], ['users', Users, 'Users'], ['notify', Bell, 'Broadcast']].map(([v, Icon, l]) => (
          <button key={v} onClick={() => setTab(v)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all
            ${tab === v ? 'bg-primary-600 text-white' : 'text-gray-400 hover:text-white'}`}>
            <Icon size={14} />{l}
          </button>
        ))}
      </div>

      {/* Analytics */}
      {tab === 'analytics' && analytics && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Users', value: analytics.totalUsers, icon: Users, color: 'text-blue-400' },
              { label: 'Total Resumes', value: analytics.totalResumes, icon: TrendingUp, color: 'text-emerald-400' },
              { label: 'Interviews Done', value: analytics.totalInterviews, icon: BarChart3, color: 'text-purple-400' },
              { label: 'AI API Calls', value: analytics.aiUsageTotal, icon: Bell, color: 'text-primary-400' },
            ].map(s => (
              <div key={s.label} className="card flex items-center gap-4">
                <s.icon size={24} className={s.color} />
                <div>
                  <div className="text-2xl font-bold text-white">{s.value.toLocaleString()}</div>
                  <div className="text-xs text-gray-400">{s.label}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="card">
            <h3 className="font-semibold text-white mb-4">Recent Signups</h3>
            <div className="space-y-2">
              {analytics.recentUsers?.map(u => (
                <div key={u._id} className="flex items-center justify-between py-2 border-b border-dark-border last:border-0">
                  <div>
                    <p className="text-sm font-medium text-white">{u.name}</p>
                    <p className="text-xs text-gray-500">{u.email}</p>
                  </div>
                  <div className="text-xs text-gray-400">{new Date(u.createdAt).toLocaleDateString()}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Users */}
      {tab === 'users' && (
        <div className="space-y-4">
          <input className="input" placeholder="Search users by name or email..." value={search}
            onChange={e => setSearch(e.target.value)} />
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-dark-border">
                  {['Name', 'Email', 'Role', 'Joined', 'Status', 'Actions'].map(h => (
                    <th key={h} className="text-left text-xs text-gray-400 font-semibold pb-3 pr-4">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-border">
                {filteredUsers.map(u => (
                  <tr key={u._id} className="hover:bg-dark-800/30 transition-all">
                    <td className="py-3 pr-4"><span className="text-white font-medium">{u.name}</span></td>
                    <td className="py-3 pr-4 text-gray-400 text-xs">{u.email}</td>
                    <td className="py-3 pr-4">
                      <span className={`badge ${u.role === 'admin' ? 'badge-warning' : 'badge-primary'}`}>{u.role}</span>
                    </td>
                    <td className="py-3 pr-4 text-gray-500 text-xs">{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td className="py-3 pr-4">
                      {u.isBanned ? <span className="badge badge-danger">Banned</span> : <span className="badge badge-success">Active</span>}
                    </td>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        {u.role !== 'admin' && (
                          <>
                            <button onClick={() => toggleBan(u._id)}
                              className={`p-1.5 rounded-lg transition-all ${u.isBanned ? 'text-emerald-400 hover:bg-emerald-900/20' : 'text-amber-400 hover:bg-amber-900/20'}`}>
                              <Ban size={14} />
                            </button>
                            <button onClick={() => deleteUser(u._id)}
                              className="p-1.5 rounded-lg text-red-400 hover:bg-red-900/20 transition-all">
                              <Trash2 size={14} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredUsers.length === 0 && <p className="text-center text-gray-500 py-8">No users found</p>}
          </div>
        </div>
      )}

      {/* Broadcast */}
      {tab === 'notify' && (
        <div className="card max-w-lg space-y-4">
          <h3 className="font-semibold text-white flex items-center gap-2"><Bell size={16} /> Send Broadcast Notification</h3>
          <p className="text-sm text-gray-400">This will send a notification to all active users.</p>
          <div>
            <label className="label">Title</label>
            <input className="input" value={notif.title} onChange={e => setNotif(p => ({ ...p, title: e.target.value }))} placeholder="Notification title" />
          </div>
          <div>
            <label className="label">Message</label>
            <textarea className="input resize-none" rows={4} value={notif.message}
              onChange={e => setNotif(p => ({ ...p, message: e.target.value }))} placeholder="Your message..." />
          </div>
          <div>
            <label className="label">Type</label>
            <select className="input" value={notif.type} onChange={e => setNotif(p => ({ ...p, type: e.target.value }))}>
              {['info', 'success', 'warning', 'tip'].map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <button onClick={broadcast} disabled={sending} className="btn-primary flex items-center gap-2">
            <Bell size={16} /> {sending ? 'Sending...' : 'Send to All Users'}
          </button>
        </div>
      )}
    </div>
  );
}
