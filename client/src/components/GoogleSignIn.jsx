import { useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import * as api from '../lib/api.js';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
export default function GoogleSignIn({ width = 280 }) {
  const { signIn } = useAuth();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!GOOGLE_CLIENT_ID) {
    return (
      <p role="alert" className="border-l-2 border-verdict-mixed bg-verdict-mixed-tint px-3 py-2 text-sm text-verdict-mixed">
        Google sign-in is not configured. Set <code className="font-mono">VITE_GOOGLE_CLIENT_ID</code> and rebuild the client.
      </p>
    );
  }

  const onSuccess = async (response) => {
    if (!response?.credential) return setError('Google did not return a credential. Please try again.');
    setError('');
    setLoading(true);
    try {
      signIn(await api.googleLogin(response.credential));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {loading && (
        <p className="flex items-center gap-2 py-2.5 text-sm text-ink-600">
          <Loader2 size={15} className="animate-spin" /> Signing you in…
        </p>
      )}
      {}
      <div className={loading ? 'hidden' : ''}>
        <GoogleLogin
          onSuccess={onSuccess}
          onError={() => setError('Google sign-in was cancelled or failed. Please try again.')}
          theme="outline"
          size="large"
          shape="rectangular"
          text="continue_with"
          width={String(width)}
        />
      </div>
      {error && <p role="alert" className="alert-error mt-3">{error}</p>}
    </div>
  );
}