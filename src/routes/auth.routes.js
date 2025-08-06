const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { verificarAutenticacao, verificarNaoAutenticado } = require('../middlewares/auth.middleware');

// Rota para a página inicial (login)
router.get('/', verificarNaoAutenticado, authController.renderLogin);

// Rota para processar o login
router.post('/login', verificarNaoAutenticado, authController.login);

// Rota para o dashboard
router.get('/dashboard', verificarAutenticacao, authController.renderDashboard);

// Rota para alterar senha
router.get('/alterar-senha', verificarAutenticacao, authController.renderAlterarSenha);
router.post('/alterar-senha', verificarAutenticacao, authController.alterarSenha);

// Rota para logout
router.get('/logout', authController.logout);

module.exports = router;