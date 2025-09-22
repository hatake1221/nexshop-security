/**
 * Exporta todos os componentes do SDK
 */
import { NexShopSecurity } from './core/nexshop-security';
import { DeviceFingerprint } from './utils/device-fingerprint';
import { BehavioralTracker } from './utils/behavioral-tracker';
import { RiskAnalyzer } from './core/risk-analyzer';
import * as Types from './types';

// Exporta a classe principal
export default NexShopSecurity;

// Exporta componentes individuais para uso avançado
export {
  DeviceFingerprint,
  BehavioralTracker,
  RiskAnalyzer,
  Types
};
