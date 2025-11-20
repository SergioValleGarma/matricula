import React, { useState } from 'react';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import Matriculas from './components/Matriculas';
import './App.css';

function App() {
  const [currentView, setCurrentView] = useState('login');
  const [user, setUser] = useState(null);

  const handleLogin = (userData) => {
    setUser(userData);
    setCurrentView('dashboard');
  };

  const handleNavigate = (view) => {
    setCurrentView(view);
  };

  const handleLogout = async () => {
  await authAPI.logout();
  setUser(null);
  setCurrentView('login');
};

  return (
    <div className="App">
      {currentView === 'login' && <Login onLogin={handleLogin} />}
      {currentView === 'dashboard' && (
        <Dashboard user={user} onNavigate={handleNavigate} onLogout={handleLogout} />
      )}
      {currentView === 'matriculas' && (
        <Matriculas user={user} onNavigate={handleNavigate} />
      )}
    </div>
  );
}

export default App;