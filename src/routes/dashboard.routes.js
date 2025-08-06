const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboard.controller');
const { verificarAutenticacao } = require('../middlewares/auth.middleware');

// Rota para obter dados do dashboard
router.get('/data', verificarAutenticacao, dashboardController.getDashboardData);

module.exports = router;