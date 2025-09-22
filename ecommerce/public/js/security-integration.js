// Função para exibir popup de bloqueio (global)
function showBlockPopup(result) {
  // Criar overlay
  const overlay = document.createElement('div');
  overlay.id = 'security-block-overlay';
  overlay.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.8);
    z-index: 10000;
    display: flex;
    justify-content: center;
    align-items: center;
  `;

  // Construir lista de motivos de bloqueio
  let reasonsHtml = '';
  if (result.riskFactors && result.riskFactors.length > 0) {
    reasonsHtml = '<ul style="text-align: left; margin: 20px 0;">';
    result.riskFactors.forEach(factor => {
      reasonsHtml += `<li style="margin: 10px 0; padding: 10px; background: #f8f9fa; border-left: 4px solid #dc3545; border-radius: 4px;">
        <strong>${factor.description}</strong>
        <br><small style="color: #666;">Impacto: ${factor.impact} pontos</small>
      </li>`;
    });
    reasonsHtml += '</ul>';
  }

  // Criar popup
  const popup = document.createElement('div');
  popup.style.cssText = `
    background: white;
    padding: 30px;
    border-radius: 10px;
    max-width: 500px;
    width: 90%;
    text-align: center;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
    animation: popupSlideIn 0.3s ease-out;
  `;

  popup.innerHTML = `
    <div style="color: #dc3545; font-size: 48px; margin-bottom: 20px;">🚫</div>
    <h2 style="color: #dc3545; margin-bottom: 20px;">Acesso Bloqueado</h2>
    <p style="font-size: 18px; margin-bottom: 20px; color: #333;">
      Sua atividade foi identificada como suspeita pelo nosso sistema de segurança.
    </p>
    <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
      <h4 style="color: #dc3545; margin-bottom: 15px;">Motivos do Bloqueio:</h4>
      ${reasonsHtml}
    </div>
    <div style="background: #fff3cd; padding: 15px; border-radius: 8px; margin: 20px 0; border: 1px solid #ffeaa7;">
      <strong>Score de Risco:</strong> ${Math.round(result.score)}/100
      <br><small>Score acima de 75 indica atividade suspeita</small>
    </div>
    <button onclick="closeBlockPopup()" style="
      background: #dc3545;
      color: white;
      border: none;
      padding: 12px 30px;
      border-radius: 5px;
      font-size: 16px;
      cursor: pointer;
      margin-top: 20px;
    ">Entendi</button>
  `;

  // Adicionar animação CSS
  const style = document.createElement('style');
  style.textContent = `
    @keyframes popupSlideIn {
      from {
        opacity: 0;
        transform: scale(0.8) translateY(-50px);
      }
      to {
        opacity: 1;
        transform: scale(1) translateY(0);
      }
    }
  `;
  document.head.appendChild(style);

  overlay.appendChild(popup);
  document.body.appendChild(overlay);

  // Função para fechar popup
  window.closeBlockPopup = function() {
    document.body.removeChild(overlay);
    document.head.removeChild(style);
  };

  // Fechar ao clicar no overlay
  overlay.addEventListener('click', function(e) {
    if (e.target === overlay) {
      window.closeBlockPopup();
    }
  });
}

// Função para exibir resultado da validação de segurança
function displaySecurityResult(result) {
  const securityResultElement = document.getElementById('security-result');
  if (!securityResultElement) return;

  let statusClass = '';
  let statusText = '';

  switch (result.riskLevel) {
    case 'SECURE':
      statusClass = 'security-success';
      statusText = 'Seguro';
      break;
    case 'REVIEW':
      statusClass = 'security-warning';
      statusText = 'Requer revisão';
      break;
    case 'BLOCK':
      statusClass = 'security-danger';
      statusText = 'Bloqueado';
      break;
  }

  // Construir lista de fatores de risco
  let riskFactorsHtml = '';
  if (result.riskFactors && result.riskFactors.length > 0) {
    riskFactorsHtml = '<ul class="risk-factors">';
    result.riskFactors.forEach(factor => {
      riskFactorsHtml += `<li>${factor.name} (impacto: ${factor.impact})</li>`;
    });
    riskFactorsHtml += '</ul>';
  }

  // Exibir resultado
  securityResultElement.innerHTML = `
    <div class="security-result ${statusClass}">
      <h3>Análise de Segurança</h3>
      <div class="security-score">
        <span class="score-value">${Math.round(result.score)}</span>
        <span class="score-label">Score de Risco</span>
      </div>
      <div class="security-status">
        <strong>Status:</strong> ${statusText}
      </div>
      ${riskFactorsHtml}
    </div>
  `;

  securityResultElement.style.display = 'block';
}

// Integração do SDK com o backend
document.addEventListener('DOMContentLoaded', function() {
  console.log('DOM carregado, inicializando SDK...');
  
  // Configuração do SDK com suporte ao backend
  const securitySDK = new NexShopSecurity({
    enableBackendSync: true,
    backendApiUrl: 'http://localhost:5000/api',
    debug: true,
    sessionId: localStorage.getItem('sessionId') || undefined
  });

  // Armazenar o sessionId para uso futuro
  localStorage.setItem('sessionId', securitySDK.config.sessionId);

  // Integração com o formulário de login
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', async function(e) {
      e.preventDefault();

      // Validar segurança antes de enviar o formulário
      const result = await securitySDK.validateAuthentication();
      displaySecurityResult(result);

      // Se o nível de risco for BLOCK, mostrar popup e impedir o login
      if (result.riskLevel === 'BLOCK') {
        showBlockPopup(result);
        return;
      }

      // Autenticar com o backend se o risco for aceitável
      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;

      try {
        const authResult = await securitySDK.authenticateWithBackend(email, password);
        
        if (authResult.success) {
          // Armazenar token e redirecionar
          localStorage.setItem('authToken', authResult.token);
          window.location.href = '/dashboard';
        } else {
          alert('Erro na autenticação: ' + authResult.message);
        }
      } catch (error) {
        console.error('Erro na autenticação:', error);
        alert('Erro na autenticação: ' + error.message);
      }
    });
  }

  // Integração com o formulário de checkout
  const checkoutForm = document.getElementById('checkout-form');
  if (checkoutForm) {
    checkoutForm.addEventListener('submit', async function(e) {
      e.preventDefault();

      // Coletar dados da transação
      const transactionData = {
        amount: parseFloat(document.getElementById('total').textContent.replace('R$ ', '').replace(',', '.')),
        currency: 'BRL',
        paymentMethod: document.querySelector('input[name="payment"]:checked')?.value || 'credit_card',
        billingAddress: {
          street: document.getElementById('street').value,
          city: document.getElementById('city').value,
          state: document.getElementById('state').value,
          zip: document.getElementById('zip').value
        }
      };

      // Validar segurança antes de enviar o formulário
      const result = await securitySDK.validateCheckout(transactionData);
      displaySecurityResult(result);

      // Se o nível de risco for BLOCK, mostrar popup e impedir o checkout
      if (result.riskLevel === 'BLOCK') {
        showBlockPopup(result);
        return;
      }

      // Se o risco for aceitável, enviar o formulário
      if (result.riskLevel === 'SECURE' || confirm('Esta transação apresenta algum risco. Deseja continuar mesmo assim?')) {
        checkoutForm.submit();
      }
    });
  }
});

// Função para configurar botão de teste (executada após DOM carregar)
function setupTestButton() {
  console.log('Configurando botão de teste...');
  const testBlockBtn = document.getElementById('test-block-btn');
  console.log('Botão encontrado:', testBlockBtn);
  
  if (testBlockBtn) {
    console.log('Adicionando event listener ao botão de teste');
    testBlockBtn.addEventListener('click', async function() {
      console.log('Botão de teste clicado!');
      
      // Simular resultado de bloqueio com motivos reais
      const mockBlockResult = {
        score: 87,
        riskLevel: 'BLOCK',
        action: 'block',
        type: 'login',
        userId: 'test-user-' + Date.now(),
        sessionId: 'test-session-' + Date.now(),
        timestamp: new Date().toISOString(),
        riskFactors: [
          {
            name: 'user_agent_suspicious',
            impact: 15,
            description: 'User agent parece suspeito ou automatizado'
          },
          {
            name: 'screen_resolution_low',
            impact: 10,
            description: 'Resolução de tela muito baixa, possível emulador'
          },
          {
            name: 'few_mouse_movements',
            impact: 20,
            description: 'Poucos movimentos de mouse detectados'
          },
          {
            name: 'form_completion_too_fast',
            impact: 25,
            description: 'Preenchimento de formulário muito rápido'
          },
          {
            name: 'canvas_fingerprint_blocked',
            impact: 20,
            description: 'Canvas fingerprint bloqueado ou indisponível'
          }
        ],
        deviceInfo: {
          userAgent: navigator.userAgent,
          screenResolution: screen.width + 'x' + screen.height,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          language: navigator.language,
          platform: navigator.platform
        },
        behavioralData: {
          mouseMovementsCount: 5,
          clicksCount: 2,
          scrollsCount: 1,
          keystrokes: 8,
          formCompletionTime: 800,
          sessionDuration: 3000
        },
        metadata: {
          ip: '127.0.0.1',
          location: 'Teste Local',
          testEvent: true
        }
      };
      
      // Enviar evento para o backend
      try {
        console.log('Enviando evento de teste para o backend...');
        const response = await fetch('http://localhost:5000/api/security/events', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(mockBlockResult)
        });
        
        if (response.ok) {
          console.log('✅ Evento de teste enviado com sucesso para o dashboard!');
          const result = await response.json();
          console.log('Resposta do backend:', result);
        } else {
          console.error('❌ Erro ao enviar evento:', response.status);
        }
      } catch (error) {
        console.error('❌ Erro na requisição:', error);
      }
      
      // Mostrar popup
      showBlockPopup(mockBlockResult);
    });
  } else {
    console.log('Botão não encontrado, tentando novamente em 100ms...');
    setTimeout(setupTestButton, 100);
  }
}

// Configurar botão quando a página carregar
document.addEventListener('DOMContentLoaded', setupTestButton);

// Também tentar configurar imediatamente (caso o DOM já esteja carregado)
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', setupTestButton);
} else {
  setupTestButton();
}