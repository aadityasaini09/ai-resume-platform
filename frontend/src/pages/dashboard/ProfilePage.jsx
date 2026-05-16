import { useState, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { userAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { Camera, Save, Lock, Trash2, User, CheckCircle } from 'lucide-react';

export default function ProfilePage() {
  const { user, updateUser, logout } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '', bio: user?.bio || '', location: user?.location || '',
    linkedIn: user?.linkedIn || '', github: user?.github || '',
    skills: (user?.skills || []).join(', '),
  });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [saving, setSaving] = useState(false);
  const [changingPw, setChangingPw] = useState(false);
  const [avatar, setAvatar] = useState(null);
  const fileRef = useRef();

  const saveProfile = async () => {
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k === 'skills') fd.append('skills', v.split(',').map(s => s.trim()).filter(Boolean));
        else fd.append(k, v);
      });
      if (avatar) fd.append('avatar', avatar);
      const res = await userAPI.updateProfile(fd);
      updateUser(res.data.user);
      toast.success('Profile updated!');
    } catch { toast.error('Update failed'); }
    finally { setSaving(false); }
  };

  const changePassword = async () => {
    if (pwForm.newPassword !== pwForm.confirm) return toast.error('Passwords do not match');
    if (pwForm.newPassword.length < 6) return toast.error('Minimum 6 characters');
    setChangingPw(true);
    try {
      await userAPI.changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      toast.success('Password changed!');
      setPwForm({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setChangingPw(false); }
  };

  const deleteAccount = async () => {
    if (!confirm('Are you sure? This will permanently delete your account and all data.')) return;
    try {
      await userAPI.deleteAccount();
      logout();
    } catch { toast.error('Delete failed'); }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="section-title">Profile Settings</h1>
        <p className="section-subtitle">Manage your account details</p>
      </div>

      {/* Avatar */}
      <div className="card flex items-center gap-5">
        <div className="relative">
          <div className="w-20 h-20 rounded-2xl bg-primary-600 flex items-center justify-center text-white text-2xl font-bold overflow-hidden">
            {avatar ? <img src={URL.createObjectURL(avatar)} className="w-full h-full object-cover" />
              : user?.avatar ? <img src={user.avatar} className="w-full h-full object-cover" />
              : user?.name?.[0]?.toUpperCase()}
          </div>
          <button onClick={() => fileRef.current.click()}
            className="absolute -bottom-1 -right-1 w-7 h-7 bg-primary-600 rounded-full flex items-center justify-center hover:bg-primary-500 transition-all">
            <Camera size={12} className="text-white" />
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden"
            onChange={e => setAvatar(e.target.files[0])} />
        </div>
        <div>
          <p className="text-white font-semibold">{user?.name}</p>
          <p className="text-gray-400 text-sm">{user?.email}</p>
          <div className="flex items-center gap-2 mt-1">
            <span className="badge badge-primary capitalize">{user?.role}</span>
            {user?.isEmailVerified && <span className="flex items-center gap-1 text-xs text-emerald-400"><CheckCircle size={11} /> Verified</span>}
          </div>
        </div>
      </div>

      {/* Profile form */}
      <div className="card space-y-4">
        <h3 className="font-semibold text-white">Personal Info</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="label">Full Name</label>
            <input className="input" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
          </div>
          <div className="col-span-2">
            <label className="label">Bio</label>
            <textarea className="input resize-none" rows={3} value={form.bio} onChange={e => setForm(p => ({ ...p, bio: e.target.value }))} placeholder="Tell something about yourself..." />
          </div>
          <div>
            <label className="label">Location</label>
            <input className="input" value={form.location} onChange={e => setForm(p => ({ ...p, location: e.target.value }))} placeholder="City, Country" />
          </div>
          <div>
            <label className="label">Skills (comma separated)</label>
            <input className="input" value={form.skills} onChange={e => setForm(p => ({ ...p, skills: e.target.value }))} placeholder="React, Node.js, MongoDB" />
          </div>
          <div>
            <label className="label">LinkedIn URL</label>
            <input className="input" value={form.linkedIn} onChange={e => setForm(p => ({ ...p, linkedIn: e.target.value }))} placeholder="linkedin.com/in/..." />
          </div>
          <div>
            <label className="label">GitHub URL</label>
            <input className="input" value={form.github} onChange={e => setForm(p => ({ ...p, github: e.target.value }))} placeholder="github.com/..." />
          </div>
        </div>
        <button onClick={saveProfile} disabled={saving} className="btn-primary flex items-center gap-2">
          <Save size={16} /> {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      {/* Change password */}
      <div className="card space-y-4">
        <h3 className="font-semibold text-white flex items-center gap-2"><Lock size={16} /> Change Password</h3>
        <div className="space-y-3">
          <input className="input" type="password" placeholder="Current password"
            value={pwForm.currentPassword} onChange={e => setPwForm(p => ({ ...p, currentPassword: e.target.value }))} />
          <input className="input" type="password" placeholder="New password (min 6)"
            value={pwForm.newPassword} onChange={e => setPwForm(p => ({ ...p, newPassword: e.target.value }))} />
          <input className="input" type="password" placeholder="Confirm new password"
            value={pwForm.confirm} onChange={e => setPwForm(p => ({ ...p, confirm: e.target.value }))} />
        </div>
        <button onClick={changePassword} disabled={changingPw} className="btn-secondary flex items-center gap-2 text-sm">
          <Lock size={14} /> {changingPw ? 'Changing...' : 'Change Password'}
        </button>
      </div>

      {/* Danger zone */}
      <div className="card border-red-500/20 bg-red-900/5">
        <h3 className="font-semibold text-red-400 mb-3">Danger Zone</h3>
        <p className="text-sm text-gray-400 mb-4">Once you delete your account, all data will be permanently removed.</p>
        <button onClick={deleteAccount} className="flex items-center gap-2 text-sm text-red-400 hover:text-red-300 bg-red-900/20 hover:bg-red-900/30 px-4 py-2 rounded-xl transition-all">
          <Trash2 size={14} /> Delete Account
        </button>
      </div>
    </div>
  );
}
