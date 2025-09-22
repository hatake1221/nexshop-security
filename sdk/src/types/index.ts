export interface DeviceInfo {
  userAgent: string;
  screenResolution: string;
  colorDepth: number;
  timezone: string;
  language: string;
  platform: string;
  plugins?: string[];
  canvas?: string;
  webgl?: string;
  ip?: string;
  location?: GeolocationData;
}

export interface GeolocationData {
  latitude?: number;
  longitude?: number;
  accuracy?: number;
  timestamp: number;
}

export interface BehavioralData {
  mouseMovements: MouseMovement[];
  clicks: ClickEvent[];
  scrolls: ScrollEvent[];
  keystrokes: number;
  formCompletionTime?: number;
  sessionDuration: number;
  pageTransitions: PageTransition[];
}

export interface MouseMovement {
  x: number;
  y: number;
  timestamp: number;
}

export interface ClickEvent {
  x: number;
  y: number;
  target: string;
  timestamp: number;
}

export interface ScrollEvent {
  scrollTop: number;
  scrollHeight: number;
  timestamp: number;
}

export interface PageTransition {
  from: string;
  to: string;
  timestamp: number;
}

export interface SecurityScore {
  score: number;
  riskLevel: RiskLevel;
  factors: RiskFactor[];
  timestamp: number;
}

export enum RiskLevel {
  SECURE = 'SECURE',
  REVIEW = 'REVIEW',
  BLOCK = 'BLOCK'
}

export interface RiskFactor {
  name: string;
  impact: number;
  description: string;
}

export interface SecurityConfig {
  apiKey?: string;
  enableBehavioralAnalysis?: boolean;
  enableDeviceFingerprinting?: boolean;
  enableGeolocation?: boolean;
  thresholds?: {
    review: number;
    block: number;
  };
  callbackUrl?: string;
}

export interface SecurityEvent {
  type: 'login' | 'checkout' | 'registration' | 'transaction';
  userId?: string;
  sessionId: string;
  timestamp: number;
  metadata?: Record<string, any>;
}

export interface SecurityResult {
  success: boolean;
  score: number;
  riskLevel: RiskLevel;
  action: 'accept' | 'review' | 'block';
  sessionId: string;
  timestamp: number;
  message?: string;
}
