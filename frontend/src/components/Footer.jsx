import { Link } from 'react-router-dom';
import { Gavel } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#070C16] mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#7957FF] flex items-center justify-center">
                <Gavel className="w-4 h-4 text-white" />
              </div>
              <span className="font-display font-bold text-lg text-white">
                IPL Auction <span className="text-[#F5B942]">Pro</span>
              </span>
            </div>
            <p className="mt-3 text-xs text-[#A0AEC0] leading-relaxed max-w-sm">
              Build Your Dream Team. Bid Like a Champion. Interactive cricket auction
              simulator with real-time purse tracking, squad validation, and live Recharts
              analytics.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="space-y-2">
              <p className="font-semibold text-white uppercase tracking-wider text-[11px]">
                Platform
              </p>
              <Link to="/teams" className="block text-[#A0AEC0] hover:text-white">
                Franchise Selection
              </Link>
              <Link to="/auction" className="block text-[#A0AEC0] hover:text-white">
                Auction Room
              </Link>
              <Link to="/players" className="block text-[#A0AEC0] hover:text-white">
                Player Directory
              </Link>
              <Link to="/analytics" className="block text-[#A0AEC0] hover:text-white">
                Analytics Hub
              </Link>
            </div>
            <div className="space-y-2">
              <p className="font-semibold text-white uppercase tracking-wider text-[11px]">
                Management
              </p>
              <Link to="/squad" className="block text-[#A0AEC0] hover:text-white">
                My Squad
              </Link>
              <Link to="/budget" className="block text-[#A0AEC0] hover:text-white">
                Budget Overview
              </Link>
              <Link to="/results" className="block text-[#A0AEC0] hover:text-white">
                Auction Results
              </Link>
              <Link to="/profile" className="block text-[#A0AEC0] hover:text-white">
                User Profile
              </Link>
            </div>
          </div>

          <div className="glass-card p-4 text-xs text-[#A0AEC0] leading-relaxed">
            <p className="font-semibold text-[#F5B942] mb-1">Simulation Notice</p>
            Franchise budgets, player pools, and career statistics are configurable sample
            demo datasets for auction simulation and educational presentation purposes.
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#A0AEC0]">
          <p>© {new Date().getFullYear()} IPL Auction Pro. Interactive Sports Auction Simulator.</p>
          <p>React • Tailwind CSS • Recharts • LocalStorage Engine</p>
        </div>
      </div>
    </footer>
  );
}
