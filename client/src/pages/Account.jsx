import { useState } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import PasswordInput from '../components/PasswordInput.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import * as api from '../lib/api.js';

export default function Account() {
  const { user } = useAuth();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => {
    setForm({ ...form, [k]: e.target.value });
    setError('');
    setDone(false);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setError('');
    setDone(false);

    if (!form.currentPassword) return setError('Please enter your current password');
    if (form.newPassword.length < 8) return setError('New password must be at least 8 characters');
    if (form.newPassword !== form.confirm) return setError('New passwords do not match');
    if (form.newPassword === form.currentPassword) return setError('New password must be different from the current one');

    setLoading(true);
    try {
      await api.changePassword({ currentPassword: form.currentPassword, newPassword: form.newPassword });
      setForm({ currentPassword: '', newPassword: '', confirm: '' });
      setDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-sm px-4 py-12">
      <div className="card mb-4 p-6">
        <h1 className="text-lg font-bold text-slate-900">Your account</h1>
        <p className="mt-1 text-sm text-slate-600">{user.name}</p>
        <p className="text-sm text-slate-500">{user.email}</p>
      </div>

      <form onSubmit={submit} className="card space-y-4 p-6">
        <h2 className="text-base font-bold text-slate-900">Change password</h2>
        <PasswordInput placeholder="Current password" autoComplete="current-password" value={form.currentPassword} onChange={set('currentPassword')} />
        <PasswordInput placeholder="New password (min 8 characters)" autoComplete="new-password" value={form.newPassword} onChange={set('newPassword')} />
        <PasswordInput placeholder="Confirm new password" autoComplete="new-password" value={form.confirm} onChange={set('confirm')} />

        {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        {done && (
          <p role="status" className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
            <CheckCircle2 size={16} /> Password updated successfully
          </p>
        )}

        <button type="submit" className="btn-primary w-full" disabled={loading}>
          {loading && <Loader2 size={16} className="animate-spin" />} Update password
        </button>
      </form>
    </div>
  );
}