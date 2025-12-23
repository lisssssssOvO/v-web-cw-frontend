import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Header from './components/Header/Header.jsx';
import Footer from './components/Footer/Footer.jsx';
import Login from './components/Login/Login.jsx';
import Registration from './components/Registration/Registration.jsx';
import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute.jsx';
import Subscription from './pages/Subscription/Subscription.jsx';
import Main from './pages/Main/Main.jsx';
import Schedule from './pages/Schedule/Schedule.jsx';
import Addresses from './pages/Addresses/Addresses.jsx';
import PersonalAccount from './pages/PersonalAccount/PersonalAccount.jsx';
import PaymentPage from './pages/Payment/Payment.jsx';
import PaymentSuccess from './pages/Payment/PaymentSuccess';
import './App.css';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');
      
      if (token && storedUser) {
        try {
          const user = JSON.parse(storedUser);
          setIsAuthenticated(true);
          setUserRole(user.role);
          console.log('Пользователь авторизован:', user);
        } catch (error) {
          console.error('Ошибка при чтении данных пользователя:', error);
          handleLogout();
        }
      } else {
        console.log('Пользователь не авторизован');
        setIsAuthenticated(false);
        setUserRole(null);
      }
      setLoading(false);
    };
    
    checkAuth();
    
    window.addEventListener('storage', checkAuth);
    return () => window.removeEventListener('storage', checkAuth);
  }, []);

  const handleLogin = (userData, token) => {
    console.log('Вход пользователя:', userData);
    setIsAuthenticated(true);
    setUserRole(userData.role);
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    console.log('Выход пользователя');
    setIsAuthenticated(false);
    setUserRole(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  if (loading) {
    return <div>Загрузка...</div>;
  }

  return (
    <Router>
      <div className="app">
        <Header 
          isAuthenticated={isAuthenticated} 
          userRole={userRole} 
          onLogout={handleLogout}
        />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Main />} />
            <Route path="/login" element={<Login onLogin={handleLogin} />} />
            <Route path="/registration" element={<Registration onRegister={handleLogin} />} />
            <Route path="/subscription" element={<Subscription isAuthenticated={isAuthenticated} />} />
            <Route path="/schedule" element={<Schedule isAuthenticated={isAuthenticated} />} />
            <Route path="/addresses" element={<Addresses />} />
            <Route 
              path="/personal-account" 
              element={
                <ProtectedRoute isAuthenticated={isAuthenticated}>
                  <PersonalAccount userRole={userRole} />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/payment/:subscriptionId" 
              element={
                <ProtectedRoute isAuthenticated={isAuthenticated}>
                  <PaymentPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/payment-success" 
              element={
                <ProtectedRoute isAuthenticated={isAuthenticated}>
                  <PaymentSuccess />
                </ProtectedRoute>
              } 
            />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;