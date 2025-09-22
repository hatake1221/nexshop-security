import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form } from 'react-bootstrap';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title } from 'chart.js';
import { Pie, Line, Bar } from 'react-chartjs-2';
import moment from 'moment';
import { dashboardAPI } from '../utils/api';

// Registrar componentes do Chart.js
ChartJS.register(
  ArcElement, 
  Tooltip, 
  Legend, 
  CategoryScale, 
  LinearScale, 
  PointElement, 
  LineElement, 
  BarElement, 
  Title
);

const Dashboard = () => {
  const [summary, setSummary] = useState(null);
  const [trends, setTrends] = useState(null);
  const [alerts, setAlerts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [period, setPeriod] = useState('30d');

  useEffect(() => {
    fetchDashboardData();
  }, [period]);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError('');

    try {
      // Buscar dados do resumo
      const summaryResponse = await dashboardAPI.getSummary(period);
      if (summaryResponse.success) {
        setSummary(summaryResponse.data);
      } else {
        setError('Erro ao buscar resumo do dashboard');
      }

      // Buscar dados de tendências
      const trendsResponse = await dashboardAPI.getTrends(period);
      if (trendsResponse.success) {
        setTrends(trendsResponse.data);
      } else {
        setError('Erro ao buscar tendências');
      }

      // Buscar alertas
      const alertsResponse = await dashboardAPI.getAlerts();
      if (alertsResponse.success) {
        setAlerts(alertsResponse.data);
      } else {
        setError('Erro ao buscar alertas');
      }
    } catch (error) {
      setError('Erro ao buscar dados do dashboard: ' + (error.message || 'Erro desconhecido'));
    } finally {
      setLoading(false);
    }
  };

  const handlePeriodChange = (e) => {
    setPeriod(e.target.value);
  };

  // Preparar dados para o gráfico de distribuição de risco
  const prepareRiskDistributionData = () => {
    if (!summary || !summary.eventsByRiskLevel) return null;

    const labels = [];
    const data = [];
    const backgroundColor = [];
    const borderColor = [];

    summary.eventsByRiskLevel.forEach(item => {
      switch (item._id) {
        case 'SECURE':
          labels.push('Seguro');
          backgroundColor.push('rgba(40, 167, 69, 0.6)');
          borderColor.push('rgba(40, 167, 69, 1)');
          break;
        case 'REVIEW':
          labels.push('Revisar');
          backgroundColor.push('rgba(255, 193, 7, 0.6)');
          borderColor.push('rgba(255, 193, 7, 1)');
          break;
        case 'BLOCK':
          labels.push('Bloqueado');
          backgroundColor.push('rgba(220, 53, 69, 0.6)');
          borderColor.push('rgba(220, 53, 69, 1)');
          break;
        default:
          labels.push(item._id);
          backgroundColor.push('rgba(108, 117, 125, 0.6)');
          borderColor.push('rgba(108, 117, 125, 1)');
      }
      data.push(item.count);
    });

    return {
      labels,
      datasets: [
        {
          data,
          backgroundColor,
          borderColor,
          borderWidth: 1
        }
      ]
    };
  };

  // Preparar dados para o gráfico de tendências
  const prepareTrendsData = () => {
    if (!trends || !trends.trends) return null;

    const dates = trends.trends.map(item => moment(item.date).format('DD/MM'));
    
    return {
      labels: dates,
      datasets: [
        {
          label: 'Seguro',
          data: trends.trends.map(item => item.SECURE || 0),
          backgroundColor: 'rgba(40, 167, 69, 0.6)',
          borderColor: 'rgba(40, 167, 69, 1)',
          borderWidth: 1
        },
        {
          label: 'Revisar',
          data: trends.trends.map(item => item.REVIEW || 0),
          backgroundColor: 'rgba(255, 193, 7, 0.6)',
          borderColor: 'rgba(255, 193, 7, 1)',
          borderWidth: 1
        },
        {
          label: 'Bloqueado',
          data: trends.trends.map(item => item.BLOCK || 0),
          backgroundColor: 'rgba(220, 53, 69, 0.6)',
          borderColor: 'rgba(220, 53, 69, 1)',
          borderWidth: 1
        }
      ]
    };
  };

  // Preparar dados para o gráfico de score médio
  const prepareScoreTrendData = () => {
    if (!trends || !trends.trends) return null;

    const dates = trends.trends.map(item => moment(item.date).format('DD/MM'));
    
    return {
      labels: dates,
      datasets: [
        {
          label: 'Score Médio',
          data: trends.trends.map(item => item.avgScore || 0),
          fill: false,
          backgroundColor: 'rgba(0, 123, 255, 0.6)',
          borderColor: 'rgba(0, 123, 255, 1)',
          tension: 0.1
        }
      ]
    };
  };

  if (loading) {
    return (
      <Container className="mt-4">
        <div className="text-center">
          <h3>Carregando dados do dashboard...</h3>
        </div>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="mt-4">
        <div className="alert alert-danger">
          <h4>Erro ao carregar dashboard</h4>
          <p>{error}</p>
          <Button onClick={fetchDashboardData}>Tentar novamente</Button>
        </div>
      </Container>
    );
  }

  return (
    <Container fluid className="mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Dashboard de Segurança</h2>
        
        <Form.Select 
          value={period} 
          onChange={handlePeriodChange}
          style={{ width: 'auto' }}
        >
          <option value="24h">Últimas 24 horas</option>
          <option value="7d">Últimos 7 dias</option>
          <option value="30d">Últimos 30 dias</option>
          <option value="90d">Últimos 90 dias</option>
          <option value="1y">Último ano</option>
        </Form.Select>
      </div>
      
      {summary && (
        <>
          {/* Cards de resumo */}
          <Row className="mb-4">
            <Col md={3}>
              <Card className="card-dashboard">
                <Card.Body>
                  <Card.Title>Total de Eventos</Card.Title>
                  <h2 className="mb-0">{summary.totalEvents}</h2>
                </Card.Body>
              </Card>
            </Col>
            
            <Col md={3}>
              <Card className="card-dashboard">
                <Card.Body>
                  <Card.Title>Score Médio</Card.Title>
                  <h2 className="mb-0">{summary.avgScore ? summary.avgScore.toFixed(1) : 'N/A'}</h2>
                </Card.Body>
              </Card>
            </Col>
            
            <Col md={3}>
              <Card className="card-dashboard risk-block">
                <Card.Body>
                  <Card.Title>Eventos Bloqueados</Card.Title>
                  <h2 className="mb-0">
                    {summary.eventsByRiskLevel.find(item => item._id === 'BLOCK')?.count || 0}
                  </h2>
                </Card.Body>
              </Card>
            </Col>
            
            <Col md={3}>
              <Card className="card-dashboard">
                <Card.Body>
                  <Card.Title>Alertas Ativos</Card.Title>
                  <h2 className="mb-0">{alerts?.highRiskCount || 0}</h2>
                </Card.Body>
              </Card>
            </Col>
          </Row>
          
          {/* Gráficos */}
          <Row className="mb-4">
            <Col md={6}>
              <Card className="card-dashboard">
                <Card.Body>
                  <Card.Title>Distribuição por Nível de Risco</Card.Title>
                  <div className="chart-container">
                    {prepareRiskDistributionData() && (
                      <Pie 
                        data={prepareRiskDistributionData()} 
                        options={{
                          responsive: true,
                          maintainAspectRatio: false
                        }}
                      />
                    )}
                  </div>
                </Card.Body>
              </Card>
            </Col>
            
            <Col md={6}>
              <Card className="card-dashboard">
                <Card.Body>
                  <Card.Title>Tendência de Score</Card.Title>
                  <div className="chart-container">
                    {prepareScoreTrendData() && (
                      <Line 
                        data={prepareScoreTrendData()} 
                        options={{
                          responsive: true,
                          maintainAspectRatio: false,
                          scales: {
                            y: {
                              min: 0,
                              max: 100
                            }
                          }
                        }}
                      />
                    )}
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
          
          <Row className="mb-4">
            <Col md={12}>
              <Card className="card-dashboard">
                <Card.Body>
                  <Card.Title>Eventos por Dia</Card.Title>
                  <div className="chart-container">
                    {prepareTrendsData() && (
                      <Bar 
                        data={prepareTrendsData()} 
                        options={{
                          responsive: true,
                          maintainAspectRatio: false,
                          scales: {
                            x: {
                              stacked: true
                            },
                            y: {
                              stacked: true
                            }
                          }
                        }}
                      />
                    )}
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
          
          {/* Alertas recentes */}
          {alerts && alerts.criticalEvents && alerts.criticalEvents.length > 0 && (
            <Row className="mb-4">
              <Col md={12}>
                <Card className="card-dashboard risk-block">
                  <Card.Body>
                    <Card.Title>Alertas Críticos Recentes</Card.Title>
                    <div className="event-list">
                      {alerts.criticalEvents.map((event, index) => (
                        <div key={index} className="event-item block">
                          <div className="d-flex justify-content-between">
                            <div>
                              <strong>Score: {event.score}</strong> - {event.type}
                            </div>
                            <div>
                              {moment(event.timestamp).format('DD/MM/YYYY HH:mm')}
                            </div>
                          </div>
                          <div>
                            IP: {event.ipAddress || 'N/A'}
                          </div>
                        </div>
                      ))}
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          )}
          
          {/* IPs suspeitos */}
          {alerts && alerts.suspiciousIPs && alerts.suspiciousIPs.length > 0 && (
            <Row className="mb-4">
              <Col md={12}>
                <Card className="card-dashboard">
                  <Card.Body>
                    <Card.Title>IPs Suspeitos</Card.Title>
                    <div className="table-responsive">
                      <table className="table table-striped">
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
                                <Button variant="warning" size="sm">Bloquear</Button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          )}
        </>
      )}
    </Container>
  );
};

export default Dashboard;
