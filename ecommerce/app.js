const express = require('express');
const bodyParser = require('body-parser');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const path = require('path');
const fs = require('fs');
const axios = require('axios');

// Inicializa o app Express
const app = express();
const port = 3001;

// Configuração do middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(cookieParser());
app.use(session({
  secret: process.env.ECOMMERCE_SESSION_SECRET || 'fallback-secret',
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false } // Em produção, defina como true se usar HTTPS
}));

// Configuração do EJS como view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Servir arquivos estáticos
app.use(express.static(path.join(__dirname, 'public')));

// Banco de dados simulado
const users = [
  // { id: 1, email: 'usuario@exemplo.com', password: 'senha123', name: 'Usuário Teste' }, // REMOVIDO: Senha hardcoded
  // { id: 2, email: 'admin@exemplo.com', password: 'admin123', name: 'Administrador' } // REMOVIDO: Senha hardcoded
];

const products = [
  { id: 1, name: 'Smartphone NexTech Pro', price: 1999.99, image: 'smartphone.jpg', description: 'Smartphone de última geração com câmera de alta resolução e processador potente.' },
  { id: 2, name: 'Notebook UltraBook', price: 3499.99, image: 'notebook.jpg', description: 'Notebook leve e potente com bateria de longa duração e tela de alta definição.' },
  { id: 3, name: 'Smart TV 4K', price: 2799.99, image: 'tv.jpg', description: 'Smart TV com resolução 4K, HDR e sistema operacional inteligente.' },
  { id: 4, name: 'Fone de Ouvido Bluetooth', price: 299.99, image: 'headphone.jpg', description: 'Fone de ouvido sem fio com cancelamento de ruído e bateria de longa duração.' },
  { id: 5, name: 'Câmera Digital Profissional', price: 4999.99, image: 'camera.jpg', description: 'Câmera digital profissional com sensor de alta resolução e gravação em 4K.' },
  { id: 6, name: 'Smartwatch Fitness', price: 899.99, image: 'smartwatch.jpg', description: 'Relógio inteligente com monitoramento de atividades físicas e notificações.' }
];

// Middleware para verificar se o usuário está logado
const isAuthenticated = (req, res, next) => {
  if (req.session.userId) {
    return next();
  }
  res.redirect('/login');
};

// Middleware para garantir que todas as rotas tenham as variáveis básicas
const addDefaultVariables = (req, res, next) => {
  res.locals.user = req.session.userId ? users.find(u => u.id === req.session.userId) : null;
  res.locals.cartCount = req.session.cart ? req.session.cart.length : 0;
  next();
};

// Usar o middleware em todas as rotas
app.use(addDefaultVariables);

// Function to send security events to backend
const sendSecurityEvent = async (eventData) => {
  try {
    await axios.post('http://localhost:5000/api/security/events', eventData, {
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 5000
    });
    console.log('Security event sent to backend:', eventData.type);
  } catch (error) {
    console.error('Failed to send security event to backend:', error.message);
  }
};

// Verificar e criar imagens de placeholder se necessário
const createPlaceholderImages = () => {
  const imagesDir = path.join(__dirname, 'public', 'images');
  
  // Garantir que o diretório existe
  if (!fs.existsSync(imagesDir)) {
    fs.mkdirSync(imagesDir, { recursive: true });
  }
  
  // Lista de nomes de imagens necessárias
  const requiredImages = [
    'smartphone.jpg',
    'notebook.jpg',
    'tv.jpg',
    'headphone.jpg',
    'camera.jpg',
    'smartwatch.jpg'
  ];
  
  // Verificar cada imagem e criar um placeholder se não existir
  requiredImages.forEach(imageName => {
    const imagePath = path.join(imagesDir, imageName);
    if (!fs.existsSync(imagePath)) {
      // Copiar uma imagem existente ou criar um placeholder
      const uploadDir = path.join(process.env.UPLOAD_DIR || './uploads');
      const uploadFiles = fs.existsSync(uploadDir) ? fs.readdirSync(uploadDir) : [];
      
      if (uploadFiles.length > 0) {
        // Usar a primeira imagem do diretório de upload
        fs.copyFileSync(path.join(uploadDir, uploadFiles[0]), imagePath);
      } else {
        // Criar um arquivo de texto como placeholder
        fs.writeFileSync(imagePath, 'Placeholder Image');
      }
    }
  });
};

// Criar imagens de placeholder na inicialização
createPlaceholderImages();

// Rotas
app.get('/', (req, res) => {
  res.render('pages/index', { 
    products: products
  });
});

app.get('/product/:id', (req, res) => {
  const productId = parseInt(req.params.id);
  const product = products.find(p => p.id === productId);
  
  if (!product) {
    return res.status(404).send('Produto não encontrado');
  }
  
  res.render('pages/product', { 
    product: product
  });
});

app.get('/login', (req, res) => {
  if (req.session.userId) {
    return res.redirect('/');
  }
  res.render('pages/login', { error: null });
});

app.post('/login', (req, res) => {
  const { email, password } = req.body;
  const userAgent = req.headers['user-agent'] || '';
  
  // Check for bot/crawler user agents
  if (userAgent.toLowerCase().includes('bot') || userAgent.toLowerCase().includes('crawl')) {
    // Send security event to backend
    const eventData = {
      type: 'login',
      userId: null,
      sessionId: req.sessionID || 'unknown',
      score: 0,
      riskLevel: 'BLOCK',
      action: 'block',
      deviceInfo: {
        userAgent: userAgent,
        ip: req.headers['x-forwarded-for'] || req.connection.remoteAddress
      },
      riskFactors: [{
        name: 'Bot/Crawler User Agent',
        impact: 100,
        description: 'User agent contains bot or crawl keywords indicating automated access'
      }],
      metadata: {
        blockedUserAgent: userAgent,
        reason: 'Bot/crawler user agent detected',
        detectedKeywords: userAgent.toLowerCase().includes('bot') ? 'bot' : 'crawl',
        source: 'ecommerce-frontend'
      }
    };
    
    // Send to backend (async, don't wait)
    sendSecurityEvent(eventData);
    
    console.log(`Blocked login attempt from bot/crawler: ${userAgent} at ${new Date()}`);
    
    // Redirect to blocked page
    return res.redirect('/blocked');
  }
  
  // Check for blocked email domains
  if (email && email.toLowerCase().includes('@tempmail.com')) {
    // Send security event to backend
    const eventData = {
      type: 'login',
      userId: null,
      sessionId: req.sessionID || 'unknown',
      score: 0,
      riskLevel: 'BLOCK',
      action: 'block',
      deviceInfo: {
        userAgent: req.headers['user-agent'],
        ip: req.headers['x-forwarded-for'] || req.connection.remoteAddress
      },
      riskFactors: [{
        name: 'Temporary Email Domain',
        impact: 100,
        description: 'Email from temporary/disposable email service (@tempmail.com)'
      }],
      metadata: {
        blockedEmail: email,
        reason: 'Temporary email domain detected',
        domain: '@tempmail.com',
        source: 'ecommerce-frontend'
      }
    };
    
    // Send to backend (async, don't wait)
    sendSecurityEvent(eventData);
    
    console.log(`Blocked login attempt from temporary email: ${email} at ${new Date()}`);
    
    // Redirect to blocked page
    return res.redirect('/blocked');
  }
  
  const user = users.find(u => u.email === email && u.password === password);
  
  if (user) {
    req.session.userId = user.id;
    return res.redirect('/');
  }
  
  res.render('pages/login', { 
    error: 'Email ou senha incorretos',
    user: null,
    cartCount: req.session.cart ? req.session.cart.length : 0
  });
});

app.get('/register', (req, res) => {
  if (req.session.userId) {
    return res.redirect('/');
  }
  res.render('pages/register', { error: null });
});

app.post('/register', (req, res) => {
  const { name, email, password, confirmPassword } = req.body;
  const userAgent = req.headers['user-agent'] || '';
  
  // Validações simples
  if (!name || !email || !password) {
    return res.render('pages/register', { 
      error: 'Todos os campos são obrigatórios',
      user: null,
      cartCount: req.session.cart ? req.session.cart.length : 0
    });
  }
  
  // Check for bot/crawler user agents
  if (userAgent.toLowerCase().includes('bot') || userAgent.toLowerCase().includes('crawl')) {
    // Send security event to backend
    const eventData = {
      type: 'registration',
      userId: null,
      sessionId: req.sessionID || 'unknown',
      score: 0,
      riskLevel: 'BLOCK',
      action: 'block',
      deviceInfo: {
        userAgent: userAgent,
        ip: req.headers['x-forwarded-for'] || req.connection.remoteAddress
      },
      riskFactors: [{
        name: 'Bot/Crawler User Agent',
        impact: 100,
        description: 'User agent contains bot or crawl keywords indicating automated access'
      }],
      metadata: {
        blockedUserAgent: userAgent,
        reason: 'Bot/crawler user agent detected',
        detectedKeywords: userAgent.toLowerCase().includes('bot') ? 'bot' : 'crawl',
        source: 'ecommerce-frontend'
      }
    };
    
    // Send to backend (async, don't wait)
    sendSecurityEvent(eventData);
    
    console.log(`Blocked registration attempt from bot/crawler: ${userAgent} at ${new Date()}`);
    
    // Redirect to blocked page
    return res.redirect('/blocked');
  }
  
  // Check for blocked email domains
  if (email && email.toLowerCase().includes('@tempmail.com')) {
    // Send security event to backend
    const eventData = {
      type: 'registration',
      userId: null,
      sessionId: req.sessionID || 'unknown',
      score: 0,
      riskLevel: 'BLOCK',
      action: 'block',
      deviceInfo: {
        userAgent: req.headers['user-agent'],
        ip: req.headers['x-forwarded-for'] || req.connection.remoteAddress
      },
      riskFactors: [{
        name: 'Temporary Email Domain',
        impact: 100,
        description: 'Email from temporary/disposable email service (@tempmail.com)'
      }],
      metadata: {
        blockedEmail: email,
        reason: 'Temporary email domain detected',
        domain: '@tempmail.com',
        source: 'ecommerce-frontend'
      }
    };
    
    // Send to backend (async, don't wait)
    sendSecurityEvent(eventData);
    
    console.log(`Blocked registration attempt from temporary email: ${email} at ${new Date()}`);
    
    // Redirect to blocked page
    return res.redirect('/blocked');
  }
  
  if (password !== confirmPassword) {
    return res.render('pages/register', { 
      error: 'As senhas não coincidem',
      user: null,
      cartCount: req.session.cart ? req.session.cart.length : 0
    });
  }
  
  if (users.some(u => u.email === email)) {
    return res.render('pages/register', { 
      error: 'Este email já está em uso',
      user: null,
      cartCount: req.session.cart ? req.session.cart.length : 0
    });
  }
  
  // Adiciona o novo usuário
  const newUser = {
    id: users.length + 1,
    email,
    password,
    name
  };
  
  users.push(newUser);
  
  // Faz login automático
  req.session.userId = newUser.id;
  
  res.redirect('/');
});

app.get('/blocked', (req, res) => {
  res.render('pages/blocked');
});

app.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/');
});

app.get('/cart', (req, res) => {
  const cart = req.session.cart || [];
  
  // Calcula o total
  let total = 0;
  const cartItems = cart.map(item => {
    const product = products.find(p => p.id === item.productId);
    const subtotal = product.price * item.quantity;
    total += subtotal;
    
    return {
      ...product,
      quantity: item.quantity,
      subtotal
    };
  });
  
  res.render('pages/cart', { 
    cartItems,
    total
  });
});

app.post('/cart/add', (req, res) => {
  const { productId, quantity } = req.body;
  const product = products.find(p => p.id === parseInt(productId));
  
  if (!product) {
    return res.status(404).json({ error: 'Produto não encontrado' });
  }
  
  if (!req.session.cart) {
    req.session.cart = [];
  }
  
  // Verifica se o produto já está no carrinho
  const existingItem = req.session.cart.find(item => item.productId === parseInt(productId));
  
  if (existingItem) {
    existingItem.quantity += parseInt(quantity) || 1;
  } else {
    req.session.cart.push({
      productId: parseInt(productId),
      quantity: parseInt(quantity) || 1
    });
  }
  
  res.redirect('/cart');
});

app.post('/cart/update', (req, res) => {
  const { productId, quantity } = req.body;
  
  if (!req.session.cart) {
    return res.redirect('/cart');
  }
  
  if (parseInt(quantity) <= 0) {
    // Remove o item do carrinho
    req.session.cart = req.session.cart.filter(item => item.productId !== parseInt(productId));
  } else {
    // Atualiza a quantidade
    const item = req.session.cart.find(item => item.productId === parseInt(productId));
    if (item) {
      item.quantity = parseInt(quantity);
    }
  }
  
  res.redirect('/cart');
});

app.get('/checkout', (req, res) => {
  // Permitir checkout mesmo sem login para demonstração
  const cart = req.session.cart || [];
  
  if (cart.length === 0) {
    return res.redirect('/cart');
  }
  
  // Calcula o total
  let total = 0;
  const cartItems = cart.map(item => {
    const product = products.find(p => p.id === item.productId);
    const subtotal = product.price * item.quantity;
    total += subtotal;
    
    return {
      ...product,
      quantity: item.quantity,
      subtotal
    };
  });
  
  res.render('pages/checkout', { 
    cartItems,
    total
  });
});

app.post('/checkout/complete', (req, res) => {
  // Simplificado para demonstração - não requer login
  // Limpa o carrinho após a compra
  req.session.cart = [];
  
  res.render('pages/order-confirmation', {
    orderNumber: Math.floor(Math.random() * 1000000)
  });
});

// Inicia o servidor
app.listen(port, () => {
  console.log(`Servidor rodando em http://localhost:${port}`);
});
