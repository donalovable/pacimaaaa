const { Pagamento, Pescador, Usuario } = require('../models');
const { Op } = require('sequelize');
const { sequelize } = require('../database/connection');

class DashboardController {
  /**
   * Obtém dados para o dashboard
   */
  async getDashboardData(req, res) {
    try {
      // Obter data de hoje (início e fim do dia)
      const hoje = new Date();
      const inicioHoje = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate(), 0, 0, 0);
      const fimHoje = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate(), 23, 59, 59);
      
      // 1. Contadores
      // Pagamentos de hoje
      const pagamentosHoje = await Pagamento.count({
        where: {
          data_hora: {
            [Op.between]: [inicioHoje, fimHoje]
          },
          status: 'confirmado'
        }
      });
      
      // Valor total de hoje
      const valorHojeResult = await Pagamento.findOne({
        attributes: [
          [sequelize.fn('SUM', sequelize.col('valor')), 'total']
        ],
        where: {
          data_hora: {
            [Op.between]: [inicioHoje, fimHoje]
          },
          status: 'confirmado'
        },
        raw: true
      });
      const valorHoje = valorHojeResult.total || 0;
      
      // Pescadores ativos
      const pescadoresAtivos = await Pescador.count({
        where: {
          situacao: 'ativo'
        }
      });
      
      // 2. Pagamentos recentes
      const recentPayments = await Pagamento.findAll({
        include: [{
          model: Pescador,
          as: 'pescador',
          attributes: ['nome']
        }],
        where: {
          status: 'confirmado'
        },
        order: [['data_hora', 'DESC']],
        limit: 5
      });
      
      // 3. Dados para gráficos
      // Métodos de pagamento
      const paymentMethodsData = await Pagamento.findAll({
        attributes: [
          'forma_pagamento',
          [sequelize.fn('SUM', sequelize.col('valor')), 'total']
        ],
        where: {
          status: 'confirmado',
          // Últimos 30 dias
          data_hora: {
            [Op.gte]: new Date(new Date() - 30 * 24 * 60 * 60 * 1000)
          }
        },
        group: ['forma_pagamento'],
        raw: true
      });
      
      // Formatar dados para o gráfico
      const paymentMethods = paymentMethodsData.map(item => ({
        method: item.forma_pagamento,
        value: parseFloat(item.total)
      }));
      
      // Retornar dados formatados
      return res.json({
        counters: {
          pagamentosHoje,
          valorHoje,
          pescadoresAtivos
        },
        recentPayments,
        charts: {
          paymentMethods
        }
      });
    } catch (error) {
      console.error('Erro ao obter dados do dashboard:', error);
      return res.status(500).json({
        error: 'Erro ao obter dados do dashboard',
        message: error.message
      });
    }
  }
}

module.exports = new DashboardController();