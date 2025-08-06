const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../database/connection');

class Pescador extends Model {}

Pescador.init({
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  nome: {
    type: DataTypes.STRING,
    allowNull: false
  },
  cpf: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      len: {
        args: [11, 14],
        msg: 'CPF deve ter entre 11 e 14 caracteres'
      }
    }
  },
  telefone: {
    type: DataTypes.STRING,
    validate: {
      len: {
        args: [0, 15],
        msg: 'Telefone deve ter no máximo 15 caracteres'
      }
    }
  },
  endereco: {
    type: DataTypes.STRING
  },
  data_entrada: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  situacao: {
    type: DataTypes.ENUM('ativo', 'inativo'),
    defaultValue: 'ativo'
  }
}, {
  sequelize,
  modelName: 'pescador',
  tableName: 'pescadores'
});

module.exports = Pescador;