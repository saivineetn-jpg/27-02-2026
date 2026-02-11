import { useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';

// Pages - matching your lowercase/uppercase file names from the screenshot
import Home from './pages/landing';
import Login from './pages/Login';
import TournamentDashboard from './pages/TournamentDashboard';
import TournamentSetup from './pages/TournamentSetup';
import Analytics from './pages/Analytics';
import QuestionBank from './pages/QuestionBank';
import GameConfig from './pages/GameConfig';
import Games from './pages/games';
import Contact from './pages/Contact';
import Header from './pages/header';
import Footer from './pages/Footer';

// Components
import OrganisationSetupModal from './components/OrganisationSetupModal';

// Styles
import './App.css';

function App() {
  const navigate = useNavigate();
  const [registrationData, setRegistrationData] = useState(null);
  const [configuredRounds, setConfiguredRounds] = useState([]);
  const [hasAnyScheduledRound, setHasAnyScheduledRound] = useState(false);

  // Navigation Handlers
  const handleGetStarted = () => navigate('/login');
  const handleLogin = () => navigate('/login');
  const handleSignup = () => navigate('/login');
  const handleBackToHome = () => navigate('/'); // Renamed from handleBackToLanding for consistency

  // Logic Handlers
  const handleOrganisationUpdate = (updatedOrg) => {
    setRegistrationData(prev => ({
      ...(prev || {}),
      ...(updatedOrg || {})
    }));
  };

  const handleRoundConfigured = (roundId) => {
    setConfiguredRounds(prev => (prev.includes(roundId) ? prev : [...prev, roundId]));
  };

  const handleLoginSuccess = (user) => {
    setRegistrationData({
      admin: {
        name: user?.name || user?.email?.split('@')?.[0] || 'Admin',
        email: user?.email || ''
      },
      organisationName: '',
      organisationLogo: null,
      participants: []
    });
    navigate('/dashboard');
  };

  const isOrgSetupComplete = !!registrationData?.organisationName && (registrationData?.participants?.length || 0) > 0;
  const isTournamentSetupComplete = configuredRounds.includes(1) && configuredRounds.includes(2);

  return (
    <Routes>
      {/* Root Route: This is what shows when the server starts */}
      <Route
        path="/"
        element={
          <>
            <Header />
            <Home
              onGetStarted={handleGetStarted}
              onLogin={handleLogin}
              onSignup={handleSignup}
            />
            <Footer />
          </>
        }
      />

      <Route
        path="/contact"
        element={
          <>
            <Header />
            <Contact />
            <Footer />
          </>
        }
      />

      <Route
        path="/games"
        element={
          <>
            <Header />
            <Games />
            <Footer />
          </>
        }
      />

      <Route
        path="/login"
        element={
          <Login
            onLoginSuccess={handleLoginSuccess}
            onBackToHome={handleBackToHome}
            onGoToSignup={handleSignup}
          />
        }
      />



      {/* Protected/Dashboard Routes */}
      <Route
        path="/dashboard"
        element={
          <TournamentDashboard
            organisation={registrationData}
            configuredRounds={configuredRounds}
            hasAnyScheduledRound={hasAnyScheduledRound}
            isOrgSetupComplete={isOrgSetupComplete}
            isTournamentSetupComplete={isTournamentSetupComplete}
            onOrganisationUpdate={handleOrganisationUpdate}
            onBack={handleBackToHome}
          />
        }
      >
        {/* Redirect /dashboard to /dashboard/analytics */}
        <Route index element={<Navigate to="analytics" replace />} />

        <Route
          path="organisation"
          element={
            <OrganisationSetupModal
              embedded
              organisation={registrationData}
              onClose={() => { }}
              onSave={handleOrganisationUpdate}
            />
          }
        />

        <Route path="analytics" element={<Analytics organisation={registrationData} />} />
        <Route path="archive" element={<Analytics organisation={registrationData} />} />
        <Route path="tournament-setup" element={<TournamentSetup />} />
        <Route path="game-setup" element={<GameConfig />} />
        <Route path="resources/question-bank" element={<QuestionBank />} />
      </Route>

      {/* Fallback Redirects */}
      <Route path="/results" element={<Navigate to="/dashboard/analytics" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;