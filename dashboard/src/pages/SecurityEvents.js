import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Form, Button, Pagination } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import moment from 'moment';
import axios from 'axios';
import { securityAPI } from '../utils/api';

const SecurityEvents = () => {
  const [events, setEvents] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 20,
    pages: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    type: '',
    riskLevel: '',
    startDate: '',
    endDate: '',
    minScore: '',
    maxScore: ''
  });

  useEffect(() => {
    fetchEvents();
  }, [pagination.page]);

  // Carregar eventos imediatamente quando o componente monta
  useEffect(() => {
    console.log('Componente montado, carregando eventos...');
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    setLoading(true);
    setError('');

    try {
      console.log('Fazendo requisição para buscar eventos com filtros:', {
        ...filters,
        page: pagination.page,
        limit: pagination.limit
      });
      
      const response = await securityAPI.getEvents({
        ...filters,
        page: pagination.page,
        limit: pagination.limit
      });

      console.log('Resposta da API:', response);

      if (response.success) {
        setEvents(response.data.events);
        setPagination(response.data.pagination);
        console.log('Eventos carregados:', response.data.events.length);
      } else {
        setError(response.message || 'Erro ao buscar eventos de segurança');
      }
    } catch (error) {
      console.error('Erro ao buscar eventos:', error);
      setError(error.message || 'Erro ao buscar eventos de segurança');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    });
  };

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    setPagination({
      ...pagination,
      page: 1
    });
    fetchEvents();
  };

  const handlePageChange = (page) => {
    setPagination({
      ...pagination,
      page
    });
  };

  const renderPagination = () => {
    const items = [];
    const maxPages = Math.min(pagination.pages, 5);
    let startPage = Math.max(1, pagination.page - 2);
    let endPage = Math.min(pagination.pages, startPage + maxPages - 1);

    if (endPage - startPage + 1 < maxPages) {
      startPage = Math.max(1, endPage - maxPages + 1);
    }

    items.push(
      <Pagination.Item 
        key="prev" 
        disabled={pagination.page === 1}
        onClick={() => handlePageChange(pagination.page - 1)}
      >
        Anterior
      </Pagination.Item>
    );

    for (let page = startPage; page <= endPage; page++) {
      items.push(
        <Pagination.Item
          key={page}
          active={page === pagination.page}
          onClick={() => handlePageChange(page)}
        >
          {page}
        </Pagination.Item>
      );
    }

    items.push(
      <Pagination.Item
        key="next"
        disabled={pagination.page === pagination.pages}
        onClick={() => handlePageChange(pagination.page + 1)}
      >
        Próximo
      </Pagination.Item>
    );

    return <Pagination>{items}</Pagination>;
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

  const getTypeText = (type) => {
    switch (type) {
      case 'login': return 'Login';
      case 'checkout': return 'Checkout';
      case 'registration': return 'Registro';
      case 'transaction': return 'Transação';
      default: return type;
    }
  };

  return (
    <Container fluid>
      <h2 className="page-title">Eventos de Segurança</h2>

      <Card className="filters-card">
        <Card.Body>
          <Card.Title>Filtros</Card.Title>
          <Form onSubmit={handleFilterSubmit}>
            <Row>
              <Col md={3}>
                <Form.Group className="mb-3">
                  <Form.Label>Tipo de Evento</Form.Label>
                  <Form.Select
                    name="type"
                    value={filters.type}
                    onChange={handleFilterChange}
                  >
                    <option value="">Todos</option>
                    <option value="login">Login</option>
                    <option value="checkout">Checkout</option>
                    <option value="registration">Registro</option>
                    <option value="transaction">Transação</option>
                  </Form.Select>
                </Form.Group>
              </Col>

              <Col md={3}>
                <Form.Group className="mb-3">
                  <Form.Label>Nível de Risco</Form.Label>
                  <Form.Select
                    name="riskLevel"
                    value={filters.riskLevel}
                    onChange={handleFilterChange}
                  >
                    <option value="">Todos</option>
                    <option value="SECURE">Seguro</option>
                    <option value="REVIEW">Revisar</option>
                    <option value="BLOCK">Bloqueado</option>
                  </Form.Select>
                </Form.Group>
              </Col>

              <Col md={3}>
                <Form.Group className="mb-3">
                  <Form.Label>Score Mínimo</Form.Label>
                  <Form.Control
                    type="number"
                    name="minScore"
                    value={filters.minScore}
                    onChange={handleFilterChange}
                    min="0"
                    max="100"
                  />
                </Form.Group>
              </Col>

              <Col md={3}>
                <Form.Group className="mb-3">
                  <Form.Label>Score Máximo</Form.Label>
                  <Form.Control
                    type="number"
                    name="maxScore"
                    value={filters.maxScore}
                    onChange={handleFilterChange}
                    min="0"
                    max="100"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={3}>
                <Form.Group className="mb-3">
                  <Form.Label>Data Inicial</Form.Label>
                  <Form.Control
                    type="date"
                    name="startDate"
                    value={filters.startDate}
                    onChange={handleFilterChange}
                  />
                </Form.Group>
              </Col>

              <Col md={3}>
                <Form.Group className="mb-3">
                  <Form.Label>Data Final</Form.Label>
                  <Form.Control
                    type="date"
                    name="endDate"
                    value={filters.endDate}
                    onChange={handleFilterChange}
                  />
                </Form.Group>
              </Col>

              <Col md={6} className="d-flex align-items-end">
                <div className="action-buttons">
                  <Button type="submit" variant="primary">
                    Filtrar
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => {
                      setFilters({
                        type: '',
                        riskLevel: '',
                        startDate: '',
                        endDate: '',
                        minScore: '',
                        maxScore: ''
                      });
                    }}
                  >
                    Limpar Filtros
                  </Button>
                  <Button
                    type="button"
                    variant="info"
                    onClick={() => {
                      console.log('Estado atual:', { events, pagination, filters, loading, error });
                      fetchEvents();
                    }}
                  >
                    🔍 Debug
                  </Button>
                </div>
              </Col>
            </Row>
          </Form>
        </Card.Body>
      </Card>

      {loading ? (
        <div className="text-center my-5">
          <h4>Carregando eventos...</h4>
        </div>
      ) : error ? (
        <div className="alert alert-danger">
          <h4>Erro ao carregar eventos</h4>
          <p>{error}</p>
          <Button onClick={fetchEvents}>Tentar novamente</Button>
        </div>
      ) : (
        <>
          <Card className="events-table">
            <Card.Body>
              <div className="table-responsive">
                <Table striped hover>
                  <thead>
                    <tr>
                      <th>Score</th>
                      <th>Tipo</th>
                      <th>Nível de Risco</th>
                      <th>Data/Hora</th>
                      <th>IP</th>
                      <th>Ação</th>
                      <th>Detalhes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {events.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="text-center">
                          Nenhum evento encontrado
                        </td>
                      </tr>
                    ) : (
                      events.map((event) => (
                        <tr key={event._id}>
                          <td>
                            <span className={`score-badge ${getScoreClass(event.score)}`}>
                              {Math.round(event.score)}
                            </span>
                          </td>
                          <td>{getTypeText(event.type)}</td>
                          <td>
                            <span className={`badge ${
                              event.riskLevel === 'SECURE' ? 'bg-success' :
                              event.riskLevel === 'REVIEW' ? 'bg-warning' :
                              'bg-danger'
                            }`}>
                              {getRiskLevelText(event.riskLevel)}
                            </span>
                          </td>
                          <td>{moment(event.timestamp).format('DD/MM/YYYY HH:mm:ss')}</td>
                          <td>{event.ipAddress || 'N/A'}</td>
                          <td>
                            <span className={`badge ${
                              event.action === 'accept' ? 'bg-success' :
                              event.action === 'review' ? 'bg-warning' :
                              'bg-danger'
                            }`}>
                              {event.action === 'accept' ? 'Aceito' :
                               event.action === 'review' ? 'Revisão' :
                               'Bloqueado'}
                            </span>
                          </td>
                          <td>
                            <Link to={`/events/${event._id}`} className="btn btn-sm btn-primary">
                              Ver Detalhes
                            </Link>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </Table>
              </div>

              <div className="d-flex justify-content-between align-items-center mt-3">
                <div>
                  Mostrando {events.length} de {pagination.total} eventos
                </div>
                {pagination.pages > 1 && (
                  <div>{renderPagination()}</div>
                )}
              </div>
            </Card.Body>
          </Card>
        </>
      )}
    </Container>
  );
};

export default SecurityEvents;
