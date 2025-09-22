# Instruções de Instalação e Execução - NexShop Security

## 🚀 Pré-requisitos

### 1. Node.js
- Acesse: https://nodejs.org/
- Baixe e instale a versão LTS
- Verifique a instalação:
```bash
node --version
npm --version
```

### 2. MongoDB
- Acesse: https://www.mongodb.com/try/download/community
- Baixe o MongoDB Community Server
- Durante a instalação:
  - Escolha "Complete"
  - Marque "Install MongoDB as a Service"
  - Instale o MongoDB Compass

## 📦 Instalação

### 1. Backend
```bash
cd backend
npm install
```

Crie um arquivo `.env` na pasta `backend`:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/nexshop
JWT_SECRET=nexshop-security-secret-key
NODE_ENV=development
```

### 2. Dashboard
```bash
cd dashboard
npm install
```

### 3. E-commerce
```bash
cd ecommerce
npm install
```

## 🏃‍♂️ Executando o Sistema

### 1. MongoDB
- Verifique se o serviço está rodando
- Ou abra o MongoDB Compass e conecte em: `mongodb://localhost:27017`

### 2. Backend
```bash
cd backend
npm start
```
- Disponível em: http://localhost:5000

### 3. Dashboard
```bash
cd dashboard
npm start
```
- Disponível em: http://localhost:3000

### 4. E-commerce
```bash
cd ecommerce
npm start
```
- Disponível em: http://localhost:3001

## 🔑 Credenciais de Teste

### Dashboard
- Email: admin@nexshop.com
- Senha: admin123

### E-commerce
- Email: usuario@exemplo.com
- Senha: senha123

## 🛠️ Ferramentas Recomendadas

### MongoDB Compass
- Interface gráfica para o MongoDB
- https://www.mongodb.com/products/compass

### Postman
- Para testar as APIs
- https://www.postman.com/downloads/

### Visual Studio Code
- Editor recomendado
- https://code.visualstudio.com/

## 🔍 Solução de Problemas

### MongoDB não inicia
1. Verifique o serviço no Windows
2. Tente iniciar manualmente:
```bash
mongod
```

### Portas em uso
Verifique processos:
```bash
# Windows
netstat -ano | findstr :5000
netstat -ano | findstr :3000
netstat -ano | findstr :3001
```

### Erros de conexão
1. Verifique se o MongoDB está rodando
2. Verifique as URLs nos arquivos de configuração
3. Verifique o arquivo `.env`

## 📝 Notas Importantes

- Mantenha o MongoDB rodando enquanto o sistema estiver em uso
- Use terminais separados para cada componente
- Em caso de erro 403 no dashboard, verifique se o usuário tem permissão de admin
- Para desenvolvimento, use o modo de desenvolvimento do Node.js

## 📞 Suporte

Em caso de problemas:
1. Verifique os logs no console
2. Verifique a conexão com o MongoDB
3. Verifique as configurações nos arquivos .env
4. Verifique se todas as dependências foram instaladas corretamente 