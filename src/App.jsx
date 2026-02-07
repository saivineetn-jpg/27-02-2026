import { useState } from 'react'
import { Navigate, Route, Routes, useNavigate, Outlet } from 'react-router-dom'
import Sidebar from './components/Sidebar/Sidebar'
import Header from './components/Header/Header'
import Home from './pages/Home'
import Login from './pages/Login'
import Registration from './pages/Registration'


import TournamentSetup from './pages/TournamentSetup'
import Analytics from './pages/Analytics'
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

  const handleViewResults = () => {
    navigate('/results')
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
          <div className="dashboard-container">
            <Sidebar
              isOrgSetupComplete={isOrgSetupComplete}
              isTournamentSetupComplete={isTournamentSetupComplete}
              onSignOut={handleBackToHome}
            />

            <main className="dashboard-main">
              <Header
                title="Tournament Dashboard"
                onNewTournament={() => navigate('/dashboard/organisation')}
                onSearch={(val) => console.log('Searching:', val)}
              />

              <div className="dashboard-content">
                <Outlet />
              </div>
            </main>
          </div>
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
          element={<Analytics organisation={registrationData} />}
        />

        <Route
          path="archive"
          element={<Analytics organisation={registrationData} />}
        />

        <Route path="resources" element={<OrganisationSetupModal embedded organisation={registrationData} onClose={() => { }} onSave={handleOrganisationUpdate} />} />

        <Route path="tournament-setup" element={<TournamentSetup />} />
      </Route>

      <Route path="/results" element={<Navigate to="/dashboard/analytics" replace />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App

