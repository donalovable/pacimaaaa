// Script para verificar senhas no banco de dados
require('dotenv').config();
const { Usuario } = require('../src/models');
const bcrypt = require('bcryptjs');

/**
 * Script para verificar senhas no banco de dados
 * Uso: node scripts/verificar_senha.js <email> <senha_para_testar>
 */
async function verificarSenha() {
  try {
    // Obter email e senha dos argumentos da linha de comando
    const args = process.argv.slice(2);
    
    if (args.length < 2) {
      console.error('Uso: node scripts/verificar_senha.js <email> <senha_para_testar>');
      process.exit(1);
    }
    
    const email = args[0];
    const senhaParaTestar = args[1];
    
    // Buscar usuário no banco de dados
    const usuario = await Usuario.findOne({ where: { email } });
    
    if (!usuario) {
      console.error(`Usuário com email ${email} não encontrado`);
      process.exit(1);
    }
    
    console.log('Informações do usuário:');
    console.log(`ID: ${usuario.id}`);
    console.log(`Nome: ${usuario.nome}`);
    console.log(`Email: ${usuario.email}`);
    console.log(`Cargo: ${usuario.cargo}`);
    console.log(`Ativo: ${usuario.ativo ? 'Sim' : 'Não'}`);
    console.log(`Hash da senha armazenada: ${usuario.senha}`);
    
    // Verificar a senha usando bcrypt diretamente
    const senhaCorreta = await bcrypt.compare(senhaParaTestar, usuario.senha);
    console.log(`\nVerificação direta com bcrypt:`);
    console.log(`Senha fornecida: ${senhaParaTestar}`);
    console.log(`Resultado da comparação: ${senhaCorreta ? 'SENHA CORRETA' : 'SENHA INCORRETA'}`);
    
    // Verificar a senha usando o método do modelo
    const senhaCorretaModelo = await usuario.verificarSenha(senhaParaTestar);
    console.log(`\nVerificação usando método do modelo:`);
    console.log(`Senha fornecida: ${senhaParaTestar}`);
    console.log(`Resultado da comparação: ${senhaCorretaModelo ? 'SENHA CORRETA' : 'SENHA INCORRETA'}`);
    
    // Informações adicionais para debug
    console.log('\nInformações adicionais para debug:');
    console.log('Versão do bcrypt:', bcrypt.version || 'Não disponível');
    
    process.exit(0);
  } catch (error) {
    console.error('Erro ao verificar senha:', error);
    process.exit(1);
  }
}

// Executar a função principal
verificarSenha();