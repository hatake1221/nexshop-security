import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Badge, Button } from 'react-bootstrap';
import { useParams, Link } from 'react-router-dom';
import moment from 'moment';
import { securityAPI } from '../utils/api';

const EventDetails = () => {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchEventDetails();
  }, [id]);

  const fetchEventDetails = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await securityAPI.getEventById(id);
      
      if (response.success) {
        setEvent(response.data);
      } else {
        setError(response.message || 'Erro ao buscar detalhes do evento');
      }
    } catch (error) {
      setError(error.message || 'Erro ao buscar detalhes do evento');
    } finally {
      setLoading(false);
    }
  };

  const getScoreClass = (score) => {
    if (score <= 30) return 'score-0-30';
    if (score <= 75) return 'score-31-75';
    return 'score-76-100';
  };

  const getRiskLevelText = (riskLevel) => {
    switch (riskLevel) {
      case 'SECURE': return 'Seguro';
      case 'REVIEW': return 'Revisar';
      case 'BLOCK': return 'Bloqueado';
      default: return riskLevel;
    }
  };

  const getRiskLevelBadge = (riskLevel) => {
    let variant;
    switch (riskLevel) {
      case 'SECURE': variant = 'success'; break;
      case 'REVIEW': variant = 'warning'; break;
      case 'BLOCK': variant = 'danger'; break;
      default: variant = 'secondary';
    }
    
    return <Badge bg={variant}>{getRiskLevelText(riskLevel)}</Badge>;
  };

  const getActionBadge = (action) => {
    let variant;
    let text;
    
    switch (action) {
      case 'accept':
        variant = 'success';
        text = 'Aceito';
        break;
      case 'review':
        variant = 'warning';
        text = 'Revisão';
        break;
      case 'block':
        variant = 'danger';
        text = 'Bloqueado';
        break;
      default:
        variant = 'secondary';
        text = action;
    }
    
    return <Badge bg={variant}>{text}</Badge>;
  };

  const formatJson = (obj) => {
    return JSON.stringify(obj, null, 2);
  };

  if (loading) {
    return (
      <Container className="mt-4">
        <div className="text-center">
          <h3>Carregando detalhes do evento...</h3>
        </div>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="mt-4">
        <div className="alert alert-danger">
          <h4>Erro ao carregar detalhes do evento</h4>
          <p>{error}</p>
          <Button onClick={fetchEventDetails}>Tentar novamente</Button>
        </div>
      </Container>
    );
  }

  if (!event) {
    return (
      <Container className="mt-4">
        <div className="alert alert-warning">
          <h4>Evento não encontrado</h4>
          <Link to="/events" className="btn btn-primary">
            Voltar para lista de eventos
          </Link>
        </div>
      </Container>
    );
  }

  return (
    <Container fluid className="mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Detalhes do Evento</h2>
        <Link to="/events" className="btn btn-secondary">
          Voltar para lista de eventos
        </Link>
      </div>

      <Row>
        <Col md={8}>
          <Card className="mb-4">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div>
                  <h3>
                    Evento de {event.type === 'login' ? 'Login' : 
                              event.type === 'checkout' ? 'Checkout' : 
                              event.type === 'registration' ? 'Registro' : 
                              event.type}
                  </h3>
                  <div>
                    <small className="text-muted">
                      ID: {event._id}
                    </small>
                  </div>
                </div>
                <div className="text-end">
                  <div className="mb-2">
                    <span className={`score-badge ${getScoreClass(event.score)}`}>
                      {Math.round(event.score)}
                    </span>
                    <span className="ms-2">Score de Risco</span>
                  </div>
                  <div>
                    {getRiskLevelBadge(event.riskLevel)} {getActionBadge(event.action)}
                  </div>
                </div>
              </div>

              <hr />

              <div className="detail-section">
                <h4 className="detail-title">Informações Básicas</h4>
                <Row>
                  <Col md={6}>
                    <div className="detail-item">
                      <div className="detail-label">Data/Hora</div>
                      <div className="detail-value">
                        {moment(event.timestamp).format('DD/MM/YYYY HH:mm:ss')}
                      </div>
                    </div>
                  </Col>
                  <Col md={6}>
                    <div className="detail-item">
                      <div className="detail-label">Endereço IP</div>
                      <div className="detail-value">
                        {event.ipAddress || 'N/A'}
                      </div>
                    </div>
                  </Col>
                </Row>
                <Row>
                  <Col md={6}>
                    <div className="detail-item">
                      <div className="detail-label">ID da Sessão</div>
                      <div className="detail-value">
                        {event.sessionId || 'N/A'}
                      </div>
                    </div>
                  </Col>
                  <Col md={6}>
                    <div className="detail-item">
                      <div className="detail-label">ID do Usuário</div>
                      <div className="detail-value">
                        {event.userId || 'N/A'}
                      </div>
                    </div>
                  </Col>
                </Row>
              </div>

              <div className="detail-section">
                <h4 className="detail-title">Fatores de Risco</h4>
                {event.riskFactors && event.riskFactors.length > 0 ? (
                  <div className="table-responsive">
                    <table className="table table-striped">
                      <thead>
                        <tr>
                          <th>Fator</th>
                          <th>Impacto</th>
                          <th>Descrição</th>
                        </tr>
                      </thead>
                      <tbody>
                        {event.riskFactors.map((factor, index) => (
                          <tr key={index}>
                            <td>{factor.name}</td>
                            <td>{factor.impact}</td>
                            <td>{factor.description}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p>Nenhum fator de risco identificado</p>
                )}
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={4}>
          <Card className="mb-4">
            <Card.Body>
              <h4 className="detail-title">Informações do Dispositivo</h4>
              {event.deviceInfo ? (
                <div className="json-viewer">
                  <pre>{formatJson(event.deviceInfo)}</pre>
                </div>
              ) : (
                <p>Nenhuma informação de dispositivo disponível</p>
              )}
            </Card.Body>
          </Card>

          <Card className="mb-4">
            <Card.Body>
              <h4 className="detail-title">Dados Comportamentais</h4>
              {event.behavioralData ? (
                <div className="json-viewer">
                  <pre>{formatJson(event.behavioralData)}</pre>
                </div>
              ) : (
                <p>Nenhum dado comportamental disponível</p>
              )}
            </Card.Body>
          </Card>

          {event.metadata && (
            <Card className="mb-4">
              <Card.Body>
                <h4 className="detail-title">Metadados</h4>
                <div className="json-viewer">
                  <pre>{formatJson(event.metadata)}</pre>
                </div>
              </Card.Body>
            </Card>
          )}
        </Col>
      </Row>
    </Container>
  );
};

export default EventDetails;
