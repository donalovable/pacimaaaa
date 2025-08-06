const express = require('express');
const router = express.Router();
const usuarioController = require('../controllers/usuario.controller');
const { verificarAdmin } = require('../middlewares/auth.middleware');

// Middleware para verificar se o usuário é administrador em todas as rotas
router.use(verificarAdmin);

// Listagem de usuários
router.get('/', usuarioController.listar);

// Cadastro de usuário
router.get('/cadastrar', usuarioController.renderCadastrar);
router.post('/cadastrar', usuarioController.cadastrar);

// Edição de usuário
router.get('/editar/:id', usuarioController.renderEditar);
router.post('/editar/:id', usuarioController.editar);

// Redefinição de senha
router.get('/redefinir-senha/:id', usuarioController.renderRedefinirSenha);
router.post('/redefinir-senha/:id', usuarioController.redefinirSenha);

// Alterar status do usuário
router.post('/alterar-status/:id', usuarioController.alterarStatus);

module.exports = router;