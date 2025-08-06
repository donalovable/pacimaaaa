const express = require('express');
const router = express.Router();
const relatorioController = require('../controllers/relatorio.controller');
const { verificarAdmin } = require('../middlewares/auth.middleware');

// Middleware para verificar se o usuário é administrador em todas as rotas
router.use(verificarAdmin);

// Página principal de relatórios
router.get('/', relatorioController.renderRelatorios);

// Relatório mensal
router.get('/mensal', relatorioController.relatorioMensal);

// Relatório por tipo de pagamento
router.get('/por-tipo', relatorioController.relatorioPorTipo);

// Relatório por funcionário
router.get('/por-funcionario', relatorioController.relatorioPorFuncionario);

// Relatório por motivo
router.get('/por-motivo', relatorioController.relatorioPorMotivo);

// Exportação de dados
router.get('/exportar/csv', relatorioController.exportarCSV);

module.exports = router;