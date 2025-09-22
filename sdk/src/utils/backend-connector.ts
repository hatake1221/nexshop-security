// Modificação do SDK para integração com o backend
class NexShopSecurityBackendConnector {
  private apiUrl: string;
  private token: string | null;

  constructor(apiUrl: string) {
    this.apiUrl = apiUrl || 'http://localhost:5000/api';
    this.token = null;
  }

  // Método para autenticação com o backend
  async authenticate(email: string, password: string) {
    try {
      const response = await fetch(`${this.apiUrl}/users/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();
      
      if (data.success) {
        this.token = data.token;
        return {
          success: true,
          user: data.user
        };
      } else {
        return {
          success: false,
          message: data.message
        };
      }
    } catch (error) {
      console.error('Erro ao autenticar com o backend:', error);
      return {
        success: false,
        message: 'Erro de conexão com o servidor'
      };
    }
  }

  // Método para enviar eventos de segurança para o backend
  async sendSecurityEvent(eventData: any) {
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json'
      };
      
      // Adicionar token de autenticação se disponível
      if (this.token) {
        headers['x-auth-token'] = this.token;
      }
      
      const response = await fetch(`${this.apiUrl}/security/events`, {
        method: 'POST',
        headers,
        body: JSON.stringify(eventData)
      });

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Erro ao enviar evento de segurança:', error);
      return {
        success: false,
        message: 'Erro de conexão com o servidor'
      };
    }
  }

  // Método para obter estatísticas de segurança do backend
  async getSecurityStats(filters: Record<string, string> = {}) {
    try {
      if (!this.token) {
        return {
          success: false,
          message: 'Autenticação necessária'
        };
      }
      
      // Construir query string a partir dos filtros
      const queryParams = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, String(value));
        }
      });
      
      const response = await fetch(`${this.apiUrl}/security/stats?${queryParams.toString()}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': this.token
        }
      });

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Erro ao obter estatísticas de segurança:', error);
      return {
        success: false,
        message: 'Erro de conexão com o servidor'
      };
    }
  }
}

// Exportar a classe para uso no SDK
export default NexShopSecurityBackendConnector;
