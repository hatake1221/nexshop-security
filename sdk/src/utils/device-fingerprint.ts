/**
 * Utilitário para coletar informações do dispositivo para fingerprinting
 */
import { DeviceInfo } from '../types';

export class DeviceFingerprint {
  /**
   * Coleta informações do dispositivo para fingerprinting
   */
  public static collect(): DeviceInfo {
    const deviceInfo: DeviceInfo = {
      userAgent: navigator.userAgent,
      screenResolution: `${window.screen.width}x${window.screen.height}`,
      colorDepth: window.screen.colorDepth,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      language: navigator.language,
      platform: navigator.platform,
      plugins: this.getPlugins(),
      canvas: this.getCanvasFingerprint(),
      webgl: this.getWebGLFingerprint()
    };

    return deviceInfo;
  }

  /**
   * Coleta informações sobre plugins do navegador
   */
  private static getPlugins(): string[] {
    const plugins: string[] = [];
    
    if (navigator.plugins) {
      for (let i = 0; i < navigator.plugins.length; i++) {
        const plugin = navigator.plugins[i];
        plugins.push(plugin.name);
      }
    }
    
    return plugins;
  }

  /**
   * Gera fingerprint baseado em renderização de canvas
   */
  private static getCanvasFingerprint(): string {
    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      if (!ctx) return '';
      
      // Configuração do canvas
      canvas.width = 200;
      canvas.height = 50;
      
      // Texto com diferentes fontes e cores
      ctx.textBaseline = 'top';
      ctx.font = '14px Arial';
      ctx.fillStyle = '#F60';
      ctx.fillRect(125, 1, 62, 20);
      ctx.fillStyle = '#069';
      ctx.fillText('NexShopSecurity', 2, 15);
      ctx.fillStyle = 'rgba(102, 204, 0, 0.7)';
      ctx.fillText('NexShopSecurity', 4, 17);
      
      // Retorna o dado do canvas como string
      return canvas.toDataURL().replace('data:image/png;base64,', '').substring(0, 32);
    } catch (e) {
      return '';
    }
  }

  /**
   * Gera fingerprint baseado em WebGL
   */
  private static getWebGLFingerprint(): string {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      
      if (!gl) return '';
      
      // Corrigindo o tipo para WebGLRenderingContext
      const webglContext = gl as WebGLRenderingContext;
      
      // Verificar se a extensão está disponível
      const debugInfo = webglContext.getExtension('WEBGL_debug_renderer_info');
      if (!debugInfo) return '';
      
      // Obter informações do vendor e renderer
      const vendor = webglContext.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL);
      const renderer = webglContext.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
      
      return `${vendor}-${renderer}`.substring(0, 32);
    } catch (e) {
      return '';
    }
  }
}
