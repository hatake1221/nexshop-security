import { DeviceFingerprint } from '../utils/device-fingerprint';
import { BehavioralTracker } from '../utils/behavioral-tracker';
import { RiskAnalyzer } from './risk-analyzer';
import BackendConnector from '../utils/backend-connector';

export enum RiskLevel {
  SECURE = 'SECURE',
  REVIEW = 'REVIEW',
  BLOCK = 'BLOCK'
}

export enum ActionType {
  ACCEPT = 'accept',
  REVIEW = 'review',
  BLOCK = 'block'
}

export interface SecurityConfig {
  callbackUrl?: string;
  backendApiUrl?: string;
  enableBackendSync?: boolean;
  sessionId?: string;
  userId?: string;
  debug?: boolean;
}

export class NexShopSecurity {
  private behavioralTracker: BehavioralTracker;
  private riskAnalyzer: RiskAnalyzer;
  private backendConnector: BackendConnector | null = null;
  private config: SecurityConfig;
  public deviceInfo: any;
  
  constructor(config: SecurityConfig = {}) {
    this.config = {
      callbackUrl: undefined,
      backendApiUrl: 'http://localhost:5000/api',
      enableBackendSync: false,
      sessionId: this.generateSessionId(),
      userId: undefined,
      debug: false,
      ...config
    };
    
    this.deviceInfo = DeviceFingerprint.collect();
    this.behavioralTracker = new BehavioralTracker();
    this.riskAnalyzer = new RiskAnalyzer(this.config);
    
    // Inicializar o conector de backend se habilitado
    if (this.config.enableBackendSync && this.config.backendApiUrl) {
      this.backendConnector = new BackendConnector(this.config.backendApiUrl);
    }
    
    // Iniciar rastreamento comportamental
    this.behavioralTracker.startTracking();
    
    if (this.config.debug) {
      console.log('NexShop Security SDK inicializado', {
        config: this.config,
        deviceInfo: this.deviceInfo
      });
    }
  }
  
  /**
   * Gera um ID de sessão único
   */
  private generateSessionId(): string {
    return 'nexshop_' + Math.random().toString(36).substring(2, 15) + 
           Math.random().toString(36).substring(2, 15);
  }
  
  /**
   * Define o ID do usuário para a sessão atual
   */
  public setUserId(userId: string): void {
    this.config.userId = userId;
  }
  
  /**
   * Valida a autenticação do usuário
   */
  public async validateAuthentication(): Promise<{
    score: number;
    riskLevel: RiskLevel;
    action: ActionType;
    riskFactors: Array<{name: string, impact: number, description: string}>;
  }> {
    // Coletar dados comportamentais
    const behavioralData = this.behavioralTracker.collect();
    
    // Analisar risco
    const analysisResult = this.riskAnalyzer.analyze(this.deviceInfo, behavioralData);
    
    // Determinar ação
    let action: ActionType = ActionType.ACCEPT;
    if (analysisResult.riskLevel === RiskLevel.BLOCK) action = ActionType.BLOCK;
    else if (analysisResult.riskLevel === RiskLevel.REVIEW) action = ActionType.REVIEW;
    
    // Enviar dados para o backend se habilitado
    if (this.config.enableBackendSync && this.backendConnector) {
      this.sendDataToBackend('login', analysisResult);
    }
    // Ou enviar para callback URL se configurado
    else if (this.config.callbackUrl) {
      this.sendDataToServer('login', analysisResult);
    }
    
    if (this.config.debug) {
      console.log('Validação de autenticação:', analysisResult);
    }
    
    return {
      score: analysisResult.score,
      riskLevel: analysisResult.riskLevel,
      action,
      riskFactors: analysisResult.factors
    };
  }
  
  /**
   * Valida uma transação de checkout
   */
  public async validateCheckout(transactionData: any = {}): Promise<{
    score: number;
    riskLevel: RiskLevel;
    action: ActionType;
    riskFactors: Array<{name: string, impact: number, description: string}>;
  }> {
    // Coletar dados comportamentais
    const behavioralData = this.behavioralTracker.collect();
    
    // Analisar risco
    const analysisResult = this.riskAnalyzer.analyze(
      this.deviceInfo, 
      behavioralData
    );
    
    // Determinar ação
    let action: ActionType = ActionType.ACCEPT;
    if (analysisResult.riskLevel === RiskLevel.BLOCK) action = ActionType.BLOCK;
    else if (analysisResult.riskLevel === RiskLevel.REVIEW) action = ActionType.REVIEW;
    
    // Enviar dados para o backend se habilitado
    if (this.config.enableBackendSync && this.backendConnector) {
      this.sendDataToBackend('checkout', analysisResult);
    }
    // Ou enviar para callback URL se configurado
    else if (this.config.callbackUrl) {
      this.sendDataToServer('checkout', analysisResult);
    }
    
    if (this.config.debug) {
      console.log('Validação de checkout:', analysisResult);
    }
    
    return {
      score: analysisResult.score,
      riskLevel: analysisResult.riskLevel,
      action,
      riskFactors: analysisResult.factors
    };
  }
  
  /**
   * Envia dados para o servidor de callback
   */
  private async sendDataToServer(type: string, analysisResult: any): Promise<void> {
    if (!this.config.callbackUrl) return;
    
    try {
      const response = await fetch(this.config.callbackUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          type,
          sessionId: this.config.sessionId,
          userId: this.config.userId,
          timestamp: new Date().toISOString(),
          deviceInfo: this.deviceInfo,
          behavioralData: this.behavioralTracker.collect(),
          analysisResult
        })
      });
      
      if (this.config.debug) {
        console.log('Dados enviados para o servidor:', response.status);
      }
    } catch (error) {
      console.error('Erro ao enviar dados para o servidor:', error);
    }
  }
  
  /**
   * Envia dados para o backend
   */
  private async sendDataToBackend(type: string, analysisResult: any): Promise<void> {
    if (!this.backendConnector) return;
    
    try {
      const eventData = {
        type,
        userId: this.config.userId,
        sessionId: this.config.sessionId,
        score: analysisResult.score,
        riskLevel: analysisResult.riskLevel,
        action: analysisResult.action,
        deviceInfo: this.deviceInfo,
        behavioralData: this.behavioralTracker.collect(),
        riskFactors: analysisResult.riskFactors,
        metadata: {
          userAgent: navigator.userAgent,
          url: window.location.href
        }
      };
      
      const result = await this.backendConnector.sendSecurityEvent(eventData);
      
      if (this.config.debug) {
        console.log('Dados enviados para o backend:', result);
      }
    } catch (error) {
      console.error('Erro ao enviar dados para o backend:', error);
    }
  }
  
  /**
   * Autentica com o backend
   */
  public async authenticateWithBackend(email: string, password: string): Promise<any> {
    if (!this.backendConnector) {
      return {
        success: false,
        message: 'Backend não configurado'
      };
    }
    
    try {
      const result = await this.backendConnector.authenticate(email, password);
      
      if (result.success && result.user) {
        this.setUserId(result.user.id);
      }
      
      return result;
    } catch (error) {
      console.error('Erro ao autenticar com o backend:', error);
      return {
        success: false,
        message: 'Erro ao autenticar com o backend'
      };
    }
  }
  
  /**
   * Obtém estatísticas de segurança do backend
   */
  public async getSecurityStats(filters: any = {}): Promise<any> {
    if (!this.backendConnector) {
      return {
        success: false,
        message: 'Backend não configurado'
      };
    }
    
    try {
      return await this.backendConnector.getSecurityStats(filters);
    } catch (error) {
      console.error('Erro ao obter estatísticas de segurança:', error);
      return {
        success: false,
        message: 'Erro ao obter estatísticas de segurança'
      };
    }
  }
}
