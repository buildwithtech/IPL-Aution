import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Calendar, LogOut, Save, Shield, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAuction } from '../context/AuctionContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency } from '../utils/formatters';
import TeamBadge from '../components/TeamBadge';

export default function ProfilePage() {
  const { user, isAuthenticated, updateProfile, logout } = useAuth();
  const { selectedTeam, teamsWithStats } = useAuction();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [username, setUsername] = useState(user?.username || '');
  const [email, setEmail] = useState(user?.email || '');

  if (!isAuthenticated) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="glass-card p-8">
          <User className="w-10 h-10 text-[#7957FF] mx-auto mb-3" />
          <h1 className="text-xl font-display font-bold text-white">Not Signed In</h1>
          <p className="mt-2 text-sm text-[#A0AEC0]">
            Sign in or create an account to view and manage your manager profile.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/login" className="btn-primary text-sm">
              Sign In
            </Link>
            <Link to="/register" className="btn-secondary text-sm">
              Register
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const activeStats = teamsWithStats.find((t) => t.id === selectedTeam?.id);

  const handleSave = (e) => {
    e.preventDefault();
    try {
      updateProfile({ username, email });
      toast.success('Profile updated successfully.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleLogout = () => {
    logout();
    toast.info('You have been logged out.');
    navigate('/');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-white">Manager Profile</h1>
          <p className="text-sm text-[#A0AEC0]">
            Manage your account credentials and active franchise assignment
          </p>
        </div>
        <button type="button" onClick={handleLogout} className="btn-danger text-sm self-start">
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-6 md:col-span-2">
          <h2 className="text-lg font-display font-bold text-white mb-4">Account Details</h2>
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#A0AEC0] mb-1.5">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="input-field text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#A0AEC0] mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field text-sm"
                required
              />
            </div>
            <div className="flex items-center gap-2 text-xs text-[#A0AEC0]">
              <Calendar className="w-4 h-4" />
              Joined {new Date(user.createdAt).toLocaleDateString()}
            </div>
            <button type="submit" className="btn-primary text-sm">
              <Save className="w-4 h-4" /> Save Changes
            </button>
          </form>
        </div>

        <div className="glass-card p-6 flex flex-col justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#A0AEC0] flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-[#F5B942]" /> Active Franchise
            </p>
            {selectedTeam && (
              <div className="mt-4 space-y-4">
                <div className="flex items-center gap-3">
                  <TeamBadge team={selectedTeam} size="md" />
                  <div>
                    <p className="font-display font-bold text-white">
                      {selectedTeam.team_name}
                    </p>
                    <p className="text-xs text-[#A0AEC0]">{selectedTeam.city}</p>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#0B1220]/80 border border-white/10 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#A0AEC0]">Remaining Purse</span>
                    <span className="font-mono font-bold text-[#10B981]">
                      {formatCurrency(selectedTeam.remaining_purse)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#A0AEC0]">Squad Size</span>
                    <span className="font-mono font-bold text-white">
                      {activeStats?.squadCount || 0} / {selectedTeam.max_squad_size}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
          <Link to="/teams" className="btn-secondary w-full text-xs mt-5">
            Change Franchise
          </Link>
        </div>
      </div>
    </div>
  );
}
