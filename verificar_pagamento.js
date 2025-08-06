/**
 * Script para verificar o status de um pagamento no banco de dados
 * 
 * Uso: node verificar_pagamento.js [id_pagamento]
 */

require('dotenv').config();
const { Sequelize, DataTypes } = require('sequelize');

// Obter ID do pagamento da linha de comando
const pagamentoId = process.argv[2];

if (!pagamentoId) {
  console.error('Por favor, forneça o ID do pagamento como argumento.');
  console.log('Uso: node verificar_pagamento.js [id_pagamento]');
  process.exit(1);
}

// Configurar conexão com o banco de dados
const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    dialect: 'mysql',
    logging: false
  }
);

// Definir modelo de Pagamento
const Pagamento = sequelize.define('Pagamento', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  pescadorId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  valor: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  status: {
    type: DataTypes.STRING,
    allowNull: false
  },
  metodo: {
    type: DataTypes.STRING,
    allowNull: false
  },
  referencia_externa: {
    type: DataTypes.STRING,
    allowNull: true
  },
  qr_code: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  qr_code_base64: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  ticket_url: {
    type: DataTypes.STRING,
    allowNull: true
  },
  data_expiracao: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  tableName: 'pagamentos',
  timestamps: true,
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
});

// Função principal
async function verificarPagamento() {
  try {
    // Testar conexão com o banco de dados
    await sequelize.authenticate();
    console.log('Conexão com o banco de dados estabelecida com sucesso.');
    
    // Buscar pagamento pelo ID
    const pagamento = await Pagamento.findByPk(pagamentoId);
    
    if (!pagamento) {
      console.log(`Pagamento com ID ${pagamentoId} não encontrado.`);
      
      // Tentar buscar por referência externa
      console.log('Tentando buscar por referência externa...');
      const pagamentoPorReferencia = await Pagamento.findOne({
        where: { referencia_externa: pagamentoId }
      });
      
      if (pagamentoPorReferencia) {
        console.log('Pagamento encontrado por referência externa:');
        console.log(pagamentoPorReferencia.toJSON());
      } else {
        console.log('Pagamento não encontrado por referência externa.');
      }
      
      return;
    }
    
    console.log('Detalhes do pagamento:');
    console.log(pagamento.toJSON());
    
    // Verificar se o pagamento está confirmado
    if (pagamento.status === 'confirmado') {
      console.log('\nO pagamento está CONFIRMADO! ✅');
    } else if (pagamento.status === 'pendente') {
      console.log('\nO pagamento está PENDENTE! ⏳');
    } else if (pagamento.status === 'cancelado') {
      console.log('\nO pagamento está CANCELADO! ❌');
    } else {
      console.log(`\nO pagamento está com status: ${pagamento.status}`);
    }
    
  } catch (error) {
    console.error('Erro ao verificar pagamento:', error);
  } finally {
    // Fechar conexão com o banco de dados
    await sequelize.close();
  }
}

// Executar função principal
verificarPagamento();