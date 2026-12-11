import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import Logo from '../components/Logo.jsx';
import PasswordInput from '../components/PasswordInput.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import * as api from '../lib/api.js';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(isLogin, f) {
  const e = {};
  if (!isLogin && f.name.trim().length < 2) e.name = 'Please enter your name';
  if (!EMAIL.test(f.email.trim())) e.email = 'Please enter a valid email address';
  if (isLogin) {
    if (!f.password) e.password = 'Please enter your password';
  } else {
    if (f.password.length < 8) e.password = 'Password must be at least 8 characters';
    if (f.confirm !== f.password) e.confirm = 'Passwords do not match';
  }
  return e;
}

function FieldError({ children }) {
  return children ? <p className="mt-1 text-xs text-red-600">{children}</p> : null;
}

export default function Auth({ mode }) {
  const isLogin = mode === 'login';
  const { user, signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';

  const [form, setForm] = useState({ name: '', email: location.state?.email || '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [emailTaken, setEmailTaken] = useState(false);
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to={from} replace />;

  const set = (k) => (e) => {
    setForm({ ...form, [k]: e.target.value });
    if (errors[k]) setErrors({ ...errors, [k]: undefined });
    if (error) setError('');
    setEmailTaken(false);
  };
  const border = (k) => (errors[k] ? '!border-red-400 focus:!ring-red-100' : '');

  const submit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setError('');
    setEmailTaken(false);

    const found = validate(isLogin, form);
    setErrors(found);
    if (Object.keys(found).length) return;

    setLoading(true);
    try {
      const email = form.email.trim().toLowerCase();
      const data = isLogin
        ? await api.login({ email, password: form.password })
        : await api.register({ name: form.name.trim(), email, password: form.password });
      signIn(data);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
      setEmailTaken(!isLogin && err.status === 409);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-sm px-4 py-16">
      <div className="mb-6 text-center"><Logo className="text-xl" /></div>
      <form onSubmit={submit} noValidate className="card space-y-4 p-6">
        <div>
          <h1 className="text-lg font-bold text-slate-900">{isLogin ? 'Welcome back' : 'Create your account'}</h1>
          <p className="text-sm text-slate-500">{isLogin ? 'Sign in to see your history.' : 'Save every analysis to your history.'}</p>
        </div>

        {!isLogin && (
          <div>
            <input
              className={`input ${border('name')}`} placeholder="Full name" autoComplete="name"
              value={form.name} onChange={set('name')}
            />
            <FieldError>{errors.name}</FieldError>
          </div>
        )}

        <div>
          <input
            className={`input ${border('email')}`} type="email" placeholder="Email" autoComplete="email" inputMode="email"
            value={form.email} onChange={set('email')}
          />
          <FieldError>{errors.email}</FieldError>
        </div>

        <div>
          <PasswordInput
            placeholder={isLogin ? 'Password' : 'Password (min 8 characters)'}
            autoComplete={isLogin ? 'current-password' : 'new-password'}
            invalid={Boolean(errors.password)}
            value={form.password} onChange={set('password')}
          />
          <FieldError>{errors.password}</FieldError>
        </div>

        {!isLogin && (
          <div>
            <PasswordInput
              placeholder="Confirm password" autoComplete="new-password"
              invalid={Boolean(errors.confirm)}
              value={form.confirm} onChange={set('confirm')}
            />
            <FieldError>{errors.confirm}</FieldError>
          </div>
        )}

        {error && (
          <div role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            <p>{error}</p>
            {emailTaken && (
              <Link
                to="/login"
                state={{ ...location.state, email: form.email.trim() }}
                className="mt-1 inline-block font-semibold text-brand-700 underline"
              >
                Sign in with this email instead
              </Link>
            )}
          </div>
        )}

        <button type="submit" className="btn-primary w-full" disabled={loading}>
          {loading && <Loader2 size={16} className="animate-spin" />} {isLogin ? 'Sign in' : 'Create account'}
        </button>
        <p className="text-center text-sm text-slate-600">
          {isLogin ? <>New here? <Link to="/register" state={location.state} className="font-semibold text-brand-700">Create an account</Link></>
                   : <>Already have an account? <Link to="/login" state={location.state} className="font-semibold text-brand-700">Sign in</Link></>}
        </p>
      </form>
    </div>
  );
}