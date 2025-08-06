/**
 * Script para migrar dados do MongoDB para MySQL
 * 
 * Este script deve ser executado após configurar o MySQL e antes de desativar o MongoDB.
 * Ele lê os dados do MongoDB e os insere no MySQL usando Sequelize.
 * 
 * Uso: node scripts/migracao_dados.js
 */

// Carregar variáveis de ambiente
require('dotenv').config();

// Importar dependências
const mongoose = require('mongoose');
const { sequelize } = require('../src/database/connection');

// Importar modelos MongoDB
const MongoUsuario = require('../src/models/Usuario');
const MongoPescador = require('../src/models/Pescador');
const MongoPagamento = require('../src/models/Pagamento');

// Importar modelos Sequelize (certifique-se de que os arquivos .mysql foram renomeados)
const { Usuario, Pescador, Pagamento } = require('../src/models');

// Função para conectar ao MongoDB
const connectMongoDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/sistema-pagamentos', {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('Conectado ao MongoDB');
  } catch (error) {
    console.error(`Erro ao conectar ao MongoDB: ${error.message}`);
    process.exit(1);
  }
};

// Função para migrar usuários
const migrarUsuarios = async () => {
  try {
    console.log('Migrando usuários...');
    
    // Buscar todos os usuários do MongoDB
    const mongoUsuarios = await MongoUsuario.find();
    console.log(`Encontrados ${mongoUsuarios.length} usuários no MongoDB`);
    
    // Mapear e inserir no MySQL
    for (const mongoUsuario of mongoUsuarios) {
      await Usuario.create({
        nome: mongoUsuario.nome,
        email: mongoUsuario.email,
        senha: mongoUsuario.senha, // A senha já está com hash
        cargo: mongoUsuario.cargo,
        ativo: mongoUsuario.ativo,
        created_at: mongoUsuario.createdAt,
        updated_at: mongoUsuario.updatedAt
      });
    }
    
    console.log('Migração de usuários concluída');
  } catch (error) {
    console.error(`Erro ao migrar usuários: ${error.message}`);
    throw error;
  }
};

// Função para migrar pescadores
const migrarPescadores = async () => {
  try {
    console.log('Migrando pescadores...');
    
    // Buscar todos os pescadores do MongoDB
    const mongoPescadores = await MongoPescador.find();
    console.log(`Encontrados ${mongoPescadores.length} pescadores no MongoDB`);
    
    // Mapear IDs do MongoDB para IDs do MySQL
    const pescadorIdMap = new Map();
    
    // Mapear e inserir no MySQL
    for (const mongoPescador of mongoPescadores) {
      const novoPescador = await Pescador.create({
        nome: mongoPescador.nome,
        cpf: mongoPescador.cpf,
        telefone: mongoPescador.telefone,
        endereco: mongoPescador.endereco,
        data_entrada: mongoPescador.data_entrada,
        situacao: mongoPescador.situacao,
        created_at: mongoPescador.createdAt,
        updated_at: mongoPescador.updatedAt
      });
      
      // Armazenar mapeamento de IDs
      pescadorIdMap.set(mongoPescador._id.toString(), novoPescador.id);
    }
    
    console.log('Migração de pescadores concluída');
    return pescadorIdMap;
  } catch (error) {
    console.error(`Erro ao migrar pescadores: ${error.message}`);
    throw error;
  }
};

// Função para migrar pagamentos
const migrarPagamentos = async (pescadorIdMap, usuarioIdMap) => {
  try {
    console.log('Migrando pagamentos...');
    
    // Buscar todos os pagamentos do MongoDB
    const mongoPagamentos = await MongoPagamento.find();
    console.log(`Encontrados ${mongoPagamentos.length} pagamentos no MongoDB`);
    
    // Mapear e inserir no MySQL
    for (const mongoPagamento of mongoPagamentos) {
      // Obter IDs mapeados
      const pescadorId = pescadorIdMap.get(mongoPagamento.pescador.toString());
      const usuarioId = usuarioIdMap.get(mongoPagamento.usuario.toString());
      
      if (!pescadorId || !usuarioId) {
        console.warn(`Ignorando pagamento ${mongoPagamento._id}: referência não encontrada`);
        continue;
      }
      
      await Pagamento.create({
        valor: mongoPagamento.valor,
        data_hora: mongoPagamento.data_hora,
        forma_pagamento: mongoPagamento.forma_pagamento,
        descricao: mongoPagamento.descricao,
        referencia_externa: mongoPagamento.referencia_externa,
        status: mongoPagamento.status,
        pescador_id: pescadorId,
        usuario_id: usuarioId,
        created_at: mongoPagamento.createdAt,
        updated_at: mongoPagamento.updatedAt
      });
    }
    
    console.log('Migração de pagamentos concluída');
  } catch (error) {
    console.error(`Erro ao migrar pagamentos: ${error.message}`);
    throw error;
  }
};

// Função para obter mapeamento de IDs de usuários
const obterUsuarioIdMap = async () => {
  try {
    // Buscar todos os usuários do MongoDB
    const mongoUsuarios = await MongoUsuario.find();
    
    // Buscar todos os usuários do MySQL
    const mysqlUsuarios = await Usuario.findAll();
    
    // Criar mapeamento por email (assumindo que email é único)
    const usuarioIdMap = new Map();
    
    for (const mongoUsuario of mongoUsuarios) {
      const mysqlUsuario = mysqlUsuarios.find(u => u.email === mongoUsuario.email);
      if (mysqlUsuario) {
        usuarioIdMap.set(mongoUsuario._id.toString(), mysqlUsuario.id);
      }
    }
    
    return usuarioIdMap;
  } catch (error) {
    console.error(`Erro ao obter mapeamento de usuários: ${error.message}`);
    throw error;
  }
};

// Função principal
const migrarDados = async () => {
  try {
    // Conectar ao MongoDB
    await connectMongoDB();
    
    // Conectar ao MySQL
    await sequelize.authenticate();
    
    // Iniciar transação
    const transaction = await sequelize.transaction();
    
    try {
      // Migrar dados
      await migrarUsuarios();
      const usuarioIdMap = await obterUsuarioIdMap();
      const pescadorIdMap = await migrarPescadores();
      await migrarPagamentos(pescadorIdMap, usuarioIdMap);
      
      // Commit da transação
      await transaction.commit();
      console.log('Migração concluída com sucesso!');
    } catch (error) {
      // Rollback em caso de erro
      await transaction.rollback();
      console.error('Erro durante a migração. Rollback executado.');
      throw error;
    }
  } catch (error) {
    console.error(`Erro na migração: ${error.message}`);
  } finally {
    // Fechar conexões
    await mongoose.disconnect();
    await sequelize.close();
    process.exit();
  }
};

// Executar migração
migrarDados();