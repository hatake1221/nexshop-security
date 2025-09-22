const mongoose = require('mongoose');

const SecurityEventSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['login', 'checkout', 'registration', 'transaction'],
    required: true
  },
  userId: {
    type: String,
    default: null
  },
  sessionId: {
    type: String,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  score: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  riskLevel: {
    type: String,
    enum: ['SECURE', 'REVIEW', 'BLOCK'],
    required: true
  },
  action: {
    type: String,
    enum: ['accept', 'review', 'block'],
    required: true
  },
  deviceInfo: {
    userAgent: String,
    screenResolution: String,
    colorDepth: Number,
    timezone: String,
    language: String,
    platform: String,
    plugins: [String],
    canvas: String,
    webgl: String,
    ip: String,
    location: {
      latitude: Number,
      longitude: Number,
      accuracy: Number,
      timestamp: Number
    }
  },
  behavioralData: {
    mouseMovementsCount: Number,
    clicksCount: Number,
    scrollsCount: Number,
    keystrokes: Number,
    formCompletionTime: Number,
    sessionDuration: Number,
    pageTransitions: [{
      from: String,
      to: String,
      timestamp: Number
    }]
  },
  riskFactors: [{
    name: String,
    impact: Number,
    description: String
  }],
  metadata: {
    type: Map,
    of: mongoose.Schema.Types.Mixed
  },
  ipAddress: String,
  userAgent: String
});

// Índices para consultas eficientes
SecurityEventSchema.index({ sessionId: 1 });
SecurityEventSchema.index({ userId: 1 });
SecurityEventSchema.index({ timestamp: -1 });
SecurityEventSchema.index({ score: 1 });
SecurityEventSchema.index({ riskLevel: 1 });
SecurityEventSchema.index({ type: 1 });

const SecurityEvent = mongoose.model('SecurityEvent', SecurityEventSchema);

module.exports = SecurityEvent;
