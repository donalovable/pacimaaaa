const { Sequelize } = require('sequelize');

// Configuração da conexão com o banco de dados MySQL
const sequelize = new Sequelize(
  process.env.DB_NAME || 'sistema_pagamentos',
  process.env.DB_USER || 'root',
  process.env.DB_PASSWORD || '',
  {
    host: process.env.DB_HOST || 'localhost',
    dialect: 'mysql',
    port: process.env.DB_PORT || 3306,
    logging: console.log,
    define: {
      timestamps: true,
      underscored: true,
      underscoredAll: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at'
    }
  }
);

// Função para testar e inicializar a conexão
const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('MySQL conectado com sucesso');
    return sequelize;
  } catch (error) {
    console.error(`Erro ao conectar ao MySQL: ${error.message}`);
    process.exit(1);
  }
};

// Exporta a função de conexão e a instância do Sequelize
module.exports = {
  connectDB,
  sequelize
};