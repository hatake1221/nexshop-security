# 🤝 Guia de Contribuição - NexShop Security

Obrigado por considerar contribuir com o NexShop Security! Este documento fornece diretrizes para contribuições.

## 📋 **Como Contribuir**

### 🐛 **Reportando Bugs**

1. Verifique se o bug já foi reportado nas [Issues](https://github.com/seu-usuario/nexshop-security/issues)
2. Use o template de bug report
3. Inclua:
   - Descrição clara do problema
   - Passos para reproduzir
   - Comportamento esperado vs atual
   - Screenshots (se aplicável)
   - Informações do sistema

### ✨ **Sugerindo Melhorias**

1. Verifique se a feature já foi sugerida
2. Use o template de feature request
3. Descreva:
   - O problema que resolve
   - Solução proposta
   - Alternativas consideradas
   - Contexto adicional

### 🔧 **Desenvolvimento**

#### **Configuração do Ambiente**

```bash
# 1. Fork e clone o repositório
git clone https://github.com/seu-usuario/nexshop-security.git
cd nexshop-security

# 2. Instale dependências
npm run install-all

# 3. Configure variáveis de ambiente
cp env.example .env
# Edite o .env com suas configurações

# 4. Inicie o MongoDB
# Certifique-se de que o MongoDB está rodando

# 5. Inicie o projeto
npm run start-all
```

#### **Fluxo de Desenvolvimento**

1. **Crie uma branch**
   ```bash
   git checkout -b feature/nome-da-feature
   # ou
   git checkout -b fix/nome-do-bug
   ```

2. **Faça suas alterações**
   - Siga as convenções de código
   - Adicione testes quando necessário
   - Atualize documentação

3. **Teste suas alterações**
   ```bash
   npm run test-integration
   npm run lint
   ```

4. **Commit suas mudanças**
   ```bash
   git add .
   git commit -m "feat: adiciona nova funcionalidade X"
   ```

5. **Push e crie um PR**
   ```bash
   git push origin feature/nome-da-feature
   ```

## 📝 **Convenções de Código**

### **Commits**
Use o padrão [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` nova funcionalidade
- `fix:` correção de bug
- `docs:` mudanças na documentação
- `style:` formatação, ponto e vírgula, etc.
- `refactor:` refatoração de código
- `test:` adição de testes
- `chore:` mudanças em ferramentas, configurações, etc.

### **JavaScript/TypeScript**
- Use ESLint e Prettier
- Siga as convenções do projeto
- Documente funções complexas
- Use nomes descritivos para variáveis

### **CSS**
- Use classes descritivas
- Siga a metodologia BEM quando possível
- Mantenha consistência visual

## 🧪 **Testes**

### **Executando Testes**
```bash
# Todos os testes
npm run test-integration

# Testes específicos
npm run test-api
npm run test-security
```

### **Escrevendo Testes**
- Teste casos de sucesso e falha
- Use mocks quando apropriado
- Mantenha testes simples e focados
- Documente casos de teste complexos

## 📚 **Documentação**

### **Atualizando Documentação**
- Mantenha o README.md atualizado
- Documente novas APIs
- Atualize guias de instalação
- Adicione exemplos de uso

### **Estrutura de Documentação**
```
docs/
├── INSTALACAO.md
├── DOCUMENTACAO_COMPLETA.md
├── INTEGRATION_GUIDE.md
└── API_REFERENCE.md
```

## 🔍 **Code Review**

### **Como Revisar**
- Verifique se o código funciona
- Confirme que os testes passam
- Verifique se a documentação está atualizada
- Sugira melhorias construtivas

### **Respondendo a Reviews**
- Seja respeitoso e construtivo
- Faça as mudanças solicitadas
- Explique decisões de design
- Peça esclarecimentos quando necessário

## 🚀 **Release Process**

### **Versões**
Seguimos [Semantic Versioning](https://semver.org/):
- `MAJOR`: mudanças incompatíveis
- `MINOR`: funcionalidades compatíveis
- `PATCH`: correções compatíveis

### **Changelog**
- Mantenha o CHANGELOG.md atualizado
- Documente todas as mudanças
- Agrupe por tipo (Added, Changed, Fixed, etc.)

## 📞 **Suporte**

### **Canais de Comunicação**
- [GitHub Issues](https://github.com/seu-usuario/nexshop-security/issues)
- [GitHub Discussions](https://github.com/seu-usuario/nexshop-security/discussions)
- Email: contato@nexshop.com

### **Perguntas Frequentes**
Consulte nossa [FAQ](docs/FAQ.md) antes de fazer perguntas.

## 🏆 **Reconhecimento**

Contribuidores serão reconhecidos:
- No README.md
- No CHANGELOG.md
- Em releases do projeto

## 📄 **Licença**

Ao contribuir, você concorda que suas contribuições serão licenciadas sob a [Licença MIT](LICENSE).

---

**Obrigado por contribuir com o NexShop Security! 🎉**
