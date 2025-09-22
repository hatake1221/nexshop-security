/**
 * Utilitário para coletar dados comportamentais do usuário
 */
import { BehavioralData, MouseMovement, ClickEvent, ScrollEvent, PageTransition } from '../types';

export class BehavioralTracker {
  private mouseMovements: MouseMovement[] = [];
  private clicks: ClickEvent[] = [];
  private scrolls: ScrollEvent[] = [];
  private keystrokes: number = 0;
  private pageTransitions: PageTransition[] = [];
  private sessionStartTime: number;
  private formStartTime?: number;
  private currentPage: string;
  private isTracking: boolean = false;
  private sampleRate: number = 100; // Captura a cada 100ms para evitar excesso de dados
  private lastCaptureTime: number = 0;

  constructor() {
    this.sessionStartTime = Date.now();
    this.currentPage = window.location.href;
    this.setupListeners();
  }

  /**
   * Inicia o rastreamento comportamental
   */
  public startTracking(): void {
    this.isTracking = true;
    this.sessionStartTime = Date.now();
  }

  /**
   * Para o rastreamento comportamental
   */
  public stopTracking(): void {
    this.isTracking = false;
  }

  /**
   * Marca o início do preenchimento de um formulário
   */
  public startFormTracking(): void {
    this.formStartTime = Date.now();
  }

  /**
   * Marca o fim do preenchimento de um formulário e retorna o tempo gasto
   */
  public endFormTracking(): number | undefined {
    if (!this.formStartTime) return undefined;
    
    const formCompletionTime = Date.now() - this.formStartTime;
    this.formStartTime = undefined;
    return formCompletionTime;
  }

  /**
   * Registra uma transição de página
   */
  public recordPageTransition(to: string): void {
    if (!this.isTracking) return;
    
    const transition: PageTransition = {
      from: this.currentPage,
      to,
      timestamp: Date.now()
    };
    
    this.pageTransitions.push(transition);
    this.currentPage = to;
  }

  /**
   * Coleta todos os dados comportamentais
   */
  public collect(): BehavioralData {
    const sessionDuration = Date.now() - this.sessionStartTime;
    
    return {
      mouseMovements: this.mouseMovements,
      clicks: this.clicks,
      scrolls: this.scrolls,
      keystrokes: this.keystrokes,
      formCompletionTime: this.formStartTime ? (Date.now() - this.formStartTime) : undefined,
      sessionDuration,
      pageTransitions: this.pageTransitions
    };
  }

  /**
   * Configura os listeners de eventos
   */
  private setupListeners(): void {
    // Rastreamento de movimento do mouse
    document.addEventListener('mousemove', (e) => {
      if (!this.isTracking) return;
      
      const now = Date.now();
      if (now - this.lastCaptureTime < this.sampleRate) return;
      
      this.lastCaptureTime = now;
      this.mouseMovements.push({
        x: e.clientX,
        y: e.clientY,
        timestamp: now
      });
      
      // Limita o número de movimentos armazenados para evitar uso excessivo de memória
      if (this.mouseMovements.length > 100) {
        this.mouseMovements = this.mouseMovements.slice(-100);
      }
    });

    // Rastreamento de cliques
    document.addEventListener('click', (e) => {
      if (!this.isTracking) return;
      
      const target = e.target as HTMLElement;
      const targetInfo = target ? (target.id || target.tagName || 'unknown') : 'unknown';
      
      this.clicks.push({
        x: e.clientX,
        y: e.clientY,
        target: targetInfo,
        timestamp: Date.now()
      });
      
      // Limita o número de cliques armazenados
      if (this.clicks.length > 50) {
        this.clicks = this.clicks.slice(-50);
      }
    });

    // Rastreamento de scroll
    document.addEventListener('scroll', () => {
      if (!this.isTracking) return;
      
      const now = Date.now();
      if (now - this.lastCaptureTime < this.sampleRate) return;
      
      this.lastCaptureTime = now;
      this.scrolls.push({
        scrollTop: window.scrollY,
        scrollHeight: document.documentElement.scrollHeight,
        timestamp: now
      });
      
      // Limita o número de eventos de scroll armazenados
      if (this.scrolls.length > 50) {
        this.scrolls = this.scrolls.slice(-50);
      }
    });

    // Rastreamento de teclas pressionadas (apenas contagem)
    document.addEventListener('keydown', () => {
      if (!this.isTracking) return;
      this.keystrokes++;
    });
  }
}
