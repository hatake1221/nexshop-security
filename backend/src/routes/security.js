const express = require('express');
const router = express.Router();
const SecurityEvent = require('../models/SecurityEvent');

/**
 * @route POST /api/security/events
 * @desc Registra um novo evento de segurança
 * @access Public
 */
router.post('/events', async (req, res) => {
  try {
    // Extrair dados da requisição
    const {
      type,
      userId,
      sessionId,
      score,
      riskLevel,
      action,
      deviceInfo,
      behavioralData,
      riskFactors,
      metadata
    } = req.body;

    // Adicionar informações do cliente
    const ipAddress = req.headers['x-forwarded-for'] || req.connection.remoteAddress;
    const userAgent = req.headers['user-agent'];

    // Criar novo evento de segurança
    const securityEvent = new SecurityEvent({
      type,
      userId,
      sessionId,
      score,
      riskLevel,
      action,
      deviceInfo,
      behavioralData,
      riskFactors,
      metadata,
      ipAddress,
      userAgent,
      timestamp: new Date()
    });

    // Salvar no banco de dados
    await securityEvent.save();

    res.status(201).json({
      success: true,
      message: 'Evento de segurança registrado com sucesso',
      data: {
        id: securityEvent._id,
        timestamp: securityEvent.timestamp
      }
    });
  } catch (error) {
    console.error('Erro ao registrar evento de segurança:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao registrar evento de segurança',
      error: error.message
    });
  }
});

/**
 * @route GET /api/security/events
 * @desc Obtém eventos de segurança com filtros
 * @access Public
 */
router.get('/events', async (req, res) => {
  try {
    const {
      userId,
      sessionId,
      type,
      riskLevel,
      startDate,
      endDate,
      minScore,
      maxScore,
      limit = 50,
      page = 1
    } = req.query;

    // Construir filtro
    const filter = {};
    
    if (userId) filter.userId = userId;
    if (sessionId) filter.sessionId = sessionId;
    if (type) filter.type = type;
    if (riskLevel) filter.riskLevel = riskLevel;
    
    // Filtro de data
    if (startDate || endDate) {
      filter.timestamp = {};
      if (startDate) filter.timestamp.$gte = new Date(startDate);
      if (endDate) filter.timestamp.$lte = new Date(endDate);
    }
    
    // Filtro de score
    if (minScore !== undefined || maxScore !== undefined) {
      filter.score = {};
      if (minScore !== undefined) filter.score.$gte = Number(minScore);
      if (maxScore !== undefined) filter.score.$lte = Number(maxScore);
    }

    // Calcular paginação
    const skip = (Number(page) - 1) * Number(limit);
    
    // Buscar eventos
    const events = await SecurityEvent.find(filter)
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(Number(limit));
    
    // Contar total de eventos
    const total = await SecurityEvent.countDocuments(filter);
    
    res.status(200).json({
      success: true,
      data: {
        events,
        pagination: {
          total,
          page: Number(page),
          limit: Number(limit),
          pages: Math.ceil(total / Number(limit))
        }
      }
    });
  } catch (error) {
    console.error('Erro ao buscar eventos de segurança:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao buscar eventos de segurança',
      error: error.message
    });
  }
});

/**
 * @route GET /api/security/events/:id
 * @desc Obtém um evento de segurança específico
 * @access Private
 */
router.get('/events/:id', async (req, res) => {
  try {
    const event = await SecurityEvent.findById(req.params.id);
    
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Evento de segurança não encontrado'
      });
    }
    
    res.status(200).json({
      success: true,
      data: event
    });
  } catch (error) {
    console.error('Erro ao buscar evento de segurança:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao buscar evento de segurança',
      error: error.message
    });
  }
});

/**
 * @route GET /api/security/stats
 * @desc Obtém estatísticas dos eventos de segurança
 * @access Private
 */
router.get('/stats', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    // Construir filtro de data
    const dateFilter = {};
    if (startDate || endDate) {
      dateFilter.timestamp = {};
      if (startDate) dateFilter.timestamp.$gte = new Date(startDate);
      if (endDate) dateFilter.timestamp.$lte = new Date(endDate);
    }
    
    // Estatísticas por tipo de evento
    const eventsByType = await SecurityEvent.aggregate([
      { $match: dateFilter },
      { $group: {
          _id: '$type',
          count: { $sum: 1 },
          avgScore: { $avg: '$score' }
        }
      }
    ]);
    
    // Estatísticas por nível de risco
    const eventsByRiskLevel = await SecurityEvent.aggregate([
      { $match: dateFilter },
      { $group: {
          _id: '$riskLevel',
          count: { $sum: 1 }
        }
      }
    ]);
    
    // Estatísticas por ação tomada
    const eventsByAction = await SecurityEvent.aggregate([
      { $match: dateFilter },
      { $group: {
          _id: '$action',
          count: { $sum: 1 }
        }
      }
    ]);
    
    // Distribuição de scores
    const scoreDistribution = await SecurityEvent.aggregate([
      { $match: dateFilter },
      { $bucket: {
          groupBy: '$score',
          boundaries: [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100],
          default: 'Other',
          output: {
            count: { $sum: 1 }
          }
        }
      }
    ]);
    
    // Total de eventos
    const totalEvents = await SecurityEvent.countDocuments(dateFilter);
    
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
    
    res.status(200).json({
      success: true,
      data: {
        totalEvents,
        avgScore,
        eventsByType,
        eventsByRiskLevel,
        eventsByAction,
        scoreDistribution
      }
    });
  } catch (error) {
    console.error('Erro ao buscar estatísticas de segurança:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao buscar estatísticas de segurança',
      error: error.message
    });
  }
});

module.exports = router;
