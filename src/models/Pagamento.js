const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../database/connection');

class Pagamento extends Model {}

Pagamento.init({
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  valor: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  data_hora: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  forma_pagamento: {
    type: DataTypes.ENUM('pix', 'cartao', 'dinheiro'),
    allowNull: false
  },
  descricao: {
    type: DataTypes.STRING,
    allowNull: false
  },
  referencia_externa: {
    type: DataTypes.STRING,
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('pendente', 'confirmado', 'cancelado'),
    defaultValue: 'pendente'
  },
  pescador_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'pescadores',
      key: 'id'
    }
  },
  usuario_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'usuarios',
      key: 'id'
    }
  }
}, {
  sequelize,
  modelName: 'pagamento',
  tableName: 'pagamentos'
});

module.exports = Pagamento;