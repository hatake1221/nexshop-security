const express = require('express');
const router = express.Router();
const SecurityEvent = require('../models/SecurityEvent');
const auth = require('../middleware/auth');

/**
 * @route GET /api/dashboard/summary
 * @desc Obtém um resumo dos dados para o dashboard
 * @access Private
 */
router.get('/summary', auth, async (req, res) => {
  try {
    // Verificar se é admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Acesso negado'
      });
    }

    // Período de tempo (padrão: últimos 30 dias)
    const { period = '30d' } = req.query;
    
    // Calcular data de início com base no período
    const startDate = new Date();
    switch (period) {
      case '24h':
        startDate.setHours(startDate.getHours() - 24);
        break;
      case '7d':
        startDate.setDate(startDate.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(startDate.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(startDate.getDate() - 90);
        break;
      case '1y':
        startDate.setFullYear(startDate.getFullYear() - 1);
        break;
      default:
        startDate.setDate(startDate.getDate() - 30);
    }

    // Filtro de data
    const dateFilter = { timestamp: { $gte: startDate } };
    
    // Total de eventos
    const totalEvents = await SecurityEvent.countDocuments(dateFilter);
    
    // Eventos por nível de risco
    const eventsByRiskLevel = await SecurityEvent.aggregate([
      { $match: dateFilter },
      { $group: {
          _id: '$riskLevel',
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    
    // Eventos por tipo
    const eventsByType = await SecurityEvent.aggregate([
      { $match: dateFilter },
      { $group: {
          _id: '$type',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);
    
    // Eventos por ação
    const eventsByAction = await SecurityEvent.aggregate([
      { $match: dateFilter },
      { $group: {
          _id: '$action',
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    
    // Média de score
    const avgScoreResult = await SecurityEvent.aggregate([
      { $match: dateFilter },
      { $group: {
          _id: null,
          avgScore: { $avg: '$score' }
        }
      }
    ]);
    const avgScore = avgScoreResult.length > 0 ? avgScoreResult[0].avgScore : 0;
    
    // Eventos por dia (para gráfico de tendência)
    const eventsByDay = await SecurityEvent.aggregate([
      { $match: dateFilter },
      { $group: {
          _id: { 
            $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } 
          },
          count: { $sum: 1 },
          avgScore: { $avg: '$score' }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    
    // Eventos recentes
    const recentEvents = await SecurityEvent.find(dateFilter)
      .sort({ timestamp: -1 })
      .limit(10);
    
    // Fatores de risco mais comuns
    const commonRiskFactors = await SecurityEvent.aggregate([
      { $match: dateFilter },
      { $unwind: '$riskFactors' },
      { $group: {
          _id: '$riskFactors.name',
          count: { $sum: 1 },
          avgImpact: { $avg: '$riskFactors.impact' }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);
    
    res.status(200).json({
      success: true,
      data: {
        totalEvents,
        avgScore,
        eventsByRiskLevel,
        eventsByType,
        eventsByAction,
        eventsByDay,
        recentEvents,
        commonRiskFactors
      }
    });
  } catch (error) {
    console.error('Erro ao buscar resumo do dashboard:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao buscar resumo do dashboard',
      error: error.message
    });
  }
});

/**
 * @route GET /api/dashboard/trends
 * @desc Obtém dados de tendências para o dashboard
 * @access Private
 */
router.get('/trends', auth, async (req, res) => {
  try {
    // Verificar se é admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Acesso negado'
      });
    }

    // Período de tempo (padrão: últimos 30 dias)
    const { period = '30d', interval = 'day' } = req.query;
    
    // Calcular data de início com base no período
    const startDate = new Date();
    switch (period) {
      case '24h':
        startDate.setHours(startDate.getHours() - 24);
        break;
      case '7d':
        startDate.setDate(startDate.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(startDate.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(startDate.getDate() - 90);
        break;
      case '1y':
        startDate.setFullYear(startDate.getFullYear() - 1);
        break;
      default:
        startDate.setDate(startDate.getDate() - 30);
    }

    // Filtro de data
    const dateFilter = { timestamp: { $gte: startDate } };
    
    // Formato de data baseado no intervalo
    let dateFormat;
    switch (interval) {
      case 'hour':
        dateFormat = '%Y-%m-%d %H:00';
        break;
      case 'day':
        dateFormat = '%Y-%m-%d';
        break;
      case 'week':
        dateFormat = '%Y-%U';
        break;
      case 'month':
        dateFormat = '%Y-%m';
        break;
      default:
        dateFormat = '%Y-%m-%d';
    }
    
    // Eventos por intervalo de tempo
    const eventsByInterval = await SecurityEvent.aggregate([
      { $match: dateFilter },
      { $group: {
          _id: { 
            date: { $dateToString: { format: dateFormat, date: '$timestamp' } },
            riskLevel: '$riskLevel'
          },
          count: { $sum: 1 },
          avgScore: { $avg: '$score' }
        }
      },
      { $sort: { '_id.date': 1 } }
    ]);
    
    // Reorganizar dados para formato mais amigável
    const trendData = {};
    eventsByInterval.forEach(item => {
      const { date, riskLevel } = item._id;
      
      if (!trendData[date]) {
        trendData[date] = {
          date,
          SECURE: 0,
          REVIEW: 0,
          BLOCK: 0,
          total: 0,
          avgScore: 0
        };
      }
      
      trendData[date][riskLevel] = item.count;
      trendData[date].total += item.count;
      
      // Atualizar média ponderada do score
      const currentTotal = trendData[date].total - item.count;
      const currentAvg = trendData[date].avgScore;
      
      if (currentTotal > 0) {
        trendData[date].avgScore = (currentAvg * currentTotal + item.avgScore * item.count) / trendData[date].total;
      } else {
        trendData[date].avgScore = item.avgScore;
      }
    });
    
    // Converter para array
    const trends = Object.values(trendData);
    
    res.status(200).json({
      success: true,
      data: {
        trends
      }
    });
  } catch (error) {
    console.error('Erro ao buscar tendências:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao buscar tendências',
      error: error.message
    });
  }
});

/**
 * @route GET /api/dashboard/alerts
 * @desc Obtém alertas de segurança para o dashboard
 * @access Private
 */
router.get('/alerts', auth, async (req, res) => {
  try {
    // Verificar se é admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Acesso negado'
      });
    }

    // Buscar eventos de alto risco nas últimas 24 horas
    const startDate = new Date();
    startDate.setHours(startDate.getHours() - 24);
    
    const highRiskEvents = await SecurityEvent.find({
      timestamp: { $gte: startDate },
      riskLevel: 'BLOCK'
    }).sort({ timestamp: -1 });
    
    // Agrupar por IP para detectar possíveis ataques
    const ipCounts = {};
    highRiskEvents.forEach(event => {
      const ip = event.ipAddress;
      if (ip) {
        ipCounts[ip] = (ipCounts[ip] || 0) + 1;
      }
    });
    
    // Identificar IPs com múltiplos eventos de alto risco
    const suspiciousIPs = Object.entries(ipCounts)
      .filter(([_, count]) => count >= 3)
      .map(([ip, count]) => ({ ip, count }));
    
    // Buscar eventos com scores extremamente altos
    const criticalEvents = await SecurityEvent.find({
      timestamp: { $gte: startDate },
      score: { $gte: 90 }
    }).sort({ score: -1 }).limit(5);
    
    res.status(200).json({
      success: true,
      data: {
        highRiskCount: highRiskEvents.length,
        suspiciousIPs,
        criticalEvents
      }
    });
  } catch (error) {
    console.error('Erro ao buscar alertas:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao buscar alertas',
      error: error.message
    });
  }
});

module.exports = router;
