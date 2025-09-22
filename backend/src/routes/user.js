const express = require('express');
const router = express.Router();
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Middleware para autenticação
const auth = require('../middleware/auth');

/**
 * @route POST /api/users/register
 * @desc Registra um novo usuário
 * @access Public
 */
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const userAgent = req.headers['user-agent'] || '';

    // Check for bot/crawler user agents
    if (userAgent.toLowerCase().includes('bot') || userAgent.toLowerCase().includes('crawl')) {
      // Log blocking event
      const SecurityEvent = require('../models/SecurityEvent');
      
      const blockingEvent = new SecurityEvent({
        type: 'registration',
        userId: null,
        sessionId: req.sessionID || 'unknown',
        score: 0,
        riskLevel: 'BLOCK',
        action: 'block',
        deviceInfo: {
          userAgent: userAgent,
          ip: req.headers['x-forwarded-for'] || req.connection.remoteAddress
        },
        riskFactors: [{
          name: 'Bot/Crawler User Agent',
          impact: 100,
          description: 'User agent contains bot or crawl keywords indicating automated access'
        }],
        metadata: {
          blockedUserAgent: userAgent,
          reason: 'Bot/crawler user agent detected',
          detectedKeywords: userAgent.toLowerCase().includes('bot') ? 'bot' : 'crawl'
        },
        ipAddress: req.headers['x-forwarded-for'] || req.connection.remoteAddress,
        userAgent: userAgent
      });
      
      await blockingEvent.save();
      console.log(`Blocked registration attempt from bot/crawler: ${userAgent} at ${new Date()}`);
      
      return res.status(403).json({
        success: false,
        message: 'Acesso bloqueado por motivos de segurança',
        reason: 'Acesso automatizado não permitido',
        blocked: true
      });
    }

    // Check for blocked email domains
    if (email && email.toLowerCase().includes('@tempmail.com')) {
      // Log blocking event
      const SecurityEvent = require('../models/SecurityEvent');
      
      const blockingEvent = new SecurityEvent({
        type: 'registration',
        userId: null,
        sessionId: req.sessionID || 'unknown',
        score: 0,
        riskLevel: 'BLOCK',
        action: 'block',
        deviceInfo: {
          userAgent: req.headers['user-agent'],
          ip: req.headers['x-forwarded-for'] || req.connection.remoteAddress
        },
        riskFactors: [{
          name: 'Temporary Email Domain',
          impact: 100,
          description: 'Email from temporary/disposable email service (@tempmail.com)'
        }],
        metadata: {
          blockedEmail: email,
          reason: 'Temporary email domain detected',
          domain: '@tempmail.com'
        },
        ipAddress: req.headers['x-forwarded-for'] || req.connection.remoteAddress,
        userAgent: req.headers['user-agent']
      });
      
      await blockingEvent.save();
      console.log(`Blocked registration attempt from temporary email: ${email} at ${new Date()}`);
      
      return res.status(403).json({
        success: false,
        message: 'Acesso bloqueado por motivos de segurança',
        reason: 'Email temporário não permitido',
        blocked: true
      });
    }

    // Verificar se o usuário já existe
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({
        success: false,
        message: 'Usuário já existe'
      });
    }

    // Criar novo usuário
    user = new User({
      name,
      email,
      password
    });

    // Salvar usuário
    await user.save();

    // Gerar token JWT
    const payload = {
      user: {
        id: user.id,
        role: user.role
      }
    };

    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: '24h' },
      (err, token) => {
        if (err) throw err;
        res.status(201).json({
          success: true,
          message: 'Usuário registrado com sucesso',
          token
        });
      }
    );
  } catch (error) {
    console.error('Erro ao registrar usuário:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao registrar usuário',
      error: error.message
    });
  }
});

/**
 * @route POST /api/users/login
 * @desc Autentica um usuário
 * @access Public
 */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const userAgent = req.headers['user-agent'] || '';

    // Check for bot/crawler user agents
    if (userAgent.toLowerCase().includes('bot') || userAgent.toLowerCase().includes('crawl')) {
      // Log blocking event
      const SecurityEvent = require('../models/SecurityEvent');
      
      const blockingEvent = new SecurityEvent({
        type: 'login',
        userId: null,
        sessionId: req.sessionID || 'unknown',
        score: 0,
        riskLevel: 'BLOCK',
        action: 'block',
        deviceInfo: {
          userAgent: userAgent,
          ip: req.headers['x-forwarded-for'] || req.connection.remoteAddress
        },
        riskFactors: [{
          name: 'Bot/Crawler User Agent',
          impact: 100,
          description: 'User agent contains bot or crawl keywords indicating automated access'
        }],
        metadata: {
          blockedUserAgent: userAgent,
          reason: 'Bot/crawler user agent detected',
          detectedKeywords: userAgent.toLowerCase().includes('bot') ? 'bot' : 'crawl'
        },
        ipAddress: req.headers['x-forwarded-for'] || req.connection.remoteAddress,
        userAgent: userAgent
      });
      
      await blockingEvent.save();
      console.log(`Blocked login attempt from bot/crawler: ${userAgent} at ${new Date()}`);
      
      return res.status(403).json({
        success: false,
        message: 'Acesso bloqueado por motivos de segurança',
        reason: 'Acesso automatizado não permitido',
        blocked: true
      });
    }

    // Check for blocked email domains
    if (email && email.toLowerCase().includes('@tempmail.com')) {
      // Log blocking event
      const SecurityEvent = require('../models/SecurityEvent');
      
      const blockingEvent = new SecurityEvent({
        type: 'login',
        userId: null,
        sessionId: req.sessionID || 'unknown',
        score: 0,
        riskLevel: 'BLOCK',
        action: 'block',
        deviceInfo: {
          userAgent: req.headers['user-agent'],
          ip: req.headers['x-forwarded-for'] || req.connection.remoteAddress
        },
        riskFactors: [{
          name: 'Temporary Email Domain',
          impact: 100,
          description: 'Email from temporary/disposable email service (@tempmail.com)'
        }],
        metadata: {
          blockedEmail: email,
          reason: 'Temporary email domain detected',
          domain: '@tempmail.com'
        },
        ipAddress: req.headers['x-forwarded-for'] || req.connection.remoteAddress,
        userAgent: req.headers['user-agent']
      });
      
      await blockingEvent.save();
      console.log(`Blocked login attempt from temporary email: ${email} at ${new Date()}`);
      
      return res.status(403).json({
        success: false,
        message: 'Acesso bloqueado por motivos de segurança',
        reason: 'Email temporário não permitido',
        blocked: true
      });
    }

    // Verificar se o usuário existe
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Credenciais inválidas'
      });
    }

    // Verificar senha
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Credenciais inválidas'
      });
    }

    // Atualizar último login
    user.lastLogin = new Date();
    await user.save();

    // Gerar token JWT
    const payload = {
      user: {
        id: user.id,
        role: user.role
      }
    };

    jwt.sign(
      payload,
      process.env.JWT_SECRET || 'nexshop-secret',
      { expiresIn: '24h' },
      (err, token) => {
        if (err) throw err;
        res.json({
          success: true,
          message: 'Login realizado com sucesso',
          token,
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
          }
        });
      }
    );
  } catch (error) {
    console.error('Erro ao autenticar usuário:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao autenticar usuário',
      error: error.message
    });
  }
});

/**
 * @route GET /api/users/me
 * @desc Obtém o perfil do usuário autenticado
 * @access Private
 */
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuário não encontrado'
      });
    }
    
    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Erro ao buscar perfil do usuário:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao buscar perfil do usuário',
      error: error.message
    });
  }
});

/**
 * @route PUT /api/users/me
 * @desc Atualiza o perfil do usuário autenticado
 * @access Private
 */
router.put('/me', auth, async (req, res) => {
  try {
    const { name, email, password } = req.body;
    
    // Construir objeto de atualização
    const updateFields = {};
    if (name) updateFields.name = name;
    if (email) updateFields.email = email;
    
    // Atualizar usuário
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuário não encontrado'
      });
    }
    
    // Atualizar campos
    if (name) user.name = name;
    if (email) user.email = email;
    if (password) user.password = password;
    
    await user.save();
    
    res.json({
      success: true,
      message: 'Perfil atualizado com sucesso',
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Erro ao atualizar perfil do usuário:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao atualizar perfil do usuário',
      error: error.message
    });
  }
});

/**
 * @route GET /api/users
 * @desc Obtém lista de usuários (apenas para admin)
 * @access Private/Admin
 */
router.get('/', auth, async (req, res) => {
  try {
    // Verificar se é admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Acesso negado'
      });
    }
    
    const users = await User.find().select('-password');
    
    res.json({
      success: true,
      data: users
    });
  } catch (error) {
    console.error('Erro ao buscar usuários:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao buscar usuários',
      error: error.message
    });
  }
});

/**
 * @route PUT /api/users/:id/security
 * @desc Atualiza o score de segurança de um usuário
 * @access Private/Admin
 */
router.put('/:id/security', auth, async (req, res) => {
  try {
    // Verificar se é admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Acesso negado'
      });
    }
    
    const { securityScore, riskLevel } = req.body;
    
    // Atualizar usuário
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuário não encontrado'
      });
    }
    
    // Atualizar campos de segurança
    if (securityScore !== undefined) user.securityScore = securityScore;
    if (riskLevel) user.riskLevel = riskLevel;
    
    await user.save();
    
    res.json({
      success: true,
      message: 'Score de segurança atualizado com sucesso',
      data: {
        id: user.id,
        securityScore: user.securityScore,
        riskLevel: user.riskLevel
      }
    });
  } catch (error) {
    console.error('Erro ao atualizar score de segurança:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao atualizar score de segurança',
      error: error.message
    });
  }
});

module.exports = router;
