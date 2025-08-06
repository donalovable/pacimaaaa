const { Pagamento, Pescador, Usuario } = require('../models');
const { Op } = require('sequelize');
const mercadoPagoService = require('../services/mercadopago.service');

/**
 * Controlador para gerenciamento de pagamentos
 */
class PagamentoController {
  /**
   * Renderiza a página de listagem de pagamentos
   */
  async listar(req, res) {
    try {
      const { 
        page = 1, 
        pescador = '', 
        data_inicio = '', 
        data_fim = '',
        forma_pagamento = '',
        funcionario = '',
        motivo = ''
      } = req.query;
      
      const limit = 10;
      const offset = (page - 1) * limit;
      
      // Construir condições de busca
      const where = {};
      
      if (pescador) {
        const pescadores = await Pescador.findAll({
          where: {
            [Op.or]: [
              { nome: { [Op.like]: `%${pescador}%` } },
              { cpf: { [Op.like]: `%${pescador}%` } }
            ]
          },
          attributes: ['id']
        });
        
        where.pescador_id = {
          [Op.in]: pescadores.map(p => p.id)
        };
      }
      
      if (data_inicio && data_fim) {
        where.data_hora = {
          [Op.between]: [new Date(data_inicio), new Date(data_fim + ' 23:59:59')]
        };
      } else if (data_inicio) {
        where.data_hora = {
          [Op.gte]: new Date(data_inicio)
        };
      } else if (data_fim) {
        where.data_hora = {
          [Op.lte]: new Date(data_fim + ' 23:59:59')
        };
      }
      
      if (forma_pagamento && ['pix', 'cartao', 'dinheiro'].includes(forma_pagamento)) {
        where.forma_pagamento = forma_pagamento;
      }
      
      if (funcionario) {
        const funcionarios = await Usuario.findAll({
          where: {
            nome: { [Op.like]: `%${funcionario}%` }
          },
          attributes: ['id']
        });
        
        where.usuario_id = {
          [Op.in]: funcionarios.map(f => f.id)
        };
      }
      
      if (motivo) {
        where.descricao = {
          [Op.like]: `%${motivo}%`
        };
      }
      
      // Buscar pagamentos com paginação
      const { count, rows: pagamentos } = await Pagamento.findAndCountAll({
        where,
        limit,
        offset,
        order: [['data_hora', 'DESC']],
        include: [
          { association: 'pescador', attributes: ['id', 'nome', 'cpf'] },
          { association: 'usuario', attributes: ['id', 'nome'] }
        ]
      });
      
      const totalPages = Math.ceil(count / limit);
      
      return res.render('pagamentos/listar', {
        pagamentos,
        currentPage: parseInt(page),
        totalPages,
        filtros: {
          pescador,
          data_inicio,
          data_fim,
          forma_pagamento,
          funcionario,
          motivo
        }
      });
    } catch (error) {
      console.error('Erro ao listar pagamentos:', error);
      req.flash('error_msg', 'Erro ao listar pagamentos');
      return res.redirect('/dashboard');
    }
  }

  /**
   * Renderiza a página de novo pagamento
   */
  async renderNovo(req, res) {
    try {
      // Carregar todos os pescadores ativos
      const pescadores = await Pescador.findAll({
        where: { situacao: 'ativo' },
        order: [['nome', 'ASC']]
      });
      
      return res.render('pagamentos/novo', {
        pescadores,
        pescadorSelecionado: req.query.pescador_id || ''
      });
    } catch (error) {
      console.error('Erro ao carregar página de novo pagamento:', error);
      req.flash('error_msg', 'Erro ao carregar página de novo pagamento');
      return res.redirect('/pagamentos');
    }
  }

  /**
   * Processa a criação de um novo pagamento em dinheiro
   */
  async novoPagamentoDinheiro(req, res) {
    try {
      const { pescador_id, valor, descricao } = req.body;
      const usuario_id = req.session.user.id;
      
      // Validação básica
      if (!pescador_id || !valor || !descricao) {
        req.flash('error_msg', 'Todos os campos são obrigatórios');
        return res.redirect('/pagamentos/novo');
      }
      
      // Verificar se o pescador existe
      const pescador = await Pescador.findByPk(pescador_id);
      if (!pescador) {
        req.flash('error_msg', 'Pescador não encontrado');
        return res.redirect('/pagamentos/novo');
      }
      
      // Criar pagamento
      const pagamento = await Pagamento.create({
        pescador_id,
        usuario_id,
        valor,
        descricao,
        forma_pagamento: 'dinheiro',
        status: 'confirmado', // Pagamento em dinheiro é confirmado imediatamente
        data_hora: new Date()
      });
      
      req.flash('success_msg', 'Pagamento em dinheiro registrado com sucesso');
      return res.redirect(`/pagamentos/detalhes/${pagamento.id}`);
    } catch (error) {
      console.error('Erro ao registrar pagamento em dinheiro:', error);
      req.flash('error_msg', 'Erro ao registrar pagamento em dinheiro');
      return res.redirect('/pagamentos/novo');
    }
  }

  /**
   * Processa a criação de um novo pagamento via PIX
   */
  async novoPagamentoPix(req, res) {
    try {
      const { pescador_id, valor, descricao } = req.body;
      const usuario_id = req.session.user.id;
      
      console.log('Dados recebidos para pagamento PIX:', { pescador_id, valor, descricao, usuario_id });
      
      // Validação básica
      if (!pescador_id || !valor || !descricao) {
        req.flash('error_msg', 'Todos os campos são obrigatórios');
        return res.redirect('/pagamentos/novo');
      }
      
      // Verificar se o pescador existe
      const pescador = await Pescador.findByPk(pescador_id);
      if (!pescador) {
        req.flash('error_msg', 'Pescador não encontrado');
        return res.redirect('/pagamentos/novo');
      }
      
      console.log('Pescador encontrado:', pescador.nome);
      
      // Criar QR Code PIX via Mercado Pago
      const dadosPagamento = {
        valor,
        descricao,
        pescadorNome: pescador.nome,
        pescadorId: pescador.id
      };
      
      console.log('Enviando dados para criação de QR Code PIX:', dadosPagamento);
      
      const pixData = await mercadoPagoService.criarQRCodePix(dadosPagamento);
      
      console.log('QR Code PIX gerado com sucesso:', pixData);
      
      // Criar pagamento no banco de dados
      const pagamento = await Pagamento.create({
        pescador_id,
        usuario_id,
        valor,
        descricao,
        forma_pagamento: 'pix',
        status: 'pendente',
        referencia_externa: pixData.id.toString(),
        data_hora: new Date()
      });
      
      // Renderizar página com QR Code
      return res.render('pagamentos/pix', {
        pagamento,
        pescador,
        qr_code: pixData.qr_code,
        qr_code_base64: pixData.qr_code_base64
      });
    } catch (error) {
      console.error('Erro ao gerar pagamento PIX:', error);
      console.error('Stack trace:', error.stack);
      req.flash('error_msg', `Erro ao gerar pagamento PIX: ${error.message}`);
      return res.redirect('/pagamentos/novo');
    }
  }

  /**
   * Processa a criação de um novo pagamento via cartão
   */
  async novoPagamentoCartao(req, res) {
    try {
      const { pescador_id, valor, descricao } = req.body;
      const usuario_id = req.session.user.id;
      
      // Validação básica
      if (!pescador_id || !valor || !descricao) {
        req.flash('error_msg', 'Todos os campos são obrigatórios');
        return res.redirect('/pagamentos/novo');
      }
      
      // Verificar se o pescador existe
      const pescador = await Pescador.findByPk(pescador_id);
      if (!pescador) {
        req.flash('error_msg', 'Pescador não encontrado');
        return res.redirect('/pagamentos/novo');
      }
      
      // Criar link de pagamento via Mercado Pago
      const dadosPagamento = {
        valor,
        descricao,
        pescadorNome: pescador.nome,
        pescadorId: pescador.id
      };
      
      const linkData = await mercadoPagoService.criarLinkPagamento(dadosPagamento);
      
      // Criar pagamento no banco de dados
      const pagamento = await Pagamento.create({
        pescador_id,
        usuario_id,
        valor,
        descricao,
        forma_pagamento: 'cartao',
        status: 'pendente',
        referencia_externa: linkData.id,
        data_hora: new Date()
      });
      
      // Renderizar página com link de pagamento
      return res.render('pagamentos/cartao', {
        pagamento,
        pescador,
        link_pagamento: process.env.NODE_ENV === 'production' ? linkData.init_point : linkData.sandbox_init_point
      });
    } catch (error) {
      console.error('Erro ao gerar pagamento com cartão:', error);
      req.flash('error_msg', 'Erro ao gerar pagamento com cartão');
      return res.redirect('/pagamentos/novo');
    }
  }

  /**
   * Renderiza a página de detalhes do pagamento
   */
  async detalhes(req, res) {
    try {
      const { id } = req.params;
      
      const pagamento = await Pagamento.findByPk(id, {
        include: [
          { association: 'pescador' },
          { association: 'usuario', attributes: ['id', 'nome'] }
        ]
      });
      
      if (!pagamento) {
        req.flash('error_msg', 'Pagamento não encontrado');
        return res.redirect('/pagamentos');
      }
      
      // Variáveis para armazenar dados de pagamento específicos
      let qrCodeData = null;
      let linkPagamento = null;
      
      // Se for pagamento pendente via Mercado Pago, verificar status atual
      if (pagamento.status === 'pendente' && pagamento.referencia_externa && ['pix', 'cartao'].includes(pagamento.forma_pagamento)) {
        try {
          const statusPagamento = await mercadoPagoService.verificarStatusPagamento(pagamento.referencia_externa);
          
          // Atualizar status se necessário
          if (statusPagamento.status === 'approved' && pagamento.status !== 'confirmado') {
            await pagamento.update({
              status: 'confirmado'
            });
            pagamento.status = 'confirmado';
          } else if (['rejected', 'cancelled'].includes(statusPagamento.status) && pagamento.status !== 'cancelado') {
            await pagamento.update({
              status: 'cancelado'
            });
            pagamento.status = 'cancelado';
          }
          
          // Se for pagamento PIX, recuperar dados do QR code
          if (pagamento.forma_pagamento === 'pix' && statusPagamento.transaction_details && statusPagamento.transaction_details.external_resource_url) {
            try {
              // Recuperar dados do QR code
              const pixData = await mercadoPagoService.obterDadosQRCode(pagamento.referencia_externa);
              if (pixData) {
                qrCodeData = {
                  qrcode: `data:image/png;base64,${pixData.qr_code_base64}`,
                  copia_cola: pixData.qr_code
                };
              }
            } catch (pixError) {
              console.error('Erro ao recuperar dados do QR code:', pixError);
              // Não interrompe o fluxo, apenas loga o erro
            }
          }
          
          // Se for pagamento com cartão, recuperar link de pagamento
          if (pagamento.forma_pagamento === 'cartao') {
            linkPagamento = process.env.NODE_ENV === 'production' 
              ? statusPagamento.init_point 
              : statusPagamento.sandbox_init_point;
          }
        } catch (error) {
          console.error('Erro ao verificar status do pagamento:', error);
          // Não interrompe o fluxo, apenas loga o erro
        }
      }
      
      return res.render('pagamentos/detalhes', { 
        pagamento,
        qrCodeData,
        linkPagamento
      });
    } catch (error) {
      console.error('Erro ao carregar detalhes do pagamento:', error);
      req.flash('error_msg', 'Erro ao carregar detalhes do pagamento');
      return res.redirect('/pagamentos');
    }
  }

  /**
   * Processa o webhook do Mercado Pago
   * Esta função recebe notificações automáticas do Mercado Pago quando um pagamento é realizado
   */
  async webhookMercadoPago(req, res) {
    try {
      console.log('Webhook do Mercado Pago recebido:', JSON.stringify(req.body));
      const notificacao = req.body;
      
      // Processar apenas notificações de pagamento
      if (notificacao.type !== 'payment') {
        console.log('Notificação ignorada, não é do tipo payment:', notificacao.type);
        return res.status(200).end();
      }
      
      console.log('Processando notificação de pagamento, ID:', notificacao.data.id);
      const dadosPagamento = await mercadoPagoService.processarWebhook(notificacao);
      
      if (!dadosPagamento) {
        console.log('Nenhum dado de pagamento retornado pelo serviço');
        return res.status(200).end();
      }
      
      console.log('Dados do pagamento processados:', JSON.stringify(dadosPagamento));
      
      // Buscar pagamento pela referência externa
      // O external_reference contém o identificador que usamos ao criar o pagamento
      let pagamento = await Pagamento.findOne({
        where: { referencia_externa: dadosPagamento.external_reference }
      });
      
      // Se não encontrar pelo external_reference, tenta pelo ID do pagamento
      if (!pagamento) {
        console.log('Tentando buscar pelo ID do pagamento:', dadosPagamento.id);
        pagamento = await Pagamento.findOne({
          where: { referencia_externa: dadosPagamento.id.toString() }
        });
        
        if (pagamento) {
          console.log(`Pagamento encontrado pelo ID: ${pagamento.id}`);
        }
      }
      
      if (!pagamento) {
        console.error('Pagamento não encontrado para a referência:', dadosPagamento.id);
        return res.status(200).end();
      }
      
      console.log(`Pagamento encontrado: ID ${pagamento.id}, Status atual: ${pagamento.status}`);
      
      // Atualizar status do pagamento
      if (dadosPagamento.status === 'approved' && pagamento.status !== 'confirmado') {
        console.log(`Atualizando status do pagamento ${pagamento.id} para 'confirmado'`);
        await pagamento.update({
          status: 'confirmado'
        });
        console.log('Status atualizado com sucesso');
      } else if (['rejected', 'cancelled'].includes(dadosPagamento.status) && pagamento.status !== 'cancelado') {
        console.log(`Atualizando status do pagamento ${pagamento.id} para 'cancelado'`);
        await pagamento.update({
          status: 'cancelado'
        });
        console.log('Status atualizado com sucesso');
      } else {
        console.log(`Nenhuma atualização necessária para o pagamento ${pagamento.id}`);
      }
      
      return res.status(200).end();
    } catch (error) {
      console.error('Erro ao processar webhook do Mercado Pago:', error);
      console.error('Stack trace:', error.stack);
      // Mesmo em caso de erro, retornamos 200 para o Mercado Pago não tentar reenviar
      return res.status(200).end();
    }
  }

  /**
   * Processa a confirmação manual de um pagamento
   */
  async confirmarPagamento(req, res) {
    try {
      const { id } = req.params;
      
      const pagamento = await Pagamento.findByPk(id);
      
      if (!pagamento) {
        req.flash('error_msg', 'Pagamento não encontrado');
        return res.redirect('/pagamentos');
      }
      
      if (pagamento.status !== 'pendente') {
        req.flash('error_msg', 'Este pagamento não está pendente');
        return res.redirect(`/pagamentos/detalhes/${id}`);
      }
      
      await pagamento.update({
        status: 'confirmado'
      });
      
      req.flash('success_msg', 'Pagamento confirmado com sucesso');
      return res.redirect(`/pagamentos/detalhes/${id}`);
    } catch (error) {
      console.error('Erro ao confirmar pagamento:', error);
      req.flash('error_msg', 'Erro ao confirmar pagamento');
      return res.redirect(`/pagamentos/detalhes/${req.params.id}`);
    }
  }

  /**
   * Processa o cancelamento de um pagamento
   */
  async cancelarPagamento(req, res) {
    try {
      const { id } = req.params;
      
      const pagamento = await Pagamento.findByPk(id);
      
      if (!pagamento) {
        req.flash('error_msg', 'Pagamento não encontrado');
        return res.redirect('/pagamentos');
      }
      
      if (pagamento.status !== 'pendente') {
        req.flash('error_msg', 'Apenas pagamentos pendentes podem ser cancelados');
        return res.redirect(`/pagamentos/detalhes/${id}`);
      }
      
      await pagamento.update({
        status: 'cancelado'
      });
      
      req.flash('success_msg', 'Pagamento cancelado com sucesso');
      return res.redirect(`/pagamentos/detalhes/${id}`);
    } catch (error) {
      console.error('Erro ao cancelar pagamento:', error);
      req.flash('error_msg', 'Erro ao cancelar pagamento');
      return res.redirect(`/pagamentos/detalhes/${req.params.id}`);
    }
  }
}

module.exports = new PagamentoController();