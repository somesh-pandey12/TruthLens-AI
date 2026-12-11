import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { Loader2 } from 'lucide-react';
import Logo from '../components/Logo.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import * as api from '../lib/api.js';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

export default function Login() {
  const { user, signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to={from} replace />;

  const onSuccess = async (response) => {
    if (!response?.credential) return setError('Google did not return a credential. Please try again.');
    setError('');
    setLoading(true);
    try {
      const data = await api.googleLogin(response.credential);
      signIn(data);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-sm px-4 py-16">
      <div className="mb-6 text-center"><Logo className="text-xl" /></div>
      <div className="card space-y-5 p-6">
        <div>
          <h1 className="text-lg font-bold text-slate-900">Sign in to TruthLens</h1>
          <p className="text-sm text-slate-500">Use your Google account to save every analysis to your history.</p>
        </div>

        {!GOOGLE_CLIENT_ID ? (
          <p role="alert" className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
            Google sign-in is not configured. Set <code>VITE_GOOGLE_CLIENT_ID</code> and rebuild the client.
          </p>
        ) : (
          <>
            {loading && (
              <p className="flex items-center justify-center gap-2 py-3 text-sm text-slate-600">
                <Loader2 size={16} className="animate-spin" /> Signing you in…
              </p>
            )}
            {}
            <div className={loading ? 'hidden' : 'flex justify-center'}>
              <GoogleLogin
                onSuccess={onSuccess}
                onError={() => setError('Google sign-in was cancelled or failed. Please try again.')}
                theme="outline"
                size="large"
                shape="pill"
                text="continue_with"
                width="280"
              />
            </div>
          </>
        )}

        {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      </div>
    </div>
  );
}