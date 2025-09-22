import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Alert, Button } from 'react-bootstrap';
import { securityAPI, dashboardAPI } from '../utils/api';

const Alerts = () => {
  const [alerts, setAlerts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await dashboardAPI.getAlerts();
      
      if (response.success) {
        setAlerts(response.data);
      } else {
        setError(response.message || 'Erro ao buscar alertas');
      }
    } catch (error) {
      setError(error.message || 'Erro ao buscar alertas');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Container className="mt-4">
        <div className="text-center">
          <h3>Carregando alertas...</h3>
        </div>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="mt-4">
        <div className="alert alert-danger">
          <h4>Erro ao carregar alertas</h4>
          <p>{error}</p>
          <Button onClick={fetchAlerts}>Tentar novamente</Button>
        </div>
      </Container>
    );
  }

  if (!alerts) {
    return (
      <Container className="mt-4">
        <div className="alert alert-warning">
          <h4>Nenhum alerta encontrado</h4>
        </div>
      </Container>
    );
  }

  return (
    <Container fluid className="mt-4">
      <h2 className="mb-4">Alertas de Segurança</h2>

      {alerts.highRiskCount > 0 && (
        <Alert variant="danger" className="mb-4">
          <Alert.Heading>Atenção!</Alert.Heading>
          <p>
            Existem {alerts.highRiskCount} eventos de alto risco que requerem sua atenção imediata.
          </p>
        </Alert>
      )}

      <Row>
        <Col md={12}>
          <Card className="mb-4">
            <Card.Body>
              <Card.Title>Eventos Críticos Recentes</Card.Title>
              {alerts.criticalEvents && alerts.criticalEvents.length > 0 ? (
                <div className="table-responsive">
                  <Table striped hover>
                    <thead>
                      <tr>
                        <th>Score</th>
                        <th>Tipo</th>
                        <th>Data/Hora</th>
                        <th>IP</th>
                        <th>Ação</th>
                        <th>Detalhes</th>
                      </tr>
                    </thead>
                    <tbody>
                      {alerts.criticalEvents.map((event, index) => (
                        <tr key={index}>
                          <td>
                            <span className="score-badge score-76-100">
                              {Math.round(event.score)}
                            </span>
                          </td>
                          <td>{event.type}</td>
                          <td>{new Date(event.timestamp).toLocaleString()}</td>
                          <td>{event.ipAddress || 'N/A'}</td>
                          <td>
                            <span className="badge bg-danger">
                              {event.action === 'block' ? 'Bloqueado' : 'Crítico'}
                            </span>
                          </td>
                          <td>
                            <Button 
                              variant="primary" 
                              size="sm" 
                              href={`/events/${event._id}`}
                            >
                              Ver Detalhes
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              ) : (
                <p>Nenhum evento crítico recente</p>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row>
        <Col md={6}>
          <Card className="mb-4">
            <Card.Body>
              <Card.Title>IPs Suspeitos</Card.Title>
              {alerts.suspiciousIPs && alerts.suspiciousIPs.length > 0 ? (
                <div className="table-responsive">
                  <Table striped hover>
                    <thead>
                      <tr>
                        <th>IP</th>
                        <th>Eventos de Alto Risco</th>
                        <th>Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {alerts.suspiciousIPs.map((ip, index) => (
                        <tr key={index}>
                          <td>{ip.ip}</td>
                          <td>{ip.count}</td>
                          <td>
                            <Button variant="warning" size="sm">
                              Bloquear
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              ) : (
                <p>Nenhum IP suspeito detectado</p>
              )}
            </Card.Body>
          </Card>
        </Col>

        <Col md={6}>
          <Card className="mb-4">
            <Card.Body>
              <Card.Title>Usuários com Atividade Suspeita</Card.Title>
              {alerts.suspiciousUsers && alerts.suspiciousUsers.length > 0 ? (
                <div className="table-responsive">
                  <Table striped hover>
                    <thead>
                      <tr>
                        <th>ID do Usuário</th>
                        <th>Eventos de Alto Risco</th>
                        <th>Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {alerts.suspiciousUsers.map((user, index) => (
                        <tr key={index}>
                          <td>{user.userId}</td>
                          <td>{user.count}</td>
                          <td>
                            <Button variant="warning" size="sm">
                              Revisar
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              ) : (
                <p>Nenhum usuário com atividade suspeita</p>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Alerts;
