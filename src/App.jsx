import { useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';

// Pages
import Home from './pages/landing';
import QuizLogin from './pages/quiz/QuizLogin';
import QuizTournamentDashboard from './pages/quiz/QuizTournamentDashboard';
import QuizTournamentSetup from './pages/quiz/QuizTournamentSetup';
import QuizTournamentDraft from './pages/quiz/QuizTournamentDraft';
import QuizAnalytics from './pages/quiz/QuizAnalytics';
import QuizQuestionBank from './pages/quiz/QuizQuestionBank';
import GameConfig from './pages/quiz/GameConfig';
import Games from './pages/games';
import QuizPlay from './pages/quiz/QuizPlay';
import QuizPlayerAdmin from './pages/quiz/QuizPlayerAdmin';
import Contact from './pages/Contact';
import SiteHeader from './components/SiteHeader';
import SiteFooter from './components/SiteFooter';
import Categories from './pages/Categories';
import QuizIndividual from './pages/quiz/QuizIndividual';
import QuizTeam from './pages/quiz/QuizTeam';
import GamifiedLearning from './pages/GamifiedLearning';
import ProcessGames from './pages/ProcessGames';
import Engagement from './pages/Engagement';
import Communication from './pages/Communication';
import Rewards from './pages/Rewards';
import ComingSoon from './pages/ComingSoon';
import Explore from './pages/Explore';
import WordGames from './pages/WordGames';
import WordGridGame from './pages/word-games/word-grid/WordGridGame';
import WordGridResults from './pages/word-games/word-grid/WordGridResults';
import SortonymGame from './pages/word-games/sortonym/SortonymGame';
import SortonymResults from './pages/word-games/sortonym/SortonymResults';
import OddOneOutGame from './pages/word-games/odd-one-out/OddOneOutGame';
import OddOneOutResults from './pages/word-games/odd-one-out/OddOneOutResults';
import MagranaGame from './pages/word-games/magrana/MagranaGame';
import MagranaResults from './pages/word-games/magrana/MagranaResults';
import BullsAndBearsGame from './pages/word-games/bulls-and-bears/BullsAndBearsGame';
import BullsAndBearsResults from './pages/word-games/bulls-and-bears/BullsAndBearsResults';
import HangmanGame from './pages/word-games/hangman/HangmanGame';
import HangmanResults from './pages/word-games/hangman/HangmanResults';
import CrosswordGame from './pages/word-games/crossword/CrosswordGame';
import CrosswordResults from './pages/word-games/crossword/CrosswordResults';
import YellAndSpellGame from './pages/word-games/yell-and-spell/YellAndSpellGame';
import YellAndSpellResults from './pages/word-games/yell-and-spell/YellAndSpellResults';
import QuizOrganisationSetupModal from './components/quiz/QuizOrganisationSetupModal';
import ScrollToTop from './ScrollToTop'; // Ensure the file is moved into the 'src' folder
import About from './pages/About';
import QuizMainTileSetup from './pages/quiz/QuizMainTileSetup';

import './styles/App.css';

function DashboardRedirect() {
  const location = useLocation()

  const userRole = (() => {
    try {
      return localStorage.getItem('userRole') || ''
    } catch {
      return ''
    }
  })()

  const base = userRole === 'player' ? '/player' : '/admin'
  const path = location.pathname || ''
  const suffix = path.startsWith('/dashboard') ? path.slice('/dashboard'.length) : ''
  const next = `${base}${suffix || ''}`

  return <Navigate to={next || base} replace />
}

function WordGamesRedirect() {
  const location = useLocation()

  const path = location.pathname || ''
  if (path === '/wordgames' || path === '/wordgames/') {
    return <Navigate to="/word-games" replace />
  }

  const suffix = path.startsWith('/wordgames') ? path.slice('/wordgames'.length) : ''
  const next = `/word-games${suffix || ''}`
  return <Navigate to={next} replace />
}

function App() {
  const navigate = useNavigate();

  const [registrationData, setRegistrationData] = useState(null);
  const [configuredRounds] = useState([]);
  const hasAnyScheduledRound = configuredRounds.length > 0;

  const [userRole, setUserRole] = useState(() => {
    try {
      return localStorage.getItem('userRole') || '';
    } catch {
      return '';
    }
  });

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

    navigate(nextRole === 'player' ? '/player/play' : '/admin/analytics');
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
              <SiteHeader />
              <Home onGetStarted={handleGetStarted} onLogin={handleLogin} onSignup={handleSignup} />
              <SiteFooter />
            </>
          }
        />
        <Route
          path="/about"
          element={
            <>
              <SiteHeader />
              <About />
              <SiteFooter />
            </>
          }
        />
        <Route
          path="/contact"
          element={
            <>
              <SiteHeader />
              <Contact />
              <SiteFooter />
            </>
          }
        />
        <Route
          path="/games"
          element={
            <>
              <SiteHeader />
              <Games />
              <SiteFooter />
            </>
          }
        />
        <Route
          path="/categories"
          element={
            <>
              <SiteHeader />
              <Categories />
              <SiteFooter />
            </>
          }
        />
        <Route
          path="/explore"
          element={
            <>
              <SiteHeader />
              <Explore />
              <SiteFooter />
            </>
          }
        />

        {/* Word games */}
        <Route path="/wordgames" element={<WordGamesRedirect />} />
        <Route path="/wordgames/*" element={<WordGamesRedirect />} />

        <Route
          path="/word-games"
          element={
            <>
              <SiteHeader />
              <WordGames />
              <SiteFooter />
            </>
          }
        />

        <Route
          path="/word-games/word-grid"
          element={
            <>
              <SiteHeader />
              <WordGridGame />
              <SiteFooter />
            </>
          }
        />
        <Route
          path="/word-games/word-grid/results"
          element={
            <>
              <SiteHeader />
              <WordGridResults />
              <SiteFooter />
            </>
          }
        />

        <Route
          path="/word-games/sortonym"
          element={
            <>
              <SiteHeader />
              <SortonymGame />
              <SiteFooter />
            </>
          }
        />
        <Route
          path="/word-games/sortonym/results"
          element={
            <>
              <SiteHeader />
              <SortonymResults />
              <SiteFooter />
            </>
          }
        />

        <Route
          path="/word-games/odd-one-out"
          element={
            <>
              <SiteHeader />
              <OddOneOutGame />
              <SiteFooter />
            </>
          }
        />
        <Route
          path="/word-games/odd-one-out/results"
          element={
            <>
              <SiteHeader />
              <OddOneOutResults />
              <SiteFooter />
            </>
          }
        />

        <Route
          path="/word-games/magrana"
          element={
            <>
              <SiteHeader />
              <MagranaGame />
              <SiteFooter />
            </>
          }
        />
        <Route
          path="/word-games/magrana/results"
          element={
            <>
              <SiteHeader />
              <MagranaResults />
              <SiteFooter />
            </>
          }
        />

        <Route
          path="/word-games/bulls-and-bears"
          element={
            <>
              <SiteHeader />
              <BullsAndBearsGame />
              <SiteFooter />
            </>
          }
        />
        <Route
          path="/word-games/bulls-and-bears/results"
          element={
            <>
              <SiteHeader />
              <BullsAndBearsResults />
              <SiteFooter />
            </>
          }
        />

        <Route
          path="/word-games/hangman"
          element={
            <>
              <SiteHeader />
              <HangmanGame />
              <SiteFooter />
            </>
          }
        />
        <Route
          path="/word-games/hangman/results"
          element={
            <>
              <SiteHeader />
              <HangmanResults />
              <SiteFooter />
            </>
          }
        />

        <Route
          path="/word-games/crossword"
          element={
            <>
              <SiteHeader />
              <CrosswordGame />
              <SiteFooter />
            </>
          }
        />
        <Route
          path="/word-games/crossword/results"
          element={
            <>
              <SiteHeader />
              <CrosswordResults />
              <SiteFooter />
            </>
          }
        />

        <Route
          path="/word-games/yell-and-spell"
          element={
            <>
              <SiteHeader />
              <YellAndSpellGame />
              <SiteFooter />
            </>
          }
        />
        <Route
          path="/word-games/yell-and-spell/results"
          element={
            <>
              <SiteHeader />
              <YellAndSpellResults />
              <SiteFooter />
            </>
          }
        />

        <Route
          path="/word-games/coming-soon/:featureName"
          element={
            <>
              <SiteHeader />
              <ComingSoon />
              <SiteFooter />
            </>
          }
        />

        <Route
          path="/gamified-learning"
          element={
            <>
              <SiteHeader />
              <GamifiedLearning />
              <SiteFooter />
            </>
          }
        />
        <Route
          path="/process-games"
          element={
            <>
              <SiteHeader />
              <ProcessGames />
              <SiteFooter />
            </>
          }
        />
        <Route
          path="/engagement"
          element={
            <>
              <SiteHeader />
              <Engagement />
              <SiteFooter />
            </>
          }
        />
        <Route
          path="/communication"
          element={
            <>
              <SiteHeader />
              <Communication />
              <SiteFooter />
            </>
          }
        />
        <Route
          path="/rewards"
          element={
            <>
              <SiteHeader />
              <Rewards />
              <SiteFooter />
            </>
          }
        />

        <Route
          path="/login"
          element={
            <QuizLogin
              onLoginSuccess={handleLoginSuccess}
              onBackToHome={handleBackToHome}
              onGoToSignup={handleSignup}
            />
          }
        />

        {/* Backward compatible routes */}
        <Route path="/dashboard" element={<DashboardRedirect />} />
        <Route path="/dashboard/*" element={<DashboardRedirect />} />

        {/* Admin Routes */}
        <Route
          path="/admin"
          element={
            <QuizTournamentDashboard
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
          <Route index element={<Navigate to="analytics" replace />} />
          <Route
            path="organisation"
            element={
              <QuizOrganisationSetupModal
                embedded
                organisation={registrationData}
                onClose={() => {}}
                onSave={handleOrganisationUpdate}
              />
            }
          />
          <Route path="analytics" element={<QuizAnalytics organisation={registrationData} />} />
          <Route path="archive" element={<QuizAnalytics organisation={registrationData} />} />
          <Route path="tournament-setup" element={<QuizTournamentSetup />} />
          <Route path="tournament-draft" element={<QuizTournamentDraft />} />
          <Route path="individual" element={<QuizIndividual />} />
          <Route path="team" element={<QuizTeam />} />
          <Route path="game-setup" element={<GameConfig />} />
          <Route path="play-admin" element={<QuizPlayerAdmin />} />
          <Route path="resources/question-bank" element={<QuizQuestionBank />} />
          <Route path="settings" element={<QuizMainTileSetup />} />
          <Route path="settings-admin" element={<QuizMainTileSetup />} />
          <Route path="settings-player" element={<QuizMainTileSetup />} />
        </Route>

        {/* Player Routes */}
        <Route
          path="/player"
          element={
            <QuizTournamentDashboard
              organisation={registrationData}
              configuredRounds={configuredRounds}
              hasAnyScheduledRound={hasAnyScheduledRound}
              isOrgSetupComplete={isOrgSetupComplete}
              isTournamentSetupComplete={isTournamentSetupComplete}
              onOrganisationUpdate={handleOrganisationUpdate}
              onBack={handleBackToHome}
              userRole={userRole || 'player'}
            />
          }
        >
          <Route index element={<Navigate to="play" replace />} />
          <Route path="play" element={<QuizPlay />} />
        </Route>
      </Routes>

    </>
  );
}

export default App;