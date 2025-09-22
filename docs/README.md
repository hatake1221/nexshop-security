# NexShop Security SDK

Um SDK de segurança para e-commerce que valida autenticação e checkout, detectando comportamentos anômalos e prevenindo fraudes.

## Características

- **Coleta de Device Fingerprint**: Identifica dispositivos únicos através de características do navegador e hardware
- **Análise Comportamental**: Monitora padrões de interação do usuário (cliques, scrolls, movimentos do mouse)
- **Sistema de Pontuação de Risco**: Gera um score de 0 a 100 para classificar o nível de risco
- **Decisão Automatizada**: Classifica transações como seguras, para revisão ou bloqueadas
- **Fácil Integração**: API simples para integração com qualquer plataforma de e-commerce

## Instalação

```bash
npm install nexshop-security-sdk
```

## Uso Básico

### Inicialização

```javascript
import NexShopSecurity from 'nexshop-security-sdk';

// Inicializa o SDK com configurações padrão
const securitySDK = new NexShopSecurity();

// Ou com configurações personalizadas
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

### Validação de Login

```javascript
// No evento de submissão do formulário de login
loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  
  // Inicia o rastreamento do formulário
  securitySDK.startFormTracking();
  
  // Coleta os dados do formulário
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  
  // Valida o evento de login
  const result = await securitySDK.validateLogin(email, {
    loginAttempt: true,
    // Metadados adicionais que você queira enviar
  });
  
  // Verifica o resultado
  if (result.action === 'accept') {
    // Prossegue com o login
    submitLoginToServer(email, password);
  } else if (result.action === 'review') {
    // Adiciona verificação adicional (ex: CAPTCHA, código por SMS)
    showAdditionalVerification();
  } else {
    // Bloqueia o login
    showBlockedMessage();
  }
});
```

### Validação de Checkout

```javascript
// No evento de submissão do formulário de checkout
checkoutForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  
  // Valida o evento de checkout
  const result = await securitySDK.validateCheckout(userId, {
    orderValue: 150.00,
    items: 3,
    // Metadados adicionais que você queira enviar
  });
  
  // Verifica o resultado
  if (result.action === 'accept') {
    // Prossegue com o checkout
    processPayment();
  } else if (result.action === 'review') {
    // Adiciona verificação adicional
    showAdditionalVerification();
  } else {
    // Bloqueia o checkout
    showBlockedMessage();
  }
});
```

### Rastreamento de Navegação

```javascript
// Registra transições de página para análise comportamental
window.addEventListener('popstate', () => {
  securitySDK.recordPageTransition(window.location.href);
});

// Para SPAs, chame manualmente ao mudar de rota
router.afterEach((to) => {
  securitySDK.recordPageTransition(to.fullPath);
});
```

## API Completa

### Classe Principal: NexShopSecurity

#### Construtor

```javascript
new NexShopSecurity(config)
```

**Parâmetros:**
- `config` (opcional): Objeto de configuração
  - `enableBehavioralAnalysis` (boolean): Habilita análise comportamental (padrão: true)
  - `enableDeviceFingerprinting` (boolean): Habilita fingerprinting de dispositivo (padrão: true)
  - `enableGeolocation` (boolean): Habilita coleta de geolocalização (padrão: false)
  - `thresholds` (objeto): Limiares para classificação de risco
    - `review` (number): Score mínimo para revisão (padrão: 31)
    - `block` (number): Score mínimo para bloqueio (padrão: 76)
  - `callbackUrl` (string): URL para envio de eventos de segurança
  - `apiKey` (string): Chave de API para autenticação com o servidor

#### Métodos

##### validateLogin

```javascript
async validateLogin(userId, metadata)
```

Valida um evento de login.

**Parâmetros:**
- `userId` (opcional): ID do usuário tentando fazer login
- `metadata` (opcional): Dados adicionais sobre o evento de login

**Retorno:**
- Objeto `SecurityResult` com o resultado da validação

##### validateCheckout

```javascript
async validateCheckout(userId, metadata)
```

Valida um evento de checkout.

**Parâmetros:**
- `userId` (opcional): ID do usuário realizando o checkout
- `metadata` (opcional): Dados adicionais sobre o evento de checkout

**Retorno:**
- Objeto `SecurityResult` com o resultado da validação

##### startFormTracking

```javascript
startFormTracking()
```

Inicia o rastreamento de preenchimento de formulário.

##### endFormTracking

```javascript
endFormTracking()
```

Finaliza o rastreamento de preenchimento de formulário.

**Retorno:**
- Tempo de preenchimento em milissegundos

##### recordPageTransition

```javascript
recordPageTransition(to)
```

Registra uma transição de página para análise comportamental.

**Parâmetros:**
- `to`: URL da página de destino

### Objetos de Retorno

#### SecurityResult

```javascript
{
  success: boolean,        // true se a ação não for 'block'
  score: number,           // Score de risco (0-100)
  riskLevel: string,       // 'SECURE', 'REVIEW' ou 'BLOCK'
  action: string,          // 'accept', 'review' ou 'block'
  sessionId: string,       // ID da sessão atual
  timestamp: number,       // Timestamp da validação
  message: string          // Mensagem descritiva do resultado
}
```

## Uso Avançado

### Acesso a Componentes Individuais

```javascript
import NexShopSecurity, { DeviceFingerprint, BehavioralTracker, RiskAnalyzer, Types } from 'nexshop-security-sdk';

// Uso direto do coletor de fingerprint
const deviceInfo = DeviceFingerprint.collect();

// Uso direto do rastreador comportamental
const behavioralTracker = new BehavioralTracker();
behavioralTracker.startTracking();
// ...
const behavioralData = behavioralTracker.collect();

// Uso direto do analisador de risco
const riskAnalyzer = new RiskAnalyzer({
  thresholds: { review: 40, block: 80 }
});
const securityScore = riskAnalyzer.analyze(deviceInfo, behavioralData);
```

## Considerações de Segurança

- O SDK opera inteiramente no cliente, o que significa que usuários avançados podem tentar manipular seus resultados
- Para segurança máxima, sempre valide os resultados no servidor quando possível
- Considere implementar medidas adicionais de segurança para transações de alto valor
- Armazene e processe os dados coletados de acordo com as leis de privacidade aplicáveis (LGPD, GDPR, etc.)

## Compatibilidade

- Navegadores modernos: Chrome, Firefox, Safari, Edge
- Internet Explorer 11 não é suportado
- Funciona em dispositivos desktop e móveis

## Licença

MIT
