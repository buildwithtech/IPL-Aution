import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { AuctionProvider } from './context/AuctionContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ToastContainer from './components/ToastContainer';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import TeamSelectionPage from './pages/TeamSelectionPage';
import AuctionDashboardPage from './pages/AuctionDashboardPage';
import PlayerDatabasePage from './pages/PlayerDatabasePage';
import MySquadPage from './pages/MySquadPage';
import BudgetManagementPage from './pages/BudgetManagementPage';
import AuctionResultsPage from './pages/AuctionResultsPage';
import AnalyticsDashboardPage from './pages/AnalyticsDashboardPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <AuctionProvider>
            <ScrollToTop />
            <div className="min-h-screen flex flex-col bg-[#0B1220] text-white">
              <Navbar />
              <main className="flex-1">
                <Routes>
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/profile" element={<ProfilePage />} />
                  <Route path="/teams" element={<TeamSelectionPage />} />
                  <Route path="/auction" element={<AuctionDashboardPage />} />
                  <Route path="/players" element={<PlayerDatabasePage />} />
                  <Route path="/squad" element={<MySquadPage />} />
                  <Route path="/budget" element={<BudgetManagementPage />} />
                  <Route path="/results" element={<AuctionResultsPage />} />
                  <Route path="/analytics" element={<AnalyticsDashboardPage />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>
              <Footer />
              <ToastContainer />
            </div>
          </AuctionProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
