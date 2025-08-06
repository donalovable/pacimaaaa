const express = require('express');
const router = express.Router();
const pescadorController = require('../controllers/pescador.controller');

// Listagem de pescadores
router.get('/', pescadorController.listar);

// Cadastro de pescador
router.get('/cadastrar', pescadorController.renderCadastrar);
router.post('/cadastrar', pescadorController.cadastrar);

// Edição de pescador
router.get('/editar/:id', pescadorController.renderEditar);
router.post('/editar/:id', pescadorController.editar);

// Detalhes do pescador
router.get('/detalhes/:id', pescadorController.detalhes);

// Alterar situação do pescador
router.post('/alterar-situacao/:id', pescadorController.alterarSituacao);

// Busca de pescadores (para uso em AJAX)
router.get('/buscar', pescadorController.buscarPescadores);

module.exports = router;