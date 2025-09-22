/**
 * Analisador de risco que calcula o score de segurança com base nos dados coletados
 */
import { DeviceInfo, BehavioralData, SecurityScore, RiskLevel, RiskFactor, SecurityConfig } from '../types';

export class RiskAnalyzer {
  private config: SecurityConfig;
  
  constructor(config: SecurityConfig) {
    this.config = {
      ...config,
      thresholds: config.thresholds || {
        review: 31,
        block: 76
      }
    };
  }

  /**
   * Analisa os dados coletados e retorna um score de segurança
   */
  public analyze(deviceInfo: DeviceInfo, behavioralData: BehavioralData): SecurityScore {
    const factors: RiskFactor[] = [];
    let totalScore = 0;
    
    // Análise de fingerprint do dispositivo
    if (this.config.enableDeviceFingerprinting !== false) {
      const deviceFactors = this.analyzeDeviceInfo(deviceInfo);
      factors.push(...deviceFactors);
      
      // Soma o impacto de cada fator
      deviceFactors.forEach(factor => {
        totalScore += factor.impact;
      });
    }
    
    // Análise comportamental
    if (this.config.enableBehavioralAnalysis !== false) {
      const behavioralFactors = this.analyzeBehavioralData(behavioralData);
      factors.push(...behavioralFactors);
      
      // Soma o impacto de cada fator
      behavioralFactors.forEach(factor => {
        totalScore += factor.impact;
      });
    }
    
    // Limita o score entre 0 e 100
    totalScore = Math.max(0, Math.min(100, totalScore));
    
    // Determina o nível de risco com base no score
    const riskLevel = this.determineRiskLevel(totalScore);
    
    return {
      score: totalScore,
      riskLevel,
      factors,
      timestamp: Date.now()
    };
  }
  
  /**
   * Determina o nível de risco com base no score
   */
  private determineRiskLevel(score: number): RiskLevel {
    const { thresholds } = this.config;
    
    if (score >= thresholds!.block) {
      return RiskLevel.BLOCK;
    } else if (score >= thresholds!.review) {
      return RiskLevel.REVIEW;
    } else {
      return RiskLevel.SECURE;
    }
  }
  
  /**
   * Analisa as informações do dispositivo para identificar fatores de risco
   */
  private analyzeDeviceInfo(deviceInfo: DeviceInfo): RiskFactor[] {
    const factors: RiskFactor[] = [];
    
    // Verifica se o user agent parece suspeito (muito curto ou contém strings suspeitas)
    if (deviceInfo.userAgent.length < 40 || 
        deviceInfo.userAgent.includes('bot') || 
        deviceInfo.userAgent.includes('crawl')) {
      factors.push({
        name: 'user_agent_suspicious',
        impact: 15,
        description: 'User agent parece suspeito ou automatizado'
      });
    }
    
    // Verifica se a resolução de tela é muito baixa (possível emulador ou dispositivo virtual)
    const [width, height] = deviceInfo.screenResolution.split('x').map(Number);
    if (width < 800 || height < 600) {
      factors.push({
        name: 'screen_resolution_low',
        impact: 10,
        description: 'Resolução de tela muito baixa, possível emulador'
      });
    }
    
    // Verifica se o canvas fingerprint está vazio (possível bloqueio de fingerprinting)
    if (!deviceInfo.canvas) {
      factors.push({
        name: 'canvas_fingerprint_blocked',
        impact: 20,
        description: 'Canvas fingerprint bloqueado ou indisponível'
      });
    }
    
    // Verifica se o WebGL fingerprint está vazio (possível bloqueio de fingerprinting)
    if (!deviceInfo.webgl) {
      factors.push({
        name: 'webgl_fingerprint_blocked',
        impact: 15,
        description: 'WebGL fingerprint bloqueado ou indisponível'
      });
    }
    
    // Verifica se há plugins no navegador (navegadores automatizados geralmente não têm plugins)
    if (!deviceInfo.plugins || deviceInfo.plugins.length === 0) {
      factors.push({
        name: 'no_browser_plugins',
        impact: 10,
        description: 'Nenhum plugin de navegador detectado'
      });
    }
    
    return factors;
  }
  
  /**
   * Analisa os dados comportamentais para identificar fatores de risco
   */
  private analyzeBehavioralData(behavioralData: BehavioralData): RiskFactor[] {
    const factors: RiskFactor[] = [];
    
    // Verifica se há poucos movimentos de mouse (possível bot ou automação)
    if (behavioralData.mouseMovements.length < 5) {
      factors.push({
        name: 'few_mouse_movements',
        impact: 20,
        description: 'Poucos movimentos de mouse detectados'
      });
    }
    
    // Verifica se há poucos cliques (possível bot ou automação)
    if (behavioralData.clicks.length < 2) {
      factors.push({
        name: 'few_clicks',
        impact: 15,
        description: 'Poucos cliques detectados'
      });
    }
    
    // Verifica se há poucos eventos de scroll (possível bot ou automação)
    if (behavioralData.scrolls.length < 2) {
      factors.push({
        name: 'few_scrolls',
        impact: 10,
        description: 'Poucos eventos de scroll detectados'
      });
    }
    
    // Verifica se há poucas teclas pressionadas (possível bot ou automação)
    if (behavioralData.keystrokes < 5) {
      factors.push({
        name: 'few_keystrokes',
        impact: 15,
        description: 'Poucas teclas pressionadas'
      });
    }
    
    // Verifica se o tempo de preenchimento de formulário é muito rápido (possível automação)
    if (behavioralData.formCompletionTime !== undefined && behavioralData.formCompletionTime < 1000) {
      factors.push({
        name: 'form_completion_too_fast',
        impact: 25,
        description: 'Preenchimento de formulário muito rápido'
      });
    }
    
    // Verifica se a sessão é muito curta (possível bot ou automação)
    if (behavioralData.sessionDuration < 5000) {
      factors.push({
        name: 'short_session',
        impact: 15,
        description: 'Sessão muito curta'
      });
    }
    
    // Analisa padrões de movimento do mouse (linearidade, velocidade constante)
    if (behavioralData.mouseMovements.length >= 10) {
      const isLinear = this.checkMouseMovementLinearity(behavioralData.mouseMovements);
      const hasConstantSpeed = this.checkMouseMovementConstantSpeed(behavioralData.mouseMovements);
      
      if (isLinear) {
        factors.push({
          name: 'linear_mouse_movement',
          impact: 20,
          description: 'Movimento de mouse excessivamente linear'
        });
      }
      
      if (hasConstantSpeed) {
        factors.push({
          name: 'constant_mouse_speed',
          impact: 15,
          description: 'Velocidade de mouse constante'
        });
      }
    }
    
    return factors;
  }
  
  /**
   * Verifica se os movimentos do mouse são excessivamente lineares (possível automação)
   */
  private checkMouseMovementLinearity(movements: BehavioralData['mouseMovements']): boolean {
    // Implementação simplificada: verifica se os pontos estão aproximadamente em linha reta
    if (movements.length < 10) return false;
    
    let linearCount = 0;
    
    for (let i = 2; i < movements.length; i++) {
      const p1 = movements[i-2];
      const p2 = movements[i-1];
      const p3 = movements[i];
      
      // Calcula a inclinação entre os pontos
      const slope1 = (p2.y - p1.y) / (p2.x - p1.x || 0.001);
      const slope2 = (p3.y - p2.y) / (p3.x - p2.x || 0.001);
      
      // Se as inclinações são muito próximas, o movimento é linear
      if (Math.abs(slope1 - slope2) < 0.1) {
        linearCount++;
      }
    }
    
    // Se mais de 70% dos movimentos são lineares, considera suspeito
    return linearCount > (movements.length - 2) * 0.7;
  }
  
  /**
   * Verifica se a velocidade do mouse é constante (possível automação)
   */
  private checkMouseMovementConstantSpeed(movements: BehavioralData['mouseMovements']): boolean {
    if (movements.length < 10) return false;
    
    const speeds: number[] = [];
    
    for (let i = 1; i < movements.length; i++) {
      const p1 = movements[i-1];
      const p2 = movements[i];
      
      // Calcula a distância entre os pontos
      const distance = Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
      
      // Calcula o tempo entre os pontos
      const time = p2.timestamp - p1.timestamp;
      
      // Calcula a velocidade
      const speed = distance / (time || 1);
      
      speeds.push(speed);
    }
    
    // Calcula o desvio padrão das velocidades
    const avg = speeds.reduce((sum, speed) => sum + speed, 0) / speeds.length;
    const variance = speeds.reduce((sum, speed) => sum + Math.pow(speed - avg, 2), 0) / speeds.length;
    const stdDev = Math.sqrt(variance);
    
    // Se o desvio padrão é muito baixo, a velocidade é constante
    return stdDev / avg < 0.2;
  }
}
