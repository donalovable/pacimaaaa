const { Pescador, Pagamento } = require('../models');
const { Op } = require('sequelize');

/**
 * Controlador para gerenciamento de pescadores
 */
class PescadorController {
  /**
   * Renderiza a página de listagem de pescadores
   */
  async listar(req, res) {
    try {
      const { page = 1, search = '', situacao = '' } = req.query;
      const limit = 10;
      const offset = (page - 1) * limit;
      
      // Construir condições de busca
      const where = {};
      
      if (search) {
        where[Op.or] = [
          { nome: { [Op.like]: `%${search}%` } },
          { cpf: { [Op.like]: `%${search}%` } }
        ];
      }
      
      if (situacao && ['ativo', 'inativo'].includes(situacao)) {
        where.situacao = situacao;
      }
      
      // Buscar pescadores com paginação
      const { count, rows: pescadores } = await Pescador.findAndCountAll({
        where,
        limit,
        offset,
        order: [['nome', 'ASC']]
      });
      
      const totalPages = Math.ceil(count / limit);
      
      return res.render('pescadores/listar', {
        pescadores,
        currentPage: parseInt(page),
        totalPages,
        search,
        situacao
      });
    } catch (error) {
      console.error('Erro ao listar pescadores:', error);
      req.flash('error_msg', 'Erro ao listar pescadores');
      return res.redirect('/dashboard');
    }
  }

  /**
   * Renderiza a página de cadastro de pescador
   */
  renderCadastrar(req, res) {
    return res.render('pescadores/cadastrar');
  }

  /**
   * Processa o cadastro de um novo pescador
   */
  async cadastrar(req, res) {
    try {
      const { nome, cpf, telefone, endereco, data_entrada, situacao } = req.body;
      
      // Validação básica
      if (!nome || !cpf) {
        req.flash('error_msg', 'Nome e CPF são campos obrigatórios');
        return res.redirect('/pescadores/cadastrar');
      }
      
      // Verificar se já existe pescador com o mesmo CPF
      const pescadorExistente = await Pescador.findOne({ where: { cpf } });
      if (pescadorExistente) {
        req.flash('error_msg', 'Já existe um pescador cadastrado com este CPF');
        return res.redirect('/pescadores/cadastrar');
      }
      
      // Criar novo pescador
      await Pescador.create({
        nome,
        cpf: cpf.replace(/[^0-9]/g, ''), // Remove caracteres não numéricos
        telefone,
        endereco,
        data_entrada: data_entrada || new Date(),
        situacao: situacao || 'ativo'
      });
      
      req.flash('success_msg', 'Pescador cadastrado com sucesso');
      return res.redirect('/pescadores');
    } catch (error) {
      console.error('Erro ao cadastrar pescador:', error);
      req.flash('error_msg', 'Erro ao cadastrar pescador');
      return res.redirect('/pescadores/cadastrar');
    }
  }

  /**
   * Renderiza a página de edição de pescador
   */
  async renderEditar(req, res) {
    try {
      const { id } = req.params;
      
      const pescador = await Pescador.findByPk(id);
      
      if (!pescador) {
        req.flash('error_msg', 'Pescador não encontrado');
        return res.redirect('/pescadores');
      }
      
      return res.render('pescadores/editar', { pescador });
    } catch (error) {
      console.error('Erro ao carregar dados do pescador:', error);
      req.flash('error_msg', 'Erro ao carregar dados do pescador');
      return res.redirect('/pescadores');
    }
  }

  /**
   * Processa a edição de um pescador
   */
  async editar(req, res) {
    try {
      const { id } = req.params;
      const { nome, cpf, telefone, endereco, data_entrada, situacao } = req.body;
      
      // Validação básica
      if (!nome || !cpf) {
        req.flash('error_msg', 'Nome e CPF são campos obrigatórios');
        return res.redirect(`/pescadores/editar/${id}`);
      }
      
      // Buscar pescador
      const pescador = await Pescador.findByPk(id);
      
      if (!pescador) {
        req.flash('error_msg', 'Pescador não encontrado');
        return res.redirect('/pescadores');
      }
      
      // Verificar se o CPF já está em uso por outro pescador
      const cpfLimpo = cpf.replace(/[^0-9]/g, '');
      if (cpfLimpo !== pescador.cpf) {
        const pescadorExistente = await Pescador.findOne({ where: { cpf: cpfLimpo } });
        if (pescadorExistente) {
          req.flash('error_msg', 'Já existe um pescador cadastrado com este CPF');
          return res.redirect(`/pescadores/editar/${id}`);
        }
      }
      
      // Atualizar dados do pescador
      await pescador.update({
        nome,
        cpf: cpfLimpo,
        telefone,
        endereco,
        data_entrada,
        situacao
      });
      
      req.flash('success_msg', 'Pescador atualizado com sucesso');
      return res.redirect('/pescadores');
    } catch (error) {
      console.error('Erro ao editar pescador:', error);
      req.flash('error_msg', 'Erro ao editar pescador');
      return res.redirect(`/pescadores/editar/${req.params.id}`);
    }
  }

  /**
   * Renderiza a página de detalhes do pescador
   */
  async detalhes(req, res) {
    try {
      const { id } = req.params;
      
      const pescador = await Pescador.findByPk(id, {
        include: [
          {
            model: Pagamento,
            as: 'pagamentos',
            limit: 5,
            order: [['data_hora', 'DESC']],
            include: [{ association: 'funcionario', attributes: ['nome'] }]
          }
        ]
      });
      
      if (!pescador) {
        req.flash('error_msg', 'Pescador não encontrado');
        return res.redirect('/pescadores');
      }
      
      // Calcular estatísticas de pagamentos
      const totalPagamentos = await Pagamento.count({ where: { pescador_id: id } });
      const valorTotal = await Pagamento.sum('valor', { where: { pescador_id: id, status: 'confirmado' } });
      
      return res.render('pescadores/detalhes', {
        pescador,
        totalPagamentos,
        valorTotal: valorTotal || 0
      });
    } catch (error) {
      console.error('Erro ao carregar detalhes do pescador:', error);
      req.flash('error_msg', 'Erro ao carregar detalhes do pescador');
      return res.redirect('/pescadores');
    }
  }

  /**
   * Altera a situação do pescador (ativo/inativo)
   */
  async alterarSituacao(req, res) {
    try {
      const { id } = req.params;
      const { situacao } = req.body;
      
      if (!['ativo', 'inativo'].includes(situacao)) {
        req.flash('error_msg', 'Situação inválida');
        return res.redirect('/pescadores');
      }
      
      const pescador = await Pescador.findByPk(id);
      
      if (!pescador) {
        req.flash('error_msg', 'Pescador não encontrado');
        return res.redirect('/pescadores');
      }
      
      await pescador.update({ situacao });
      
      req.flash('success_msg', `Pescador ${situacao === 'ativo' ? 'ativado' : 'inativado'} com sucesso`);
      return res.redirect('/pescadores');
    } catch (error) {
      console.error('Erro ao alterar situação do pescador:', error);
      req.flash('error_msg', 'Erro ao alterar situação do pescador');
      return res.redirect('/pescadores');
    }
  }

  /**
   * Busca pescadores para seleção em formulários (usado em AJAX)
   */
  async buscarPescadores(req, res) {
    try {
      const { q } = req.query;
      
      if (!q || q.length < 3) {
        return res.json([]);
      }
      
      const pescadores = await Pescador.findAll({
        where: {
          [Op.or]: [
            { nome: { [Op.like]: `%${q}%` } },
            { cpf: { [Op.like]: `%${q}%` } }
          ],
          situacao: 'ativo'
        },
        limit: 10,
        attributes: ['id', 'nome', 'cpf']
      });
      
      return res.json(pescadores);
    } catch (error) {
      console.error('Erro ao buscar pescadores:', error);
      return res.status(500).json({ error: 'Erro ao buscar pescadores' });
    }
  }
}

module.exports = new PescadorController();