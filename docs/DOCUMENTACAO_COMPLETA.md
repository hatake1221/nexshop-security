# Documentação Completa do Projeto NexShop Security

## Visão Geral

O NexShop Security é uma solução completa de segurança para e-commerce que inclui:

1. **SDK de Segurança**: Biblioteca JavaScript que coleta dados de dispositivo, comportamento do usuário e gera scores de risco
2. **Site de E-commerce**: Demonstração funcional para testar o SDK
3. **Backend**: API RESTful para armazenamento e análise de dados de segurança
4. **Dashboard**: Interface de visualização e análise de dados de segurança

Esta solução permite validar autenticação e checkout em e-commerce, detectando comportamentos anômalos e tomando decisões automatizadas com base em scores de risco.

## Arquitetura do Sistema

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│             │     │             │     │             │     │             │
│   Usuário   │────▶│  E-commerce │────▶│   Backend   │◀───▶│  Dashboard  │
│             │     │  + SDK      │     │             │     │             │
└─────────────┘     └─────────────┘     └─────────────┘     └─────────────┘
```

### Fluxo de Funcionamento

1. O usuário acessa o site de e-commerce
2. O SDK coleta dados do dispositivo e comportamento do usuário
3. Durante o login e checkout, o SDK analisa os dados e gera um score de risco
4. Com base no score, a ação é classificada como:
   - **0-30**: Seguro (aceitar automaticamente)
   - **31-75**: Revisar (requer verificação adicional)
   - **76-100**: Bloquear (transação suspeita)
5. Os dados são enviados para o backend para armazenamento
6. O dashboard permite visualizar e analisar os dados coletados

## 1. SDK de Segurança

### Funcionalidades

- Coleta de device fingerprint (navegador, sistema operacional, resolução de tela)
- Rastreamento de comportamento do usuário (movimentos do mouse, cliques, tempo)
- Análise de risco baseada em múltiplos fatores
- Geração de score de risco (0-100)
- Decisão automatizada (aceitar, revisar, bloquear)
- Integração com backend para armazenamento de dados

### Instalação

```html
<!-- Adicione o SDK ao seu site -->
<script src="nexshop-security-sdk.js"></script>
```

### Uso Básico

```javascript
// Inicializar o SDK
const securitySDK = new NexShopSecurity({
  enableBackendSync: true,
  backendApiUrl: 'http://seu-backend.com/api'
});

// Validar autenticação
const loginResult = await securitySDK.validateAuthentication();
console.log('Score de risco:', loginResult.score);
console.log('Nível de risco:', loginResult.riskLevel);
console.log('Ação recomendada:', loginResult.action);

// Validar checkout
const checkoutResult = await securitySDK.validateCheckout({
  amount: 1299.99,
  items: 3
});
console.log('Score de risco:', checkoutResult.score);
```

### Configurações Avançadas

```javascript
const securitySDK = new NexShopSecurity({
  enableBackendSync: true,
  backendApiUrl: 'http://seu-backend.com/api',
  sessionId: 'session-123',
  userId: 'user-456',
  debug: true
});
```

## 2. Site de E-commerce

O site de e-commerce de demonstração é uma aplicação Node.js com Express e EJS que simula um e-commerce completo.

### Funcionalidades

- Catálogo de produtos
- Carrinho de compras
- Sistema de login/registro
- Checkout com validação de segurança
- Integração com o SDK de segurança

### Estrutura de Diretórios

```
ecommerce/
├── app.js                 # Arquivo principal
├── package.json           # Dependências
├── public/                # Arquivos estáticos
│   ├── css/               # Estilos
│   ├── js/                # Scripts
│   │   ├── nexshop-security-sdk.js  # SDK compilado
│   │   └── security-integration.js  # Integração com o SDK
│   └── images/            # Imagens
└── views/                 # Templates EJS
    ├── pages/             # Páginas
    └── partials/          # Componentes reutilizáveis
```

### Execução

```bash
cd ecommerce
npm install
npm start
```

O site estará disponível em `http://localhost:3000`.

## 3. Backend

O backend é uma API RESTful construída com Node.js, Express e MongoDB que armazena e processa os dados de segurança.

### Funcionalidades

- Armazenamento de eventos de segurança
- Autenticação de usuários com JWT
- Análise de dados e estatísticas
- Geração de alertas de segurança
- API para o dashboard

### Estrutura de Diretórios

```
backend/
├── src/
│   ├── server.js          # Arquivo principal
│   ├── controllers/       # Controladores
│   ├── models/            # Modelos de dados
│   ├── routes/            # Rotas da API
│   ├── middleware/        # Middlewares
│   ├── config/            # Configurações
│   └── utils/             # Utilitários
├── package.json           # Dependências
└── .env                   # Variáveis de ambiente
```

### Endpoints da API

#### Autenticação

- `POST /api/users/register` - Registrar novo usuário
- `POST /api/users/login` - Login de usuário
- `GET /api/users/me` - Obter dados do usuário atual

#### Eventos de Segurança

- `POST /api/security/events` - Registrar novo evento
- `GET /api/security/events` - Listar eventos (com filtros)
- `GET /api/security/events/:id` - Obter detalhes de um evento
- `GET /api/security/stats` - Obter estatísticas de segurança

#### Dashboard

- `GET /api/dashboard/summary` - Resumo do dashboard
- `GET /api/dashboard/trends` - Tendências de eventos
- `GET /api/dashboard/alerts` - Alertas de segurança

### Execução

```bash
cd backend
npm install
npm start
```

O backend estará disponível em `http://localhost:5000`.

## 4. Dashboard

O dashboard é uma aplicação React que permite visualizar e analisar os dados de segurança coletados pelo SDK.

### Funcionalidades

- Visão geral de segurança com gráficos e estatísticas
- Listagem e filtragem de eventos de segurança
- Visualização detalhada de cada evento
- Alertas de atividades suspeitas
- Autenticação de usuários

### Estrutura de Diretórios

```
dashboard/
├── public/                # Arquivos estáticos
├── src/                   # Código-fonte
│   ├── components/        # Componentes React
│   ├── pages/             # Páginas
│   ├── utils/             # Utilitários
│   ├── App.js             # Componente principal
│   └── index.js           # Ponto de entrada
└── package.json           # Dependências
```

### Páginas Principais

- **Dashboard**: Visão geral com gráficos e estatísticas
- **Eventos de Segurança**: Lista de eventos com filtros
- **Detalhes do Evento**: Informações detalhadas sobre um evento
- **Alertas**: Alertas de segurança e atividades suspeitas
- **Usuários**: Gerenciamento de usuários
- **Configurações**: Configurações do sistema

### Execução

```bash
cd dashboard
npm install
npm start
```

O dashboard estará disponível em `http://localhost:3001`.

## Integração entre Componentes

### SDK → E-commerce

O SDK é integrado ao e-commerce através do arquivo `security-integration.js`, que inicializa o SDK e implementa as validações nos fluxos de login e checkout.

### SDK → Backend

O SDK envia dados para o backend através do conector de backend, que utiliza a API REST para registrar eventos de segurança.

### Backend → Dashboard

O dashboard consome os dados do backend através da API REST, exibindo-os em gráficos e tabelas para análise.

## Testes de Integração

Um script de teste de integração está disponível para verificar se todos os componentes funcionam corretamente juntos:

```bash
./test-integration.sh
```

Este script:
1. Compila o SDK
2. Copia o SDK para o e-commerce
3. Inicia o backend, e-commerce e dashboard
4. Testa a comunicação entre os componentes

## Considerações de Segurança

- O SDK coleta apenas dados necessários para análise de segurança
- Os dados são transmitidos de forma segura para o backend
- O backend implementa autenticação JWT para proteger os endpoints
- O dashboard requer autenticação para acessar os dados

## Limitações e Melhorias Futuras

- Implementar captura de imagem com validação facial (opcional)
- Adicionar mais fatores de risco para análise
- Implementar machine learning para detecção de fraudes
- Melhorar a escalabilidade do backend para grandes volumes de dados

## Conclusão

O NexShop Security oferece uma solução completa para segurança de e-commerce, com foco na detecção de comportamento anômalo e decisão automatizada baseada em score de risco. A integração entre SDK, e-commerce, backend e dashboard permite uma análise completa dos dados de segurança, ajudando a proteger tanto os usuários quanto o negócio.
