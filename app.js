// Carregar variáveis de ambiente primeiro
const dotenv = require('dotenv');
dotenv.config();

// Importações de módulos
const express = require('express');
const session = require('express-session');
const flash = require('connect-flash');
const path = require('path');
const { engine } = require('express-handlebars');
const methodOverride = require('method-override');
const morgan = require('morgan');
const helmet = require('helmet');
const compression = require('compression');
const cors = require('cors');

// Importação de helpers personalizados
const helpers = require('./src/helpers/handlebars');

// Importação da conexão com o banco de dados
const { connectDB, sequelize } = require('./src/database/connection');

// Importação de modelos
const models = require('./src/models');

// Importação de rotas
const authRoutes = require('./src/routes/auth.routes');
const pescadorRoutes = require('./src/routes/pescador.routes');
const pagamentoRoutes = require('./src/routes/pagamento.routes');
const relatorioRoutes = require('./src/routes/relatorio.routes');
const usuarioRoutes = require('./src/routes/usuario.routes');
const dashboardRoutes = require('./src/routes/dashboard.routes');

// Importação de middlewares
const { verificarAutenticacao } = require('./src/middlewares/auth.middleware');

// Inicializar aplicação Express
const app = express();

// Configuração do servidor
const PORT = process.env.PORT || 3000;

// Configuração do Handlebars
app.engine('handlebars', engine({
  helpers: helpers,
  defaultLayout: 'main',
  layoutsDir: path.join(__dirname, 'src/views/layouts'),
  partialsDir: path.join(__dirname, 'src/views/partials'),
  // Permitir acesso a propriedades não próprias (necessário para Sequelize)
  runtimeOptions: {
    allowProtoPropertiesByDefault: true,
    allowProtoMethodsByDefault: true
  }
}));
app.set('view engine', 'handlebars');
app.set('views', path.join(__dirname, 'src/views'));

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));

// Configuração de segurança
app.use(helmet({
  contentSecurityPolicy: false,
}));
app.use(compression());
app.use(cors());

// Logging em desenvolvimento
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Configuração de sessão
app.use(session({
  secret: process.env.SESSION_SECRET || 'secret',
  resave: false,
  saveUninitialized: true,
  cookie: {
    maxAge: 1000 * 60 * 60 * 24 // 1 dia
  }
}));

// Configuração de mensagens flash
app.use(flash());

// Middleware global para variáveis de resposta
app.use((req, res, next) => {
  res.locals.success_msg = req.flash('success_msg');
  res.locals.error_msg = req.flash('error_msg');
  res.locals.user = req.session.user || null;
  next();
});

// Rotas
app.use('/', authRoutes);
app.use('/pescadores', verificarAutenticacao, pescadorRoutes);

// Configuração das rotas de pagamento
const pagamentoController = require('./src/controllers/pagamento.controller');

// Rota de webhook do Mercado Pago (sem autenticação)
app.post('/pagamentos/webhook/mercadopago', pagamentoController.webhookMercadoPago);

// Demais rotas de pagamento (com autenticação)
app.use('/pagamentos', verificarAutenticacao, pagamentoRoutes);
app.use('/relatorios', verificarAutenticacao, relatorioRoutes);
app.use('/usuarios', verificarAutenticacao, usuarioRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Rota para página inicial (dashboard)
app.get('/dashboard', verificarAutenticacao, (req, res) => {
  res.render('dashboard', {
    title: 'Dashboard',
    user: req.session.user
  });
});

// Rota para página não encontrada
app.use((req, res) => {
  res.status(404).render('404', {
    title: 'Página não encontrada'
  });
});

// Middleware de tratamento de erros
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).render('500', {
    title: 'Erro interno do servidor',
    error: process.env.NODE_ENV === 'development' ? err : {}
  });
});

// Inicializar o banco de dados e sincronizar os modelos
const initializeApp = async () => {
  try {
    // Conectar ao banco de dados
    await connectDB();
    
    // Sincronizar os modelos com o banco de dados (não forçar em produção)
    if (process.env.NODE_ENV !== 'production') {
      await sequelize.sync({ alter: true });
      console.log('Modelos sincronizados com o banco de dados');
    } else {
      await sequelize.sync({ force: false });
    }
    
    // Iniciar o servidor
    // Verificar se a porta está em uso
    const server = app.listen(PORT, () => {
      console.log(`Servidor rodando na porta ${PORT}`);
    }).on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.error(`Porta ${PORT} já está em uso. Tentando porta ${PORT + 1}`);
        // Tentar uma porta alternativa
        app.listen(PORT + 1, () => {
          console.log(`Servidor rodando na porta alternativa ${PORT + 1}`);
        });
      } else {
        console.error('Erro ao iniciar o servidor:', err);
        process.exit(1);
      }
    });
  } catch (error) {
    console.error('Erro ao inicializar a aplicação:', error);
    process.exit(1);
  }
};

// Iniciar a aplicação
initializeApp();