import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Database,
  Gavel,
  Home,
  LogIn,
  LogOut,
  Menu,
  Shield,
  Trophy,
  User,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAuction } from '../context/AuctionContext';
import { formatCurrency } from '../utils/formatters';
import TeamBadge from './TeamBadge';

const NAV_LINKS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/teams', label: 'Teams', icon: Shield },
  { to: '/auction', label: 'Auction', icon: Gavel },
  { to: '/players', label: 'Players', icon: Database },
  { to: '/squad', label: 'My Squad', icon: Users },
  { to: '/budget', label: 'Budget', icon: Wallet },
  { to: '/results', label: 'Results', icon: Trophy },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const { selectedTeam, state } = useAuction();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0B1220]/90 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#7957FF] to-[#5B35F5] flex items-center justify-center shadow-glow group-hover:scale-105 transition-transform">
            <Gavel className="w-5 h-5 text-white" />
          </div>
          <div className="leading-none">
            <span className="font-display font-extrabold text-lg tracking-tight text-white">
              IPL Auction <span className="text-[#F5B942]">Pro</span>
            </span>
            <p className="text-[10px] text-[#A0AEC0] hidden sm:block">
              Interactive Auction Simulator
            </p>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-[#7957FF]/20 text-white border border-[#7957FF]/40 shadow-sm'
                      : 'text-[#A0AEC0] hover:text-white hover:bg-white/5 border border-transparent'
                  }`
                }
              >
                <Icon className="w-3.5 h-3.5" />
                {item.label}
                {item.to === '/auction' && state.auctionStatus === 'active' && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Right section: Selected Team + Auth */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          {selectedTeam && (
            <Link
              to="/squad"
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-[#151F30] border border-white/10 hover:border-[#7957FF]/40 transition-colors"
              title="Active Franchise & Remaining Purse"
            >
              <TeamBadge team={selectedTeam} size="xs" />
              <div className="text-left leading-tight">
                <p className="text-[11px] font-bold text-white">{selectedTeam.short_name}</p>
                <p className="text-[10px] font-mono text-[#F5B942]">
                  {formatCurrency(selectedTeam.remaining_purse)}
                </p>
              </div>
            </Link>
          )}

          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <Link
                to="/profile"
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white transition-colors"
              >
                <User className="w-3.5 h-3.5 text-[#7957FF]" />
                <span>{user.username}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="p-2 rounded-xl bg-white/5 hover:bg-[#EF4444]/20 text-[#A0AEC0] hover:text-[#EF4444] border border-white/10 transition-colors"
                title="Logout"
                aria-label="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="btn-secondary py-1.5 px-3 text-xs">
                <LogIn className="w-3.5 h-3.5" /> Login
              </Link>
              <Link to="/register" className="btn-primary py-1.5 px-3.5 text-xs">
                Register
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          className="lg:hidden p-2 rounded-xl bg-white/5 border border-white/10 text-white"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-white/10 bg-[#0B1220] px-4 py-4 space-y-3">
          {selectedTeam && (
            <Link
              to="/squad"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between p-3 rounded-xl bg-[#151F30] border border-white/10"
            >
              <div className="flex items-center gap-2.5">
                <TeamBadge team={selectedTeam} size="sm" />
                <div>
                  <p className="text-xs font-bold text-white">{selectedTeam.team_name}</p>
                  <p className="text-[11px] text-[#A0AEC0]">Active Franchise</p>
                </div>
              </div>
              <span className="font-mono text-sm font-bold text-[#F5B942]">
                {formatCurrency(selectedTeam.remaining_purse)}
              </span>
            </Link>
          )}

          <div className="grid grid-cols-2 gap-2">
            {NAV_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold ${
                      isActive
                        ? 'bg-[#7957FF]/20 text-white border border-[#7957FF]/40'
                        : 'bg-[#151F30]/60 text-[#A0AEC0] border border-white/5'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </NavLink>
              );
            })}
          </div>

          <div className="pt-2 border-t border-white/10 flex items-center gap-2">
            {isAuthenticated ? (
              <>
                <Link
                  to="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="btn-secondary flex-1 text-xs"
                >
                  <User className="w-3.5 h-3.5" /> {user.username}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn-danger text-xs"
                >
                  <LogOut className="w-3.5 h-3.5" /> Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="btn-secondary flex-1 text-xs"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary flex-1 text-xs"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
