/**
 * Guia de Integração - NexShop Security SDK
 * 
 * Este documento fornece instruções detalhadas para integrar o SDK de segurança
 * NexShop em aplicações de e-commerce.
 */

# Guia de Integração - NexShop Security SDK

## Introdução

O NexShop Security SDK é uma solução de segurança para e-commerce que ajuda a proteger 
contra fraudes e atividades maliciosas durante os processos de login e checkout. 
O SDK utiliza uma combinação de técnicas de fingerprinting de dispositivo e análise 
comportamental para gerar um score de risco que permite tomar decisões automatizadas.

## Pré-requisitos

- Node.js 12.x ou superior
- npm ou yarn
- Aplicação web de e-commerce (JavaScript/TypeScript)

## Instalação

### Via NPM

```bash
npm install nexshop-security-sdk --save
```

### Via Yarn

```bash
yarn add nexshop-security-sdk
```

### Inclusão direta via CDN

```html
<script src="https://cdn.nexshop.com/security-sdk/latest/nexshop-security-sdk.js"></script>
```

## Configuração Inicial

### Importação do SDK

#### Em aplicações JavaScript modernas (ES6+)

```javascript
import NexShopSecurity from 'nexshop-security-sdk';
```

#### Em aplicações que usam CommonJS

```javascript
const NexShopSecurity = require('nexshop-security-sdk').default;
```

#### Via tag script

```html
<script>
  // O SDK estará disponível globalmente como NexShopSecurity
  const securitySDK = new NexShopSecurity();
</script>
```

### Inicialização

O SDK deve ser inicializado o mais cedo possível na carga da página para coletar 
dados comportamentais suficientes:

```javascript
// Configuração básica
const securitySDK = new NexShopSecurity();

// Configuração avançada
const securitySDK = new NexShopSecurity({
  enableBehavioralAnalysis: true,
  enableDeviceFingerprinting: true,
  enableGeolocation: false,
  thresholds: {
    review: 31,  // Score acima de 31 requer revisão
    block: 76    // Score acima de 76 bloqueia automaticamente
  },
  callbackUrl: 'https://api.seusite.com/security-events',
  apiKey: 'sua-api-key'
});
```

## Integração com Fluxo de Login

### Passo 1: Adicionar rastreamento ao formulário de login

```javascript
// Obtenha referência ao formulário de login
const loginForm = document.getElementById('login-form');

// Inicie o rastreamento quando o usuário começar a interagir com o formulário
loginForm.addEventListener('focus', () => {
  securitySDK.startFormTracking();
}, { once: true });
```

### Passo 2: Validar o login na submissão do formulário

```javascript
loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  
  // Obtenha os dados do formulário
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  
  // Valide o evento de login
  const securityResult = await securitySDK.validateLogin(email, {
    // Metadados adicionais que você queira enviar
    loginAttempt: true,
    rememberMe: document.getElementById('remember-me').checked
  });
  
  // Tome uma decisão com base no resultado
  switch (securityResult.action) {
    case 'accept':
      // Prossiga com o login normal
      submitLoginToServer(email, password);
      break;
    
    case 'review':
      // Adicione verificação adicional
      showCaptcha();
      // ou
      sendVerificationCode(email);
      break;
    
    case 'block':
      // Bloqueie o login
      showBlockedMessage();
      // Registre a tentativa bloqueada
      logBlockedAttempt(email, securityResult);
      break;
  }
});
```

## Integração com Fluxo de Checkout

### Passo 1: Adicionar rastreamento ao processo de checkout

```javascript
// Quando o usuário entra na página de checkout
document.addEventListener('DOMContentLoaded', () => {
  if (window.location.pathname.includes('/checkout')) {
    securitySDK.startFormTracking();
  }
});
```

### Passo 2: Validar o checkout na finalização da compra

```javascript
const checkoutForm = document.getElementById('checkout-form');

checkoutForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  
  // Obtenha os dados do pedido
  const orderData = {
    total: calculateTotal(),
    items: getCartItems(),
    shippingAddress: getShippingAddress(),
    paymentMethod: getSelectedPaymentMethod()
  };
  
  // Valide o evento de checkout
  const securityResult = await securitySDK.validateCheckout(
    getCurrentUserId(),
    orderData
  );
  
  // Tome uma decisão com base no resultado
  switch (securityResult.action) {
    case 'accept':
      // Prossiga com o processamento do pagamento
      processPayment(orderData);
      break;
    
    case 'review':
      // Adicione verificação adicional
      showAdditionalVerification();
      // Salve o pedido para revisão manual
      saveOrderForReview(orderData, securityResult);
      break;
    
    case 'block':
      // Bloqueie o checkout
      showBlockedCheckoutMessage();
      // Registre a tentativa bloqueada
      logBlockedCheckout(orderData, securityResult);
      break;
  }
});
```

## Integração com Navegação do Site

Para melhorar a precisão da análise comportamental, é importante rastrear as transições de página:

### Em sites tradicionais (multi-página)

```javascript
// Adicione isso a cada página
document.addEventListener('DOMContentLoaded', () => {
  securitySDK.recordPageTransition(window.location.href);
});
```

### Em Single Page Applications (SPA)

#### React Router

```javascript
// Em um componente de alto nível
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

function SecurityTracker() {
  const location = useLocation();
  
  useEffect(() => {
    securitySDK.recordPageTransition(location.pathname);
  }, [location]);
  
  return null;
}

// Adicione este componente ao seu App
function App() {
  return (
    <Router>
      <SecurityTracker />
      {/* Resto da sua aplicação */}
    </Router>
  );
}
```

#### Vue Router

```javascript
// No arquivo principal
router.afterEach((to) => {
  securitySDK.recordPageTransition(to.fullPath);
});
```

#### Angular Router

```typescript
// Em um serviço ou componente
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

constructor(private router: Router) {
  this.router.events.pipe(
    filter(event => event instanceof NavigationEnd)
  ).subscribe((event: NavigationEnd) => {
    securitySDK.recordPageTransition(event.urlAfterRedirects);
  });
}
```

## Integração com Backend

Para uma segurança mais robusta, é recomendável validar os resultados do SDK no servidor:

### Configuração do Callback URL

```javascript
const securitySDK = new NexShopSecurity({
  callbackUrl: 'https://api.seusite.com/security/validate',
  apiKey: 'sua-api-key-secreta'
});
```

### Implementação do Endpoint no Servidor

```javascript
// Exemplo em Express.js
app.post('/security/validate', (req, res) => {
  const securityData = req.body;
  
  // Verifique a autenticidade da requisição
  if (req.headers['x-api-key'] !== 'sua-api-key-secreta') {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  
  // Processe os dados de segurança
  logSecurityEvent(securityData);
  
  // Opcionalmente, aplique regras adicionais no servidor
  const serverSideDecision = analyzeSecurityData(securityData);
  
  res.json({ received: true, serverDecision: serverSideDecision });
});
```

## Personalização Avançada

### Ajuste dos Limiares de Risco

Você pode ajustar os limiares de risco com base nas necessidades do seu negócio:

```javascript
const securitySDK = new NexShopSecurity({
  thresholds: {
    // Mais permissivo
    review: 50,  // Apenas scores acima de 50 requerem revisão
    block: 85    // Apenas scores muito altos são bloqueados
  }
});
```

### Acesso aos Componentes Individuais

Para casos de uso avançados, você pode acessar os componentes individuais do SDK:

```javascript
import NexShopSecurity, { 
  DeviceFingerprint, 
  BehavioralTracker, 
  RiskAnalyzer 
} from 'nexshop-security-sdk';

// Uso direto do coletor de fingerprint
const deviceInfo = DeviceFingerprint.collect();
console.log('Device fingerprint:', deviceInfo);

// Uso personalizado do rastreador comportamental
const behavioralTracker = new BehavioralTracker();
behavioralTracker.startTracking();
// ... após algum tempo
const behavioralData = behavioralTracker.collect();
console.log('Behavioral data:', behavioralData);
```

## Depuração

Para facilitar a depuração durante o desenvolvimento, você pode habilitar logs detalhados:

```javascript
// Ative o modo de depuração no console do navegador
localStorage.setItem('NEXSHOP_SECURITY_DEBUG', 'true');

// Ou via código
window.NEXSHOP_SECURITY_DEBUG = true;
```

## Considerações de Privacidade

O SDK coleta dados sensíveis sobre o dispositivo e comportamento do usuário. Certifique-se de:

1. Atualizar sua política de privacidade para informar os usuários sobre esta coleta
2. Obter consentimento quando necessário (especialmente para geolocalização)
3. Armazenar e processar os dados de acordo com regulamentações como LGPD e GDPR
4. Implementar medidas de segurança adequadas para proteger os dados coletados

## Suporte

Para obter suporte ou relatar problemas:

- Documentação: https://docs.nexshop.com/security-sdk
- GitHub: https://github.com/nexshop/security-sdk/issues
- Email: support@nexshop.com

## Perguntas Frequentes

### O SDK funciona em aplicativos móveis?

O SDK foi projetado principalmente para aplicações web, mas pode ser usado em webviews dentro de aplicativos móveis. Para aplicativos nativos, recomendamos usar SDKs específicos para cada plataforma.

### Como o SDK afeta o desempenho do site?

O SDK foi otimizado para ter um impacto mínimo no desempenho. A coleta de dados é feita de forma assíncrona e com limitação de taxa para evitar sobrecarga.

### Os dados coletados são enviados para servidores externos?

Por padrão, os dados são processados localmente no navegador do usuário. Apenas se você configurar um `callbackUrl` os dados serão enviados para seu servidor.

### Como posso testar se o SDK está funcionando corretamente?

Você pode usar o modo de depuração para visualizar os dados coletados e as pontuações de risco no console do navegador. Também fornecemos uma ferramenta de teste em nossa documentação online.
