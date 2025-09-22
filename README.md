# 🛡️ NexShop Security - E-commerce com Proteção Avançada

<div align="center">

![NexShop Logo](https://img.shields.io/badge/NexShop-Security-blue?style=for-the-badge&logo=shield)
![Node.js](https://img.shields.io/badge/Node.js-18+-green?style=for-the-badge&logo=node.js)
![React](https://img.shields.io/badge/React-18+-blue?style=for-the-badge&logo=react)
![MongoDB](https://img.shields.io/badge/MongoDB-5.0+-green?style=for-the-badge&logo=mongodb)

**Um sistema de e-commerce completo com sistema de segurança avançado, análise de risco em tempo real e proteção contra fraudes.**

[🚀 Demo](#-demo) • [📖 Documentação](#-documentação) • [🛠️ Instalação](#️-instalação) • [🔧 Configuração](#-configuração) • [📊 Features](#-features)

</div>

---

## 🌟 **Visão Geral**

O **NexShop Security** é uma solução completa de e-commerce que combina funcionalidades tradicionais de loja online com um sistema de segurança robusto e inteligente. O projeto inclui análise de comportamento do usuário, detecção de fraudes, monitoramento de segurança em tempo real e um dashboard administrativo avançado.

### 🎯 **Principais Características**

- 🛒 **E-commerce Completo** - Catálogo, carrinho, checkout e gestão de pedidos
- 🛡️ **Sistema de Segurança Avançado** - Análise de risco em tempo real
- 📊 **Dashboard Administrativo** - Monitoramento e relatórios detalhados
- 🔍 **Detecção de Fraudes** - IA para identificar comportamentos suspeitos
- 📱 **Interface Responsiva** - Design moderno e mobile-first
- 🔐 **Autenticação Segura** - JWT com proteção adicional

---

## 🏗️ **Arquitetura do Sistema**

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │    Backend      │    │   Dashboard     │
│   (E-commerce)  │◄──►│   (API REST)    │◄──►│  (Admin Panel)  │
│   Port: 3001    │    │   Port: 5000    │    │   Port: 3000    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│  Security SDK   │    │   MongoDB       │    │  Security       │
│  (Client-side)  │    │   Database      │    │  Analytics      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

---

## 🚀 **Demo**

### 🛒 **E-commerce Frontend**
- **URL**: `http://localhost:3001`
- **Funcionalidades**: Navegação, produtos, carrinho, checkout
- **Segurança**: Detecção automática de bots e comportamentos suspeitos

### 📊 **Dashboard Administrativo**
- **URL**: `http://localhost:3000`
- **Funcionalidades**: Monitoramento, relatórios, gestão de usuários
- **Autenticação**: Login seguro com JWT

### 🔧 **API Backend**
- **URL**: `http://localhost:5000`
- **Documentação**: Endpoints RESTful completos
- **Segurança**: Middleware de autenticação e validação

---

## 📊 **Features**

### 🛒 **E-commerce**
- ✅ Catálogo de produtos com imagens
- ✅ Carrinho de compras funcional
- ✅ Sistema de checkout
- ✅ Gestão de sessões de usuário
- ✅ Interface responsiva e moderna

### 🛡️ **Sistema de Segurança**
- ✅ **Análise de Comportamento** - Tracking de cliques, scrolls e interações
- ✅ **Device Fingerprinting** - Identificação única de dispositivos
- ✅ **Detecção de Bots** - Bloqueio automático de crawlers
- ✅ **Análise de Risco** - Scoring em tempo real
- ✅ **Monitoramento de IPs** - Detecção de IPs suspeitos
- ✅ **Proteção contra Email Temporário** - Bloqueio de domínios suspeitos

### 📊 **Dashboard Administrativo**
- ✅ **Visão Geral** - Estatísticas e métricas principais
- ✅ **Eventos de Segurança** - Log detalhado de eventos
- ✅ **Relatórios** - Análises e tendências
- ✅ **Gestão de Usuários** - Administração de contas
- ✅ **Alertas** - Notificações de segurança em tempo real

### 🔧 **Tecnologias**
- ✅ **Backend**: Node.js, Express.js, MongoDB, JWT
- ✅ **Frontend**: React.js, Bootstrap, Axios
- ✅ **E-commerce**: EJS, Express.js, Session Management
- ✅ **Segurança**: Custom SDK, Risk Analysis, Device Fingerprinting

---

## 🛠️ **Instalação**

### 📋 **Pré-requisitos**

- **Node.js** 18+ 
- **MongoDB** 5.0+
- **Git**

### 🚀 **Instalação Rápida**

```bash
# 1. Clone o repositório
git clone https://github.com/seu-usuario/nexshop-security.git
cd nexshop-security

# 2. Instale as dependências
npm run install-all

# 3. Configure as variáveis de ambiente
cp env.example .env
# Edite o arquivo .env com suas configurações

# 4. Inicie o MongoDB
# Certifique-se de que o MongoDB está rodando

# 5. Inicie todos os serviços
npm run start-all
```

### 📦 **Instalação Manual**

```bash
# Backend
cd backend
npm install
npm start

# Dashboard (em outro terminal)
cd dashboard
npm install
npm start

# E-commerce (em outro terminal)
cd ecommerce
npm install
npm start
```

---

## 🔧 **Configuração**

### 📝 **Variáveis de Ambiente**

Crie um arquivo `.env` na raiz do projeto:

```env
# Backend
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/nexshop
JWT_SECRET=sua-chave-jwt-super-secreta

# E-commerce
ECOMMERCE_PORT=3001
ECOMMERCE_SESSION_SECRET=sua-chave-sessao-secreta

# Dashboard
DASHBOARD_PORT=3000
REACT_APP_API_URL=http://localhost:5000/api
```

### 🗄️ **Configuração do MongoDB**

```bash
# Inicie o MongoDB
mongod

# Ou use Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

---

## 📖 **Documentação**

### 🔗 **Links Úteis**

- 📚 **[Documentação Completa](./docs/DOCUMENTACAO_COMPLETA.md)**
- 🚀 **[Guia de Instalação](./docs/INSTALACAO.md)**
- 🔗 **[Guia de Integração](./docs/INTEGRATION_GUIDE.md)**
- 🔒 **[Guia de Segurança](./SECURITY.md)**

### 🛠️ **Scripts Disponíveis**

```bash
# Instalar todas as dependências
npm run install-all

# Iniciar todos os serviços
npm run start-all

# Iniciar apenas o backend
npm run start-backend

# Iniciar apenas o dashboard
npm run start-dashboard

# Iniciar apenas o e-commerce
npm run start-ecommerce

# Limpar credenciais (desenvolvimento)
npm run clean-credentials
```

---

## 🧪 **Testes**

```bash
# Testar integração completa
npm run test-integration

# Testar API
npm run test-api

# Testar segurança
npm run test-security
```

---

## 🤝 **Contribuição**

Contribuições são bem-vindas! Por favor, leia nosso [Guia de Contribuição](CONTRIBUTING.md) antes de enviar PRs.

### 📋 **Como Contribuir**

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

---

## 📄 **Licença**

Este projeto está licenciado sob a Licença MIT - veja o arquivo [LICENSE](LICENSE) para detalhes.

---

## 👥 **Equipe**

- **Desenvolvedor Principal**: [Seu Nome](https://github.com/seu-usuario)
- **Contribuidores**: Veja [CONTRIBUTORS.md](CONTRIBUTORS.md)

---

## 🙏 **Agradecimentos**

- Comunidade Node.js
- Equipe React
- MongoDB Inc.
- Todos os contribuidores open source

---

<div align="center">

**⭐ Se este projeto te ajudou, considere dar uma estrela! ⭐**

[![GitHub stars](https://img.shields.io/github/stars/seu-usuario/nexshop-security?style=social)](https://github.com/seu-usuario/nexshop-security)
[![GitHub forks](https://img.shields.io/github/forks/seu-usuario/nexshop-security?style=social)](https://github.com/seu-usuario/nexshop-security)

**Feito com ❤️ pela equipe NexShop**

</div>