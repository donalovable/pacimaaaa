const { Usuario } = require('../models');

/**
 * Controlador para autenticação de usuários
 */
class AuthController {
  /**
   * Renderiza a página de login
   */
  renderLogin(req, res) {
    return res.render('auth/login');
  }

  /**
   * Processa o login do usuário
   */
  async login(req, res) {
    try {
      const { email, senha } = req.body;

      // Validação básica
      if (!email || !senha) {
        req.flash('error_msg', 'Todos os campos são obrigatórios');
        return res.redirect('/');
      }

      // Busca o usuário pelo email
      const usuario = await Usuario.findOne({ where: { email } });

      // Verifica se o usuário existe
      if (!usuario) {
        req.flash('error_msg', 'Usuário não encontrado');
        return res.redirect('/');
      }

      // Verifica se o usuário está ativo
      if (!usuario.ativo) {
        req.flash('error_msg', 'Usuário inativo. Entre em contato com o administrador');
        return res.redirect('/');
      }

      // Verifica a senha
      const senhaCorreta = await usuario.verificarSenha(senha);
      console.log(senhaCorreta)
      console.log("essa e a senha", senha);
      if (!senhaCorreta) {
        req.flash('error_msg', 'Senha incorreta');
        return res.redirect('/');
      }

      // Cria a sessão do usuário
      req.session.user = {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        cargo: usuario.cargo
      };

      req.flash('success_msg', 'Login realizado com sucesso');
      return res.redirect('/dashboard');
    } catch (error) {
      console.error('Erro ao fazer login:', error);
      req.flash('error_msg', 'Erro ao fazer login');
      return res.redirect('/');
    }
  }

  /**
   * Renderiza a página de dashboard
   */
  renderDashboard(req, res) {
    return res.render('dashboard', {
      user: req.session.user
    });
  }

  /**
   * Realiza o logout do usuário
   */
  logout(req, res) {
    req.session.destroy((err) => {
      if (err) {
        console.error('Erro ao fazer logout:', err);
        return res.redirect('/dashboard');
      }
      
      return res.redirect('/');
    });
  }

  /**
   * Renderiza a página de alteração de senha
   */
  renderAlterarSenha(req, res) {
    return res.render('auth/alterar-senha');
  }

  /**
   * Processa a alteração de senha do usuário
   */
  async alterarSenha(req, res) {
    try {
      const { senha_atual, nova_senha, confirmar_senha } = req.body;
      const userId = req.session.user.id;

      // Validação básica
      if (!senha_atual || !nova_senha || !confirmar_senha) {
        req.flash('error_msg', 'Todos os campos são obrigatórios');
        return res.redirect('/alterar-senha');
      }

      if (nova_senha !== confirmar_senha) {
        req.flash('error_msg', 'As senhas não conferem');
        return res.redirect('/alterar-senha');
      }

      // Busca o usuário
      const usuario = await Usuario.findByPk(userId);

      // Verifica a senha atual
      const senhaCorreta = await usuario.verificarSenha(senha_atual);
      if (!senhaCorreta) {
        req.flash('error_msg', 'Senha atual incorreta');
        return res.redirect('/alterar-senha');
      }

      // Atualiza a senha
      usuario.senha = nova_senha;
      await usuario.save();

      req.flash('success_msg', 'Senha alterada com sucesso');
      return res.redirect('/dashboard');
    } catch (error) {
      console.error('Erro ao alterar senha:', error);
      req.flash('error_msg', 'Erro ao alterar senha');
      return res.redirect('/alterar-senha');
    }
  }
}

module.exports = new AuthController();