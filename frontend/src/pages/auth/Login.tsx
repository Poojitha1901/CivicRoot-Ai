import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth, DEMO_ACCOUNTS } from '../../hooks/useAuth';
import { Leaf, AlertCircle } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let token = '';
      let userData = null;

      try {
        // Attempt strict real backend authentication
        const formData = new FormData();
        formData.append('username', email);
        formData.append('password', password);

        const response = await fetch('http://127.0.0.1:8000/token', {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          throw new Error('Invalid email or password.');
        }

        const data = await response.json();
        token = data.access_token;

        const userResponse = await fetch('http://127.0.0.1:8000/users/me', {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (!userResponse.ok) {
          throw new Error('Failed to retrieve user profile.');
        }

        userData = await userResponse.json();
      } catch (backendErr: any) {
        // ONLY allow fallback if the backend is physically offline (Failed to fetch)
        // If the backend actively rejected the password (401), we enforce the rejection.
        if (backendErr.message === 'Failed to fetch') {
          console.warn('Backend offline. Falling back to secure local validation for preview.');
          const match = Object.values(DEMO_ACCOUNTS).find(
            (a) => a.email === email.toLowerCase().trim() && a.password === password
          );
          if (!match) throw new Error('Invalid email or password.');
          
          token = `offline-jwt-mock-${Date.now()}`;
          userData = match.user;
        } else {
          throw backendErr;
        }
      }

      // Process successful login (real or offline preview)
      login(token, userData);

      if (userData.role === 'admin') {
        navigate('/admin/dashboard');
      } else if (userData.role === 'officer') {
        navigate('/officer/dashboard');
      } else {
        navigate('/citizen/dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Unable to sign in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] flex items-center justify-center p-4">
      <div className="w-full max-w-[380px]">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center mb-4 shadow-sm">
            <Leaf className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-text-primary tracking-tight">CivicRoot AI</h1>
          <p className="text-sm text-text-secondary mt-1.5">Sign in to your account</p>
        </div>

        <div className="bg-white border border-border rounded-2xl p-6 md:p-8 shadow-sm">
          <form className="space-y-5" onSubmit={handleSubmit}>
            {error && (
              <div className="bg-critical-pale border border-red-100 text-critical text-[13px] rounded-lg px-3.5 py-3 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
            
            <div>
              <label className="block text-[13px] font-semibold text-text-primary mb-1.5">Email address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-border rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all bg-gray-50 focus:bg-white placeholder:text-gray-400"
                placeholder="name@example.com"
              />
            </div>
            
            <div>
              <label className="block text-[13px] font-semibold text-text-primary mb-1.5">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-border rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all bg-gray-50 focus:bg-white placeholder:text-gray-400"
                placeholder="••••••••"
              />
            </div>
            
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary hover:bg-primary-hover text-white text-sm font-semibold py-2.5 rounded-lg transition-colors disabled:opacity-50 mt-2 shadow-sm"
            >
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>

        <p className="text-center text-[13px] text-text-secondary mt-6">
          Don't have an account?{' '}
          <Link to="/register" className="text-primary font-semibold hover:underline transition-colors">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
