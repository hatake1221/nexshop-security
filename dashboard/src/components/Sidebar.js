import React from 'react';
import { Nav } from 'react-bootstrap';
import { Link, useLocation } from 'react-router-dom';

const Sidebar = () => {
  const location = useLocation();
  
  return (
    <div className="sidebar">
      <Nav className="flex-column">
        <Nav.Link 
          as={Link} 
          to="/dashboard" 
          className={location.pathname === '/dashboard' ? 'active' : ''}
        >
          <i className="bi bi-speedometer2 me-2"></i>
          Dashboard
        </Nav.Link>
        
        <Nav.Link 
          as={Link} 
          to="/events" 
          className={location.pathname.startsWith('/events') ? 'active' : ''}
        >
          <i className="bi bi-shield-check me-2"></i>
          Eventos de Segurança
        </Nav.Link>
        
        <Nav.Link 
          as={Link} 
          to="/alerts" 
          className={location.pathname === '/alerts' ? 'active' : ''}
        >
          <i className="bi bi-exclamation-triangle me-2"></i>
          Alertas
        </Nav.Link>
        
        <Nav.Link 
          as={Link} 
          to="/users" 
          className={location.pathname === '/users' ? 'active' : ''}
        >
          <i className="bi bi-people me-2"></i>
          Usuários
        </Nav.Link>
        
        <Nav.Link 
          as={Link} 
          to="/settings" 
          className={location.pathname === '/settings' ? 'active' : ''}
        >
          <i className="bi bi-gear me-2"></i>
          Configurações
        </Nav.Link>
      </Nav>
    </div>
  );
};

export default Sidebar;
