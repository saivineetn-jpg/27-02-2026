import { useState } from 'react'
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import Home from './pages/Home'
import Login from './pages/Login'
import Registration from './pages/Registration'
import TournamentDashboard from './pages/TournamentDashboard'

import TournamentSetup from './pages/tournament-setup'
import ScheduleRounds from './pages/ScheduleRounds'
import PlayGame from './pages/PlayGame'
import ResultsLeaderboard from './pages/ResultsLeaderboard'
import RoundOverview from './pages/RoundOverview'
import RoundSetup from './pages/RoundSetup'
import OrganisationSetupModal from './components/OrganisationSetupModal'
import './App.css'

function App() {
  const navigate = useNavigate()
  const [registrationData, setRegistrationData] = useState(null)
  const [currentRoundId, setCurrentRoundId] = useState(1)
  const [configuredRounds, setConfiguredRounds] = useState([])
  const [hasAnyScheduledRound, setHasAnyScheduledRound] = useState(false)

  const handleGetStarted = () => {
    navigate('/registration')
  }

  const handleLogin = () => {
    navigate('/login')
  }

  const handleSignup = () => {
    navigate('/registration')
  }

  const handleBackToDashboard = () => {
    navigate('/dashboard')
  }

  const handleOrganisationUpdate = (updatedOrg) => {
    setRegistrationData(prev => ({
      ...(prev || {}),
      ...(updatedOrg || {})
    }))
  }

  const handleRoundConfigured = (roundId) => {
    setConfiguredRounds(prev => (prev.includes(roundId) ? prev : [...prev, roundId]))
  }

  const handleAnyRoundScheduled = () => {
    setHasAnyScheduledRound(true)
  }

  const isOrgSetupComplete = !!registrationData?.organisationName && (registrationData?.participants?.length || 0) > 0
  const isTournamentSetupComplete = configuredRounds.includes(1) && configuredRounds.includes(2)

  const handleBackToHome = () => {
    navigate('/')
  }

  const handleRegistrationComplete = (data) => {
    setRegistrationData(data)
    setConfiguredRounds([])
    setHasAnyScheduledRound(false)
    navigate('/dashboard')
  }

  const handleLoginSuccess = (user) => {
    setConfiguredRounds([])
    setHasAnyScheduledRound(false)
    setRegistrationData({
      admin: {
        name: user?.name || user?.email?.split('@')?.[0] || 'Admin',
        email: user?.email || ''
      },
      organisationName: '',
      organisationLogo: null,
      logoPreview: null,
      participants: []
    })
    navigate('/dashboard')
  }

  const handleViewTournamentSetup = () => {
    setCurrentRoundId(1)
    navigate('/round-overview')
  }

  const handleScheduleRounds = () => {
    navigate('/schedule-rounds')
  }

  const handlePlayGame = () => {
    navigate('/play')
  }

  const handleViewResults = () => {
    navigate('/results')
  }

  const handleOpenRound = (roundId) => {
    setCurrentRoundId(roundId)
    navigate('/round-setup')
  }

  const handleBackToRoundOverview = () => {
    navigate('/round-overview')
  }

  return (
    <Routes>
      <Route
        path="/"
        element={<Home onGetStarted={handleGetStarted} onLogin={handleLogin} onSignup={handleSignup} />}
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

      <Route
        path="/registration"
        element={<Registration onBack={handleBackToHome} onRegistrationComplete={handleRegistrationComplete} />}
      />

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

        <Route
          path="analytics"
          element={<ResultsLeaderboard organisation={registrationData} />}
        />

        <Route
          path="archive"
          element={<ResultsLeaderboard organisation={registrationData} />}
        />

        <Route path="resources" element={<OrganisationSetupModal embedded organisation={registrationData} onClose={() => { }} onSave={handleOrganisationUpdate} />} />

        <Route
          path="round-overview"
          element={<RoundOverview organisation={registrationData} onOpenRound={handleOpenRound} />}
        />

        <Route
          path="round-setup"
          element={
            <RoundSetup
              roundId={currentRoundId}
              organisation={registrationData}
              onCompleteRound={handleRoundConfigured}
            />
          }
        />
        <Route
          path="round-setup"
          element={
            <RoundSetup
              roundId={currentRoundId}
              organisation={registrationData}
              onCompleteRound={handleRoundConfigured}
            />
          }
        />
        <Route path="tournament-setup" element={<TournamentSetup />} />
      </Route>

      <Route path="/tournament-setup" element={<TournamentSetup initialStep={2} onBack={handleBackToDashboard} />} />

      <Route path="/round-overview" element={<Navigate to="/dashboard/round-overview" replace />} />
      <Route path="/round-setup" element={<Navigate to="/dashboard/round-setup" replace />} />
      <Route path="/schedule-rounds" element={<Navigate to="/dashboard/schedule" replace />} />
      <Route path="/play" element={<Navigate to="/dashboard/play" replace />} />
      <Route path="/results" element={<Navigate to="/dashboard/analytics" replace />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App

