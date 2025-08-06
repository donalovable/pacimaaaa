// Script para criar um usuário de teste com senha conhecida
require('dotenv').config();
const { Usuario } = require('../src/models');
const bcrypt = require('bcryptjs');

/**
 * Script para criar um usuário de teste com senha conhecida
 * Uso: node scripts/criar_usuario_teste.js <nome> <email> <senha>
 */
async function criarUsuarioTeste() {
  try {
    // Obter nome, email e senha dos argumentos da linha de comando
    const args = process.argv.slice(2);
    
    if (args.length < 3) {
      console.error('Uso: node scripts/criar_usuario_teste.js <nome> <email> <senha>');
      process.exit(1);
    }
    
    const nome = args[0];
    const email = args[1];
    const senha = args[2];
    
    // Verificar se já existe um usuário com este email
    const usuarioExistente = await Usuario.findOne({ where: { email } });
    
    if (usuarioExistente) {
      console.log(`Usuário com email ${email} já existe. Atualizando senha...`);
      
      // Gerar hash da senha manualmente para verificar
      const salt = await bcrypt.genSalt(10);
      const senhaHash = await bcrypt.hash(senha, salt);
      
      console.log('Hash gerado manualmente:', senhaHash);
      
      // Atualizar senha do usuário existente
      usuarioExistente.senha = senha; // O hook beforeSave irá criptografar a senha
      await usuarioExistente.save();
      
      console.log('Senha atualizada com sucesso!');
      console.log('Hash armazenado no banco:', usuarioExistente.senha);
    } else {
      // Criar novo usuário
      // Gerar hash da senha manualmente para verificar
      const salt = await bcrypt.genSalt(10);
      const senhaHash = await bcrypt.hash(senha, salt);
      
      console.log('Hash gerado manualmente:', senhaHash);
      
      // Criar usuário (o hook beforeSave irá criptografar a senha novamente)
      const novoUsuario = await Usuario.create({
        nome,
        email,
        senha, // O hook beforeSave irá criptografar a senha
        cargo: 'administrador',
        ativo: true
      });
      
      console.log('Usuário criado com sucesso!');
      console.log('ID:', novoUsuario.id);
      console.log('Nome:', novoUsuario.nome);
      console.log('Email:', novoUsuario.email);
      console.log('Hash armazenado no banco:', novoUsuario.senha);
    }
    
    // Verificar se a senha pode ser comparada corretamente
    const usuario = await Usuario.findOne({ where: { email } });
    const senhaCorreta = await bcrypt.compare(senha, usuario.senha);
    
    console.log('\nVerificação da senha:');
    console.log('Senha original:', senha);
    console.log('Hash final no banco:', usuario.senha);
    console.log('Resultado da comparação direta com bcrypt:', senhaCorreta ? 'SENHA CORRETA' : 'SENHA INCORRETA');
    
    const senhaCorretaModelo = await usuario.verificarSenha(senha);
    console.log('Resultado da comparação usando método do modelo:', senhaCorretaModelo ? 'SENHA CORRETA' : 'SENHA INCORRETA');
    
    process.exit(0);
  } catch (error) {
    console.error('Erro ao criar usuário de teste:', error);
    process.exit(1);
  }
}

// Executar a função principal
criarUsuarioTeste();