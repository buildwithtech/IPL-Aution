import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Gavel, Lock, LogIn, Mail, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function LoginPage() {
  const { login, loginDemo } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login({ identifier, password });
      toast.success(`Welcome back, ${user.username}!`);
      navigate('/teams');
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setSubmitting(true);
    try {
      const user = await loginDemo();
      toast.success(`Signed in as ${user.username}`);
      navigate('/teams');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="glass-card p-8 border-white/15">
        <div className="text-center mb-7">
          <div className="w-12 h-12 rounded-2xl bg-[#7957FF]/20 border border-[#7957FF]/40 flex items-center justify-center text-[#7957FF] mx-auto mb-3">
            <Gavel className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-display font-bold text-white">Welcome Back</h1>
          <p className="mt-1 text-sm text-[#A0AEC0]">
            Sign in to manage your franchise & live auction bids
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-[#EF4444]/15 border border-[#EF4444]/35 text-xs text-[#FCA5A5]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#A0AEC0] mb-1.5">
              Username or Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#A0AEC0] absolute left-3.5 top-3" />
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="AuctionMaster or email@domain.com"
                className="input-field pl-10 text-sm"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#A0AEC0] mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#A0AEC0] absolute left-3.5 top-3" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="input-field pl-10 text-sm"
                required
              />
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full text-sm">
            <LogIn className="w-4 h-4" />
            {submitting ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-4 pt-4 border-t border-white/10">
          <button
            type="button"
            onClick={handleDemoLogin}
            disabled={submitting}
            className="btn-gold w-full text-sm"
          >
            <Sparkles className="w-4 h-4" />
            One-Click Demo Sign In (AuctionMaster)
          </button>
          <p className="mt-2 text-[11px] text-center text-[#A0AEC0]">
            Uses local browser storage with SHA-256 salted password hashing.
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-[#A0AEC0]">
          New to IPL Auction Pro?{' '}
          <Link to="/register" className="text-[#7957FF] hover:text-[#9D84FF] font-semibold">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
