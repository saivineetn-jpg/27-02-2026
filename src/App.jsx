import { useEffect, useMemo, useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';

// Pages
import Home from './pages/landing';
import Login from './pages/Login';
import TournamentDashboard from './pages/TournamentDashboard';
import TournamentSetup from './pages/TournamentSetup';
import TournamentDraft from './pages/tournamendraft';
import Analytics from './pages/Analytics';
import QuestionBank from './pages/QuestionBank';
import GameConfig from './pages/GameConfig';
import Games from './pages/games';
import Play from './pages/play';
import PlayerAdmin from './pages/playeradmin';
import Contact from './pages/Contact';
import Header from './pages/header';
import Footer from './pages/Footer';
import Categories from './pages/Categories';
import Individual from './pages/individual';
import Team from './pages/team';
import GamifiedLearning from './pages/GamifiedLearning';
import ProcessGames from './pages/ProcessGames';
import Engagement from './pages/Engagement';
import Communication from './pages/Communication';
import Rewards from './pages/Rewards';
import ComingSoon from './pages/ComingSoon';
import Explore from './pages/Explore';
import WordGames from './pages/WordGames';
import OrganisationSetupModal from './components/OrganisationSetupModal';
import ScrollToTop from './ScrollToTop'; // Ensure the file is moved into the 'src' folder
import About from './pages/About';
import MainTileSetup from './pages/MainTileSetup';


import './App.css';


//oddoneout 
import AppLayout from './pages/odd-one-out/components/AppLayout'
import ProtectedRoute from './pages/odd-one-out/components/ProtectedRoute'
import { AuthProvider } from './pages/odd-one-out/context/AuthContext'
import OddOneOutGamePage from './pages/odd-one-out/pages/GamePage'
import OddOneOutHomePage from './pages/odd-one-out/pages/HomePage'
import LeaderboardPage from './pages/odd-one-out/pages/LeaderboardPage'
import ScorecardPage from './pages/odd-one-out/pages/ScorecardPage'

//sortonym
import SortonymHome from './pages/sortonym/pages/SortonymHome.jsx'
import SortonymGamePage from './pages/sortonym/pages/SortonymGamePage.jsx'
import SortonymResultPage from './pages/sortonym/pages/SortonymResultPage.jsx'
import { DarkModeProvider } from './pages/sortonym/context/DarkModeContext.jsx'
import { AuthProvider as SortonymAuthProvider } from './pages/sortonym/auth/AuthContext.jsx'

//wordgrid
import WordGridHome from "./pages/wordgrid/pages/word_grid_home/word_grid_home.jsx";
import Game from "./pages/wordgrid/pages/word_grid_game/word_grid_game.jsx";
import Score from "./pages/wordgrid/pages/word_grid_score/word_grid_score.jsx";
import ShareResult from "./pages/wordgrid/pages/word_grid_share_result/word_grid_share_result.jsx";
import { createSession, retrySession } from "./pages/wordgrid/api/api";

//bulls and bears
import BullAndBearsHomePage from './pages/bullsbears/components/BullAndBearsHomePage.jsx';
import BullAndBearsGamePage from './pages/bullsbears/components/BullAndBearsGamePage.jsx';
import BullAndBearsResultPage from './pages/bullsbears/components/BullAndBearsResultPage.jsx';

//magrana
import MagranaHomePage from './pages/magrana/pages/HomePage';
import MagranaGamePage from './pages/magrana/pages/GamePage';
import MagranaResultPage from './pages/magrana/pages/ResultPage';
import { ThemeProvider } from './pages/magrana/context/ThemeContext';


//hangman


function App() {
  const navigate = useNavigate();

  const [registrationData, setRegistrationData] = useState(null);
  const [configuredRounds, setConfiguredRounds] = useState([]);
  const [hasAnyScheduledRound, setHasAnyScheduledRound] = useState(false);

  // WordGrid state
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [identity] = useState({ rider_id: "offline", which_app: "wordgrid" });
  const [wordGridPendingNav, setWordGridPendingNav] = useState(false);

  const [bullAndBearsResult, setBullAndBearsResult] = useState(null);

  const handleFinish = (nextResult) => {
    setBullAndBearsResult(nextResult);
    navigate('/wordgames/bull_and_bears_result');
  };

  useEffect(() => {
    if (!wordGridPendingNav) return;
    if (!activeSessionId) return;
    setWordGridPendingNav(false);
    navigate('/wordgames/word_grid_game');
  }, [activeSessionId, navigate, wordGridPendingNav]);

  const startSession = async () => {
    try {
      const session = await createSession({ 
        rider_id: identity.rider_id, 
        which_app: identity.which_app 
      });
      const nextSessionId = session?.session_id ?? session?.id ?? null;
      setActiveSessionId(nextSessionId);
      setWordGridPendingNav(true);
    } catch (error) {
      console.error('Failed to start session:', error);
    }
  };

  const restartSession = async () => {
    try {
      if (!activeSessionId) {
        await startSession();
        return;
      }

      const session = await retrySession(activeSessionId);
      const nextSessionId = session?.session_id ?? session?.id ?? null;
      setActiveSessionId(nextSessionId);
      setWordGridPendingNav(true);
    } catch (error) {
      console.error('Failed to restart session:', error);
    }
  };

  const [userRole, setUserRole] = useState(() => {
    try {
      return localStorage.getItem('userRole') || '';
    } catch {
      return '';
    }
  });

  const dashboardIndexRedirect = useMemo(() => {
    return userRole === 'player' ? 'play' : 'analytics';
  }, [userRole]);

   // Navigation handlers
  const handleGetStarted = () => navigate('/login');
  const handleLogin = () => navigate('/login');
  const handleSignup = () => navigate('/login');
  const handleBackToHome = () => navigate('/');

  // Logic handlers
  const handleOrganisationUpdate = (updatedOrg) => {
    setRegistrationData(prev => ({
      ...(prev || {}),
      ...(updatedOrg || {})
    }));
  };

  const handleRoundConfigured = (roundId) => {
    setConfiguredRounds(prev =>
      prev.includes(roundId) ? prev : [...prev, roundId]
    );
  };

  const handleLoginSuccess = (user) => {
    const nextRole = user?.role || '';
    const apiUser = user?.user || user || {};
    setUserRole(nextRole);

    setRegistrationData({
      admin: {
        name: apiUser?.name || apiUser?.email?.split('@')?.[0] || 'Admin',
        email: apiUser?.email || ''
      },
      organisationName: '',
      organisationLogo: null,
      participants: []
    });

    navigate(nextRole === 'player' ? '/dashboard/play' : '/dashboard');
  };



  const isOrgSetupComplete =
    !!registrationData?.organisationName &&
    (registrationData?.participants?.length || 0) > 0;

  const isTournamentSetupComplete =
    configuredRounds.includes(1) && configuredRounds.includes(2);

  return (
    <>
      {/* Scroll to top on every route change */}
      <ScrollToTop />

      <Routes>
        {/* Public Routes */}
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
  path="/about"
  element={
    <>
      <Header />
      <About />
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
          path="/categories"
          element={
            <>
              <Header />
              <Categories />
              <Footer />
            </>
          }
        />

        <Route
          path="/explore"
          element={
            <>
              <Header />
              <Explore />
              <Footer />
            </>
          }
        />
        <Route
          path="/wordgames"
          element={
            <>
              <Header />
              <WordGames />
              <Footer />
            </>
          }
        />
        <Route
          path="/gamified-learning"
          element={
            <>
              <Header />
              <GamifiedLearning />
              <Footer />
            </>
          }
        />

        <Route
          path="/process-games"
          element={
            <>
              <Header />
              <ProcessGames />
              <Footer />
            </>
          }
        />

        <Route
          path="/engagement"
          element={
            <>
              <Header />
              <Engagement />
              <Footer />
            </>
          }
        />

        <Route
          path="/communication"
          element={
            <>
              <Header />
              <Communication />
              <Footer />
            </>
          }
        />

        <Route
          path="/rewards"
          element={
            <>
              <Header />
              <Rewards />
              <Footer />
            </>
          }
        />

        <Route
          path="/wordgames/coming-soon/:featureName"
          element={
            <>
              <Header />
              <ComingSoon />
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

        {/* Dashboard Routes */}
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
              userRole={userRole}
            />
          }
        >
          <Route index element={<Navigate to={dashboardIndexRedirect} replace />} />

          <Route
            path="organisation"
            element={
              <OrganisationSetupModal
                embedded
                organisation={registrationData}
                onClose={() => {}}
                onSave={handleOrganisationUpdate}
              />
            }
          />

          <Route path="analytics" element={<Analytics organisation={registrationData} />} />
          <Route path="archive" element={<Analytics organisation={registrationData} />} />
          <Route path="tournament-setup" element={<TournamentSetup />} />
          <Route path="tournamentdraft" element={<TournamentDraft />} />
          <Route path="individual" element={<Individual />} />
          <Route path="team" element={<Team />} />
          <Route path="game-setup" element={<GameConfig />} />
          <Route path="play" element={<Play />} />
          <Route path="play-admin" element={<PlayerAdmin />} />
          <Route path="resources/question-bank" element={<QuestionBank />} />
          <Route path="app-settings" element={<MainTileSetup />} />
          <Route path="app-settings-admin" element={<MainTileSetup />} />
          <Route path="app-settings-player" element={<MainTileSetup />} />
          <Route path="main-tile-setup" element={<MainTileSetup />} />
  
        </Route>

        {/* Odd One Out Game Routes */}
        <Route
          path="/wordgames/odd-one-out"
          element={
            <AuthProvider>
              <AppLayout />
            </AuthProvider>
          }
        >
          <Route
            index
            element={
              <ProtectedRoute>
                <OddOneOutHomePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="game"
            element={
              <ProtectedRoute>
                <OddOneOutGamePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="scorecard"
            element={
              <ProtectedRoute>
                <ScorecardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="leaderboard"
            element={
              <ProtectedRoute>
                <LeaderboardPage />
              </ProtectedRoute>
            }
          />
        </Route>

        {/* Sortonym Game Routes */}
        <Route
          path="/wordgames/Sortonymhome"
          element={
            <>
              <Header />
              <SortonymAuthProvider>
                <DarkModeProvider>
                  <SortonymHome />
                </DarkModeProvider>
              </SortonymAuthProvider>
              <Footer />
            </>
          }
        />
        <Route
          path="/wordgames/Sortonymgame"
          element={
            <>
              <Header />
              <SortonymAuthProvider>
                <DarkModeProvider>
                  <SortonymGamePage />
                </DarkModeProvider>
              </SortonymAuthProvider>
              <Footer />
            </>
          }
        />
        <Route
          path="/wordgames/Sortonymresult"
          element={
            <>
              <Header />
              <SortonymAuthProvider>
                <DarkModeProvider>
                  <SortonymResultPage />
                </DarkModeProvider>
              </SortonymAuthProvider>
              <Footer />
            </>
          }
        />

        <Route
          path="/wordgames/wordgrid"
          element={
            <>
              <Header />
              <WordGridHome identity={identity} onStart={startSession} />
              <Footer />
            </>
          }
        />
        <Route
          path="/wordgames/word_grid_game"
          element={
            <>
              <Header />
              <Game
                sessionId={activeSessionId}
                onExit={() => navigate("/wordgames/wordgrid")}
                onFinish={() => navigate("/wordgames/word_grid_score")}
                onRestart={restartSession}
              />
              <Footer />
            </>
          }
        />
        <Route
          path="/wordgames/word_grid_score"
          element={
            <>
              <Header />
              <Score
                identity={identity}
                sessionId={activeSessionId}
                onBackHome={() => navigate("/wordgames/wordgrid")}
                onRetry={restartSession}
                onShare={() => navigate("/wordgames/word_grid_share_result")}
              />
              <Footer />
            </>
          }
        />
        <Route
          path="/wordgames/word_grid_share_result"
          element={
            <>
              <Header />
              <ShareResult
                sessionId={activeSessionId}
                onBack={() => navigate("/wordgames/word_grid_score")}
              />
              <Footer />
            </>
          }
        />

        <Route path="/bull_and_bears" element={<Navigate to="/wordgames/bull_and_bears_home" replace />} />
        <Route
          path="/wordgames/bull_and_bears_home"
          element={
            <>
              <Header />
              <BullAndBearsHomePage onPlay={() => navigate('/wordgames/bull_and_bears_game')} />
              <Footer />
            </>
          }
        />
        <Route
          path="/wordgames/bull_and_bears_game"
          element={
            <>
              <Header />
              <BullAndBearsGamePage onBack={() => navigate('/wordgames/bull_and_bears_home')} onFinish={handleFinish} />
              <Footer />
            </>
          }
        />
        <Route
          path="/wordgames/bull_and_bears_result"
          element={
            <>
              <Header />
              <BullAndBearsResultPage
                result={bullAndBearsResult}
                onRestart={() => navigate('/wordgames/bull_and_bears_game')}
                onHome={() => navigate('/wordgames/bull_and_bears_home')}
              />
              <Footer />
            </>
          }
        />

        {/* Magrana Game Routes */}
        <Route
          path="/wordgames/magrana"
          element={
            <>
              <Header />
              <ThemeProvider>
                <MagranaHomePage />
              </ThemeProvider>
              <Footer />
            </>
          }
        />
        <Route
          path="/wordgames/magrana/game"
          element={
            <>
              <Header />
              <ThemeProvider>
                <MagranaGamePage />
              </ThemeProvider>
              <Footer />
            </>
          }
        />
        <Route
          path="/wordgames/magrana/result"
          element={
            <>
              <Header />
              <ThemeProvider>
                <MagranaResultPage />
              </ThemeProvider>
              <Footer />
            </>
          }
        />

         
      </Routes>
    </>
  );
}

export default App;