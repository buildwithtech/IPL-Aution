import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail, User, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await register({ username, email, password });
      toast.success(`Account created! Welcome, ${user.username}.`);
      navigate('/teams');
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="glass-card p-8 border-white/15">
        <div className="text-center mb-7">
          <div className="w-12 h-12 rounded-2xl bg-[#7957FF]/20 border border-[#7957FF]/40 flex items-center justify-center text-[#7957FF] mx-auto mb-3">
            <UserPlus className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-display font-bold text-white">Create Manager Account</h1>
          <p className="mt-1 text-sm text-[#A0AEC0]">
            Register to save your franchise, bids, and squad strategy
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
              Manager Username
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#A0AEC0] absolute left-3.5 top-3" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g., CaptainNikhil"
                className="input-field pl-10 text-sm"
                minLength={3}
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#A0AEC0] mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#A0AEC0] absolute left-3.5 top-3" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-field pl-10 text-sm"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#A0AEC0] mb-1.5">
              Password (min 6 characters)
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#A0AEC0] absolute left-3.5 top-3" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a secure password"
                className="input-field pl-10 text-sm"
                minLength={6}
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#A0AEC0] mb-1.5">
              Confirm Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#A0AEC0] absolute left-3.5 top-3" />
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat your password"
                className="input-field pl-10 text-sm"
                required
              />
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full text-sm">
            <UserPlus className="w-4 h-4" />
            {submitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[#A0AEC0]">
          Already registered?{' '}
          <Link to="/login" className="text-[#7957FF] hover:text-[#9D84FF] font-semibold">
            Sign in instead
          </Link>
        </p>
      </div>
    </div>
  );
}
