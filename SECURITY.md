# 🔒 Guia de Segurança - NexShop Project

## ⚠️ IMPORTANTE: Antes de fazer o deploy

Este projeto contém informações sensíveis que **DEVEM** ser removidas ou configuradas adequadamente antes de torná-lo público.

## 🚨 Credenciais que precisam ser removidas/alteradas:

### 1. Senhas Hardcoded
- **Arquivo**: `ecommerce/app.js`
- **Linhas**: 18, 33-34
- **Ação**: Mover para variáveis de ambiente

### 2. JWT Secret
- **Arquivos**: `backend/src/routes/user.js`, `backend/src/middleware/auth.js`
- **Linhas**: 131, 17
- **Ação**: Usar apenas variáveis de ambiente

### 3. URLs de Conexão
- **Arquivos**: `backend/src/server.js`, `dashboard/src/utils/api.js`
- **Ação**: Configurar via variáveis de ambiente

## 📋 Checklist de Segurança

- [ ] Remover todas as senhas hardcoded
- [ ] Configurar JWT_SECRET via variável de ambiente
- [ ] Configurar MONGODB_URI via variável de ambiente
- [ ] Configurar URLs da API via variáveis de ambiente
- [ ] Remover usuários de teste com senhas em texto plano
- [ ] Configurar CORS adequadamente para produção
- [ ] Remover caminhos específicos do sistema
- [ ] Configurar logs adequadamente
- [ ] Testar todas as funcionalidades após as alterações

## 🔧 Como configurar as variáveis de ambiente

1. Copie o arquivo `env.example` para `.env`:
   ```bash
   cp env.example .env
   ```

2. Edite o arquivo `.env` com suas configurações reais:
   ```bash
   nano .env
   ```

3. **IMPORTANTE**: Gere uma chave JWT segura:
   ```bash
   node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
   ```

4. Configure o banco de dados MongoDB adequadamente

5. Configure as URLs da API para seu ambiente de produção

## 🛡️ Boas Práticas de Segurança

- Nunca commite arquivos `.env`
- Use senhas fortes e únicas
- Configure HTTPS em produção
- Monitore logs de segurança
- Mantenha dependências atualizadas
- Use rate limiting
- Configure CORS adequadamente
- Valide todas as entradas do usuário

## 📞 Suporte

Se encontrar problemas de segurança, entre em contato com a equipe de desenvolvimento.
