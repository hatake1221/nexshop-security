# Guia de Instalação e Execução

Este guia fornece instruções detalhadas para instalar e executar todos os componentes do sistema NexShop Security.

## Pré-requisitos

- Node.js (versão 12.x ou superior)
- MongoDB (para o backend)
- Navegador moderno (Chrome, Firefox, Edge)

## 1. Instalação do SDK

### Compilação do SDK

```bash
cd sdk
npm install
npm run build
```

Isso irá gerar o arquivo `nexshop-security-sdk.js` no diretório `dist`.

### Integração com seu site

1. Copie o arquivo `dist/nexshop-security-sdk.js` para o diretório de scripts do seu site
2. Adicione a tag script ao seu HTML:

```html
<script src="path/to/nexshop-security-sdk.js"></script>
```

3. Inicialize o SDK:

```javascript
const securitySDK = new NexShopSecurity({
  enableBackendSync: true,
  backendApiUrl: 'http://seu-backend.com/api'
});
```

## 2. Instalação do E-commerce

```bash
cd ecommerce
npm install
```

### Configuração

1. Copie o SDK compilado para o diretório de scripts do e-commerce:

```bash
cp ../sdk/dist/nexshop-security-sdk.js public/js/
```

2. Inicie o servidor:

```bash
npm start
```

O e-commerce estará disponível em `http://localhost:3000`.

## 3. Instalação do Backend

```bash
cd backend
npm install
```

### Configuração do MongoDB

1. Certifique-se de que o MongoDB está instalado e em execução
2. Crie um arquivo `.env` no diretório `backend` com o seguinte conteúdo:

```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/nexshop
JWT_SECRET=nexshop-security-secret-key
NODE_ENV=development
```

3. Inicie o servidor:

```bash
npm start
```

O backend estará disponível em `http://localhost:5000`.

## 4. Instalação do Dashboard

```bash
cd dashboard
npm install
```

### Configuração

1. Verifique se o arquivo `src/utils/api.js` está configurado com a URL correta do backend:

```javascript
const API_URL = 'http://localhost:5000/api';
```

2. Inicie o servidor de desenvolvimento:

```bash
npm start
```

O dashboard estará disponível em `http://localhost:3001`.

## 5. Teste de Integração

Para verificar se todos os componentes estão funcionando corretamente juntos:

```bash
chmod +x test-integration.sh
./test-integration.sh
```

Este script irá:
1. Compilar o SDK
2. Copiar o SDK para o e-commerce
3. Iniciar todos os serviços
4. Testar a comunicação entre os componentes

## 6. Acesso ao Sistema

### E-commerce

- URL: http://localhost:3000
- Credenciais de teste:
  - Email: usuario@exemplo.com
  - Senha: senha123

### Dashboard

- URL: http://localhost:3001
- Credenciais de teste:
  - Email: admin@nexshop.com
  - Senha: admin123

## 7. Solução de Problemas

### Problema: O backend não conecta ao MongoDB

Verifique se:
- O MongoDB está em execução
- A URL de conexão no arquivo `.env` está correta

### Problema: O SDK não está sendo carregado no e-commerce

Verifique se:
- O SDK foi compilado corretamente
- O arquivo foi copiado para o diretório correto
- A tag script está presente no HTML

### Problema: O dashboard não consegue acessar o backend

Verifique se:
- O backend está em execução
- A URL da API no dashboard está configurada corretamente
- Não há problemas de CORS

## 8. Suporte

Para suporte adicional, entre em contato com a equipe de desenvolvimento.
