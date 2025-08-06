// Script para testar o processo de login com logs detalhados
require('dotenv').config();
const { Usuario } = require('../src/models');
const bcrypt = require('bcryptjs');

/**
 * Script para testar o processo de login com logs detalhados
 * Uso: node scripts/testar_login.js <email> <senha>
 */
async function testarLogin() {
  try {
    // Obter email e senha dos argumentos da linha de comando
    const args = process.argv.slice(2);
    
    if (args.length < 2) {
      console.error('Uso: node scripts/testar_login.js <email> <senha>');
      process.exit(1);
    }
    
    const email = args[0];
    const senha = args[1];
    
    console.log('=== TESTE DE LOGIN ===');
    console.log(`Email: ${email}`);
    console.log(`Senha: ${senha}`);
    console.log('=====================');
    
    // Buscar o usuário pelo email (simulando o processo de login)
    console.log('\n1. Buscando usuário pelo email...');
    const usuario = await Usuario.findOne({ where: { email } });
    
    if (!usuario) {
      console.error(`Usuário com email ${email} não encontrado`);
      process.exit(1);
    }
    
    console.log('Usuário encontrado:');
    console.log(`ID: ${usuario.id}`);
    console.log(`Nome: ${usuario.nome}`);
    console.log(`Email: ${usuario.email}`);
    console.log(`Cargo: ${usuario.cargo}`);
    console.log(`Ativo: ${usuario.ativo ? 'Sim' : 'Não'}`);
    console.log(`Hash da senha: ${usuario.senha}`);
    
    // Verificar se o usuário está ativo
    console.log('\n2. Verificando se o usuário está ativo...');
    if (!usuario.ativo) {
      console.log('Usuário inativo. Login seria negado.');
      process.exit(1);
    }
    console.log('Usuário está ativo.');
    
    // Verificar a senha usando o método do modelo
    console.log('\n3. Verificando senha usando o método do modelo...');
    console.time('Tempo de verificação (método do modelo)');
    const senhaCorretaModelo = await usuario.verificarSenha(senha);
    console.timeEnd('Tempo de verificação (método do modelo)');
    console.log(`Resultado: ${senhaCorretaModelo ? 'SENHA CORRETA' : 'SENHA INCORRETA'}`);
    
    // Verificar a senha usando bcrypt diretamente
    console.log('\n4. Verificando senha usando bcrypt diretamente...');
    console.time('Tempo de verificação (bcrypt direto)');
    const senhaCorretaBcrypt = await bcrypt.compare(senha, usuario.senha);
    console.timeEnd('Tempo de verificação (bcrypt direto)');
    console.log(`Resultado: ${senhaCorretaBcrypt ? 'SENHA CORRETA' : 'SENHA INCORRETA'}`);
    
    // Verificar se há discrepância entre os métodos
    console.log('\n5. Verificando consistência entre os métodos...');
    if (senhaCorretaModelo !== senhaCorretaBcrypt) {
      console.log('ALERTA: Há uma discrepância entre os métodos de verificação!');
    } else {
      console.log('Os métodos de verificação são consistentes.');
    }
    
    // Simular o resultado do login
    console.log('\n=== RESULTADO DO LOGIN ===');
    if (senhaCorretaModelo) {
      console.log('Login bem-sucedido!');
    } else {
      console.log('Login falhou: Senha incorreta');
    }
    
    // Informações adicionais para debug
    console.log('\n=== INFORMAÇÕES ADICIONAIS ===');
    console.log('Versão do Node.js:', process.version);
    console.log('Versão do bcrypt:', bcrypt.version || 'Não disponível');
    
    process.exit(0);
  } catch (error) {
    console.error('Erro ao testar login:', error);
    process.exit(1);
  }
}

// Executar a função principal
testarLogin();