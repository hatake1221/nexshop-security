/* Estilos adicionais para o App */

import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import axios from 'axios';
import jwtDecode from 'jwt-decode';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import SecurityEvents from './pages/SecurityEvents';
import EventDetails from './pages/EventDetails';
import Users from './pages/Users';
import Settings from './pages/Settings';
import Alerts from './pages/Alerts';
import TestAPI from './pages/TestAPI';

import { setAuthToken } from './utils/api';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      const decodedToken = jwtDecode(token);
      const currentTime = Date.now() / 1000;
      if (decodedToken.exp < currentTime) {
        localStorage.removeItem('token');
        setAuthToken(null);
        setIsAuthenticated(false);
        setUser(null);
      } else {
        setAuthToken(token);
        setIsAuthenticated(true);
        axios.get('http://localhost:5000/api/users/me')
          .then(res => setUser(res.data.data))
          .catch(err => console.error('Erro ao buscar dados do usuário:', err));
      }
    }
    setLoading(false);
  }, []);

  const handleLogin = (token, userData) => {
    localStorage.setItem('token', token);
    setAuthToken(token);
    setIsAuthenticated(true);
    setUser(userData);
    navigate('/dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setAuthToken(null);
    setIsAuthenticated(false);
    setUser(null);
    navigate('/login');
  };

  const PrivateRoute = ({ children }) => {
    if (loading) return <div className="loading">Carregando...</div>;
    return isAuthenticated ? children : <Navigate to="/login" />;
  };

  return (
    <div className="app">
      {isAuthenticated && <Navbar user={user} onLogout={handleLogout} />}
      <div className="container-fluid">
        <div className="row">
          {isAuthenticated && (
            <div className="col-md-2 d-none d-md-block sidebar-container">
              <Sidebar />
            </div>
          )}
          <main className={isAuthenticated ? "col-md-10 ms-sm-auto main-content" : "col-12 main-content"}>
            <Routes>
              <Route path="/login" element={
                isAuthenticated ? <Navigate to="/dashboard" /> : <Login onLogin={handleLogin} />
              } />
              <Route path="/dashboard" element={
                <PrivateRoute>
                  <Dashboard />
                </PrivateRoute>
              } />
              <Route path="/events" element={
                <SecurityEvents />
              } />
              <Route path="/events/:id" element={
                <EventDetails />
              } />
              <Route path="/test-api" element={
                <TestAPI />
              } />
              <Route path="/users" element={
                <PrivateRoute>
                  <Users />
                </PrivateRoute>
              } />
              <Route path="/alerts" element={
                <PrivateRoute>
                  <Alerts />
                </PrivateRoute>
              } />
              <Route path="/settings" element={
                <PrivateRoute>
                  <Settings />
                </PrivateRoute>
              } />
              <Route path="/" element={<Navigate to="/dashboard" />} />
            </Routes>
          </main>
        </div>
      </div>
    </div>
  );
}
