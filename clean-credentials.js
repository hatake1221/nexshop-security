#!/usr/bin/env node

/**
 * Script para limpar credenciais hardcoded do projeto NexShop
 * Execute: node clean-credentials.js
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

console.log('🔒 Iniciando limpeza de credenciais...\n');

// Gerar chaves seguras
const jwtSecret = crypto.randomBytes(64).toString('hex');
const sessionSecret = crypto.randomBytes(32).toString('hex');

console.log('✅ Chaves geradas:');
console.log(`JWT_SECRET: ${jwtSecret}`);
console.log(`SESSION_SECRET: ${sessionSecret}\n`);

// Arquivos para limpar
const filesToClean = [
  {
    path: 'ecommerce/app.js',
    changes: [
      {
        from: "secret: 'nexshop-security-demo',",
        to: "secret: process.env.ECOMMERCE_SESSION_SECRET || 'fallback-secret',"
      },
      {
        from: "{ id: 1, email: 'usuario@exemplo.com', password: 'senha123', name: 'Usuário Teste' },",
        to: "// { id: 1, email: 'usuario@exemplo.com', password: 'senha123', name: 'Usuário Teste' }, // REMOVIDO: Senha hardcoded"
      },
      {
        from: "{ id: 2, email: 'admin@exemplo.com', password: 'admin123', name: 'Administrador' }",
        to: "// { id: 2, email: 'admin@exemplo.com', password: 'admin123', name: 'Administrador' } // REMOVIDO: Senha hardcoded"
      },
      {
        from: "const uploadDir = path.join('/home/ubuntu/upload');",
        to: "const uploadDir = path.join(process.env.UPLOAD_DIR || './uploads');"
      }
    ]
  },
  {
    path: 'backend/src/routes/user.js',
    changes: [
      {
        from: "process.env.JWT_SECRET || 'nexshop-secret',",
        to: "process.env.JWT_SECRET,"
      }
    ]
  },
  {
    path: 'backend/src/middleware/auth.js',
    changes: [
      {
        from: "process.env.JWT_SECRET || 'nexshop-secret'",
        to: "process.env.JWT_SECRET"
      }
    ]
  },
  {
    path: 'backend/src/server.js',
    changes: [
      {
        from: "mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/nexshop', {",
        to: "mongoose.connect(process.env.MONGODB_URI, {"
      }
    ]
  },
  {
    path: 'dashboard/src/utils/api.js',
    changes: [
      {
        from: "const API_URL = 'http://localhost:5000/api';",
        to: "const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';"
      }
    ]
  }
];

// Função para aplicar mudanças
function applyChanges(filePath, changes) {
  try {
    const fullPath = path.join(__dirname, filePath);
    
    if (!fs.existsSync(fullPath)) {
      console.log(`⚠️  Arquivo não encontrado: ${filePath}`);
      return false;
    }

    let content = fs.readFileSync(fullPath, 'utf8');
    let modified = false;

    changes.forEach(change => {
      if (content.includes(change.from)) {
        content = content.replace(change.from, change.to);
        modified = true;
        console.log(`✅ Alterado em ${filePath}: ${change.from.substring(0, 50)}...`);
      }
    });

    if (modified) {
      fs.writeFileSync(fullPath, content);
      return true;
    } else {
      console.log(`ℹ️  Nenhuma alteração necessária em ${filePath}`);
      return false;
    }
  } catch (error) {
    console.error(`❌ Erro ao processar ${filePath}:`, error.message);
    return false;
  }
}

// Aplicar mudanças
let successCount = 0;
filesToClean.forEach(file => {
  if (applyChanges(file.path, file.changes)) {
    successCount++;
  }
});

console.log(`\n📊 Resumo:`);
console.log(`✅ Arquivos processados com sucesso: ${successCount}`);
console.log(`📁 Total de arquivos: ${filesToClean.length}`);

// Criar arquivo .env com as chaves geradas
const envContent = `# Configurações do Backend
PORT=5000
NODE_ENV=development

# Banco de Dados MongoDB
MONGODB_URI=mongodb://localhost:27017/nexshop

# JWT Secret (GERE UMA CHAVE SEGURA)
JWT_SECRET=${jwtSecret}

# Configurações de CORS
CORS_ORIGIN=http://localhost:3000,http://localhost:3001

# Configurações do E-commerce
ECOMMERCE_PORT=3001
ECOMMERCE_SESSION_SECRET=${sessionSecret}

# Configurações do Dashboard
DASHBOARD_PORT=3000
DASHBOARD_API_URL=http://localhost:5000/api

# Configurações de Upload
UPLOAD_DIR=./uploads

# Configurações de Log
LOG_LEVEL=info
LOG_FILE=./logs/app.log
`;

try {
  fs.writeFileSync(path.join(__dirname, '.env'), envContent);
  console.log('✅ Arquivo .env criado com as chaves geradas');
} catch (error) {
  console.error('❌ Erro ao criar arquivo .env:', error.message);
}

console.log('\n🎉 Limpeza concluída!');
console.log('\n📋 Próximos passos:');
console.log('1. Revise as alterações feitas');
console.log('2. Teste o projeto para garantir que tudo funciona');
console.log('3. Configure o banco de dados MongoDB');
console.log('4. Execute: npm install em cada diretório');
console.log('5. Inicie os serviços');
console.log('\n⚠️  IMPORTANTE: Nunca commite o arquivo .env!');
