const { Usuario } = require('../models');
const { Op } = require('sequelize');

/**
 * Controlador para gerenciamento de usuários (funcionários)
 */
class UsuarioController {
  /**
   * Renderiza a página de listagem de usuários
   */
  async listar(req, res) {
    try {
      const { page = 1, search = '', cargo = '' } = req.query;
      const limit = 10;
      const offset = (page - 1) * limit;
      
      // Construir condições de busca
      const where = {};
      
      if (search) {
        where[Op.or] = [
          { nome: { [Op.like]: `%${search}%` } },
          { email: { [Op.like]: `%${search}%` } }
        ];
      }
      
      if (cargo && ['comum', 'administrador'].includes(cargo)) {
        where.cargo = cargo;
      }
      
      // Buscar usuários com paginação
      const { count, rows: usuarios } = await Usuario.findAndCountAll({
        where,
        limit,
        offset,
        order: [['nome', 'ASC']],
        attributes: { exclude: ['senha'] }
      });
      
      const totalPages = Math.ceil(count / limit);
      
      return res.render('usuarios/listar', {
        usuarios,
        currentPage: parseInt(page),
        totalPages,
        search,
        cargo
      });
    } catch (error) {
      console.error('Erro ao listar usuários:', error);
      req.flash('error_msg', 'Erro ao listar usuários');
      return res.redirect('/dashboard');
    }
  }

  /**
   * Renderiza a página de cadastro de usuário
   */
  renderCadastrar(req, res) {
    return res.render('usuarios/cadastrar');
  }

  /**
   * Processa o cadastro de um novo usuário
   */
  async cadastrar(req, res) {
    try {
      const { nome, email, senha, confirmar_senha, cargo } = req.body;
      
      // Validação básica
      if (!nome || !email || !senha || !confirmar_senha) {
        req.flash('error_msg', 'Todos os campos são obrigatórios');
        return res.redirect('/usuarios/cadastrar');
      }
      
      if (senha !== confirmar_senha) {
        req.flash('error_msg', 'As senhas não conferem');
        return res.redirect('/usuarios/cadastrar');
      }
      
      // Verificar se já existe usuário com o mesmo email
      const usuarioExistente = await Usuario.findOne({ where: { email } });
      if (usuarioExistente) {
        req.flash('error_msg', 'Já existe um usuário cadastrado com este e-mail');
        return res.redirect('/usuarios/cadastrar');
      }
      
      // Criar novo usuário
      await Usuario.create({
        nome,
        email,
        senha,
        cargo: cargo || 'comum',
        ativo: true
      });
      
      req.flash('success_msg', 'Usuário cadastrado com sucesso');
      return res.redirect('/usuarios');
    } catch (error) {
      console.error('Erro ao cadastrar usuário:', error);
      req.flash('error_msg', 'Erro ao cadastrar usuário');
      return res.redirect('/usuarios/cadastrar');
    }
  }

  /**
   * Renderiza a página de edição de usuário
   */
  async renderEditar(req, res) {
    try {
      const { id } = req.params;
      
      const usuario = await Usuario.findByPk(id, {
        attributes: { exclude: ['senha'] }
      });
      
      if (!usuario) {
        req.flash('error_msg', 'Usuário não encontrado');
        return res.redirect('/usuarios');
      }
      
      return res.render('usuarios/editar', { usuario });
    } catch (error) {
      console.error('Erro ao carregar dados do usuário:', error);
      req.flash('error_msg', 'Erro ao carregar dados do usuário');
      return res.redirect('/usuarios');
    }
  }

  /**
   * Processa a edição de um usuário
   */
  async editar(req, res) {
    try {
      const { id } = req.params;
      const { nome, email, cargo, ativo } = req.body;
      
      // Validação básica
      if (!nome || !email) {
        req.flash('error_msg', 'Nome e e-mail são campos obrigatórios');
        return res.redirect(`/usuarios/editar/${id}`);
      }
      
      // Buscar usuário
      const usuario = await Usuario.findByPk(id);
      
      if (!usuario) {
        req.flash('error_msg', 'Usuário não encontrado');
        return res.redirect('/usuarios');
      }
      
      // Verificar se o email já está em uso por outro usuário
      if (email !== usuario.email) {
        const usuarioExistente = await Usuario.findOne({ where: { email } });
        if (usuarioExistente) {
          req.flash('error_msg', 'Já existe um usuário cadastrado com este e-mail');
          return res.redirect(`/usuarios/editar/${id}`);
        }
      }
      
      // Atualizar dados do usuário
      await usuario.update({
        nome,
        email,
        cargo,
        ativo: ativo === 'true'
      });
      
      req.flash('success_msg', 'Usuário atualizado com sucesso');
      return res.redirect('/usuarios');
    } catch (error) {
      console.error('Erro ao editar usuário:', error);
      req.flash('error_msg', 'Erro ao editar usuário');
      return res.redirect(`/usuarios/editar/${req.params.id}`);
    }
  }

  /**
   * Renderiza a página de redefinição de senha
   */
  async renderRedefinirSenha(req, res) {
    try {
      const { id } = req.params;
      
      const usuario = await Usuario.findByPk(id, {
        attributes: ['id', 'nome', 'email']
      });
      
      if (!usuario) {
        req.flash('error_msg', 'Usuário não encontrado');
        return res.redirect('/usuarios');
      }
      
      return res.render('usuarios/redefinir-senha', { usuario });
    } catch (error) {
      console.error('Erro ao carregar página de redefinição de senha:', error);
      req.flash('error_msg', 'Erro ao carregar página de redefinição de senha');
      return res.redirect('/usuarios');
    }
  }

  /**
   * Processa a redefinição de senha de um usuário
   */
  async redefinirSenha(req, res) {
    try {
      const { id } = req.params;
      const { senha, confirmar_senha } = req.body;
      
      // Validação básica
      if (!senha || !confirmar_senha) {
        req.flash('error_msg', 'Todos os campos são obrigatórios');
        return res.redirect(`/usuarios/redefinir-senha/${id}`);
      }
      
      if (senha !== confirmar_senha) {
        req.flash('error_msg', 'As senhas não conferem');
        return res.redirect(`/usuarios/redefinir-senha/${id}`);
      }
      
      // Buscar usuário
      const usuario = await Usuario.findByPk(id);
      
      if (!usuario) {
        req.flash('error_msg', 'Usuário não encontrado');
        return res.redirect('/usuarios');
      }
      
      // Atualizar senha
      usuario.senha = senha;
      await usuario.save();
      
      req.flash('success_msg', 'Senha redefinida com sucesso');
      return res.redirect('/usuarios');
    } catch (error) {
      console.error('Erro ao redefinir senha:', error);
      req.flash('error_msg', 'Erro ao redefinir senha');
      return res.redirect(`/usuarios/redefinir-senha/${req.params.id}`);
    }
  }

  /**
   * Altera o status de um usuário (ativo/inativo)
   */
  async alterarStatus(req, res) {
    try {
      const { id } = req.params;
      const { ativo } = req.body;
      
      // Validação básica
      if (ativo === undefined) {
        req.flash('error_msg', 'Status inválido');
        return res.redirect('/usuarios');
      }
      
      // Buscar usuário
      const usuario = await Usuario.findByPk(id);
      
      if (!usuario) {
        req.flash('error_msg', 'Usuário não encontrado');
        return res.redirect('/usuarios');
      }
      
      // Impedir desativação do próprio usuário
      if (usuario.id === req.session.user.id && ativo === 'false') {
        req.flash('error_msg', 'Você não pode desativar seu próprio usuário');
        return res.redirect('/usuarios');
      }
      
      // Atualizar status
      await usuario.update({
        ativo: ativo === 'true'
      });
      
      req.flash('success_msg', `Usuário ${ativo === 'true' ? 'ativado' : 'desativado'} com sucesso`);
      return res.redirect('/usuarios');
    } catch (error) {
      console.error('Erro ao alterar status do usuário:', error);
      req.flash('error_msg', 'Erro ao alterar status do usuário');
      return res.redirect('/usuarios');
    }
  }
}

module.exports = new UsuarioController();