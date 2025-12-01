import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import DayView from './components/DayView';
import StarBackground from './components/StarBackground';
import Sun from './components/Sun';
import MainPage from './components/MainPage';
import Onboarding from './components/Onboarding';
import AdminPanel from './components/AdminPanel';
import { useUnlockLogic } from './hooks/useUnlockLogic';
import { useDynamicBackground } from './hooks/useDynamicBackground';
import { UserProvider, useUser } from './context/UserContext';
import { DateProvider } from './context/DateContext';
import './styles/App.css';

// Protected Route wrapper
const ProtectedRoute = ({ children }: { children: React.ReactElement }) => {
  const { currentUser } = useUser();
  const location = useLocation();

  if (!currentUser) {
    return <Navigate to="/onboarding" state={{ from: location }} replace />;
  }

  return children;
};

function AppContent() {
  const unlockedDays = useUnlockLogic();
  const backgroundGradient = useDynamicBackground(unlockedDays);

  return (
    <div className="app-container" style={{ background: backgroundGradient }}>
      <StarBackground />
      {unlockedDays >= 24 && <Sun />}
      <Routes>
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/login" element={<Navigate to="/onboarding" replace />} />
        <Route path="/" element={
          <ProtectedRoute>
            <MainPage />
          </ProtectedRoute>
        } />
        <Route path="/day/:id" element={
          <ProtectedRoute>
            <DayView />
          </ProtectedRoute>
        } />
        <Route path="/admin" element={<AdminPanel />} />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <DateProvider>
      <UserProvider>
        <AppContent />
      </UserProvider>
    </DateProvider>
  );
}

export default App;
