import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import './index.css';

// Lazy load components for better isolation and error catching
const Home = lazy(() => import('./pages/Home'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const ResumeBuilder = lazy(() => import('./pages/ResumeBuilder'));

// --- Error Boundary for Global Crashes ---
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    console.error("Neural Error Caught:", error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          padding: '60px',
          backgroundColor: '#050a14',
          color: '#f8fafc',
          minHeight: '100vh',
          fontFamily: 'Outfit, sans-serif',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center'
        }}>
          <div style={{ marginBottom: '30px', fontSize: '100px' }}>⚠️</div>
          <h1 style={{ fontSize: '3rem', fontWeight: '900', color: '#6366f1', marginBottom: '20px' }}>NEURAL CRASH DETECTED</h1>
          <div style={{
            maxWidth: '800px',
            backgroundColor: 'rgba(239, 68, 68, 0.05)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
            padding: '30px',
            borderRadius: '24px',
            textAlign: 'left',
            marginBottom: '40px'
          }}>
            <p style={{ fontWeight: 'bold', color: '#ef4444', marginBottom: '10px' }}>Diagnostic Trace:</p>
            <pre style={{
              fontSize: '12px',
              color: '#94a3b8',
              overflowX: 'auto',
              fontFamily: 'monospace'
            }}>
              {this.state.error?.stack || this.state.error?.toString()}
            </pre>
          </div>
          <button
            onClick={() => window.location.href = '/'}
            style={{
              padding: '16px 40px',
              backgroundColor: '#6366f1',
              color: 'white',
              border: 'none',
              borderRadius: '16px',
              cursor: 'pointer',
              fontWeight: '900',
              textTransform: 'uppercase',
              letterSpacing: '0.2em'
            }}
          >
            Reset Neural Instance
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

// --- Loading Component ---
const LoadingScreen = () => (
  <div style={{
    height: '100vh',
    width: '100vw',
    backgroundColor: '#02040a',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#6366f1'
  }}>
    <div style={{
      width: '40px',
      height: '40px',
      border: '3px solid rgba(99, 102, 241, 0.2)',
      borderTopColor: '#6366f1',
      borderRadius: '50%',
      animation: 'spin 1s linear infinite',
      marginBottom: '20px'
    }}></div>
    <div style={{ fontSize: '12px', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.4em' }}>
      Synthesizing Matrix
    </div>
    <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
    `}</style>
  </div>
);

const PrivateRoute = ({ children }) => {
  const { token, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  return token ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <Router>
            <Suspense fallback={<LoadingScreen />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
                <Route path="/resume-builder" element={<PrivateRoute><ResumeBuilder /></PrivateRoute>} />
                <Route path="/resume-builder/:id" element={<PrivateRoute><ResumeBuilder /></PrivateRoute>} />
                <Route path="*" element={<Navigate to="/" />} />
              </Routes>
            </Suspense>
          </Router>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
