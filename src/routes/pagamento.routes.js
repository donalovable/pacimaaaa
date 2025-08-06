const express = require('express');
const router = express.Router();
const pagamentoController = require('../controllers/pagamento.controller');

// Listagem de pagamentos
router.get('/', pagamentoController.listar);

// Novo pagamento
router.get('/novo', pagamentoController.renderNovo);

// Processar pagamentos por tipo
router.post('/novo/dinheiro', pagamentoController.novoPagamentoDinheiro);
router.post('/novo/pix', pagamentoController.novoPagamentoPix);
router.post('/novo/cartao', pagamentoController.novoPagamentoCartao);

// Detalhes do pagamento
router.get('/detalhes/:id', pagamentoController.detalhes);

// Confirmação e cancelamento manual
router.post('/confirmar/:id', pagamentoController.confirmarPagamento);
router.post('/cancelar/:id', pagamentoController.cancelarPagamento);

module.exports = router;