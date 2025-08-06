/**
 * Script para atualizar manualmente o status de um pagamento no banco de dados
 * 
 * Uso: node atualizar_status_pagamento.js [id_pagamento] [novo_status]
 * 
 * Exemplos de status: pendente, confirmado, cancelado
 */

require('dotenv').config();
const { Sequelize, DataTypes } = require('sequelize');

// Obter argumentos da linha de comando
const pagamentoId = process.argv[2];
const novoStatus = process.argv[3];

// Validar argumentos
if (!pagamentoId || !novoStatus) {
  console.error('Por favor, forneça o ID do pagamento e o novo status como argumentos.');
  console.log('Uso: node atualizar_status_pagamento.js [id_pagamento] [novo_status]');
  console.log('Exemplos de status: pendente, confirmado, cancelado');
  process.exit(1);
}

// Validar status
const statusValidos = ['pendente', 'confirmado', 'cancelado'];
if (!statusValidos.includes(novoStatus)) {
  console.error(`Status inválido: ${novoStatus}`);
  console.log('Status válidos:', statusValidos.join(', '));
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
  }
}, {
  tableName: 'pagamentos',
  timestamps: true,
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
});

// Função principal
async function atualizarStatusPagamento() {
  try {
    // Testar conexão com o banco de dados
    await sequelize.authenticate();
    console.log('Conexão com o banco de dados estabelecida com sucesso.');
    
    // Buscar pagamento pelo ID
    let pagamento = await Pagamento.findByPk(pagamentoId);
    
    if (!pagamento) {
      console.log(`Pagamento com ID ${pagamentoId} não encontrado.`);
      
      // Tentar buscar por referência externa
      console.log('Tentando buscar por referência externa...');
      pagamento = await Pagamento.findOne({
        where: { referencia_externa: pagamentoId }
      });
      
      if (!pagamento) {
        console.log('Pagamento não encontrado por referência externa.');
        return;
      }
      
      console.log(`Pagamento encontrado por referência externa: ID ${pagamento.id}`);
    }
    
    // Exibir status atual
    console.log(`Status atual: ${pagamento.status}`);
    
    // Atualizar status
    await pagamento.update({ status: novoStatus });
    
    console.log(`Status atualizado para: ${novoStatus}`);
    console.log('Detalhes do pagamento atualizado:');
    console.log(pagamento.toJSON());
    
  } catch (error) {
    console.error('Erro ao atualizar status do pagamento:', error);
  } finally {
    // Fechar conexão com o banco de dados
    await sequelize.close();
  }
}

// Executar função principal
atualizarStatusPagamento();