const { Pagamento, Pescador, Usuario } = require('../models');
const { Op } = require('sequelize');
const sequelize = require('../database/connection');

/**
 * Controlador para geração de relatórios
 */
class RelatorioController {
  /**
   * Renderiza a página principal de relatórios
   */
  renderRelatorios(req, res) {
    return res.render('relatorios/index');
  }

  /**
   * Gera relatório de pagamentos por mês
   */
  async relatorioMensal(req, res) {
    try {
      const { ano = new Date().getFullYear() } = req.query;
      
      // Consulta SQL para agrupar pagamentos por mês
      const resultados = await sequelize.query(
        `SELECT 
          MONTH(data_hora) as mes, 
          SUM(CASE WHEN status = 'confirmado' THEN valor ELSE 0 END) as total,
          COUNT(*) as quantidade
        FROM Pagamentos 
        WHERE YEAR(data_hora) = :ano AND status = 'confirmado'
        GROUP BY MONTH(data_hora)
        ORDER BY MONTH(data_hora)`,
        {
          replacements: { ano },
          type: sequelize.QueryTypes.SELECT
        }
      );
      
      // Formatar dados para o gráfico
      const meses = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
      const dadosGrafico = [];
      const valoresMensais = [];
      const quantidadesMensais = [];
      
      // Inicializar arrays com zeros
      for (let i = 0; i < 12; i++) {
        valoresMensais[i] = 0;
        quantidadesMensais[i] = 0;
      }
      
      // Preencher com dados reais
      resultados.forEach(resultado => {
        const indiceMes = resultado.mes - 1; // Mês no banco começa em 1
        valoresMensais[indiceMes] = parseFloat(resultado.total);
        quantidadesMensais[indiceMes] = parseInt(resultado.quantidade);
      });
      
      // Calcular totais
      const totalAnual = valoresMensais.reduce((acc, val) => acc + val, 0);
      const totalQuantidade = quantidadesMensais.reduce((acc, val) => acc + val, 0);
      
      return res.render('relatorios/mensal', {
        ano,
        meses,
        valoresMensais,
        quantidadesMensais,
        totalAnual,
        totalQuantidade,
        anosDisponiveis: await this.obterAnosDisponiveis()
      });
    } catch (error) {
      console.error('Erro ao gerar relatório mensal:', error);
      req.flash('error_msg', 'Erro ao gerar relatório mensal');
      return res.redirect('/relatorios');
    }
  }

  /**
   * Gera relatório de pagamentos por tipo de pagamento
   */
  async relatorioPorTipo(req, res) {
    try {
      const { data_inicio, data_fim } = req.query;
      
      // Construir condições de busca
      const where = { status: 'confirmado' };
      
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
      
      // Consulta para agrupar por tipo de pagamento
      const resultados = await Pagamento.findAll({
        attributes: [
          'forma_pagamento',
          [sequelize.fn('COUNT', sequelize.col('id')), 'quantidade'],
          [sequelize.fn('SUM', sequelize.col('valor')), 'total']
        ],
        where,
        group: ['forma_pagamento'],
        raw: true
      });
      
      // Formatar dados para o gráfico
      const formasPagamento = ['pix', 'cartao', 'dinheiro'];
      const nomeFormas = {
        'pix': 'PIX',
        'cartao': 'Cartão',
        'dinheiro': 'Dinheiro'
      };
      
      const dadosGrafico = [];
      const quantidades = {};
      const totais = {};
      
      // Inicializar com zeros
      formasPagamento.forEach(forma => {
        quantidades[forma] = 0;
        totais[forma] = 0;
      });
      
      // Preencher com dados reais
      resultados.forEach(resultado => {
        const forma = resultado.forma_pagamento;
        quantidades[forma] = parseInt(resultado.quantidade);
        totais[forma] = parseFloat(resultado.total);
      });
      
      // Calcular totais
      const totalGeral = Object.values(totais).reduce((acc, val) => acc + val, 0);
      const totalQuantidade = Object.values(quantidades).reduce((acc, val) => acc + val, 0);
      
      return res.render('relatorios/por-tipo', {
        formasPagamento,
        nomeFormas,
        quantidades,
        totais,
        totalGeral,
        totalQuantidade,
        filtros: {
          data_inicio,
          data_fim
        }
      });
    } catch (error) {
      console.error('Erro ao gerar relatório por tipo de pagamento:', error);
      req.flash('error_msg', 'Erro ao gerar relatório por tipo de pagamento');
      return res.redirect('/relatorios');
    }
  }

  /**
   * Gera relatório de pagamentos por funcionário
   */
  async relatorioPorFuncionario(req, res) {
    try {
      const { data_inicio, data_fim } = req.query;
      
      // Construir condições de busca
      const where = { status: 'confirmado' };
      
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
      
      // Consulta para agrupar por funcionário
      const resultados = await Pagamento.findAll({
        attributes: [
          'usuario_id',
          [sequelize.fn('COUNT', sequelize.col('id')), 'quantidade'],
          [sequelize.fn('SUM', sequelize.col('valor')), 'total']
        ],
        where,
        include: [{
          model: Usuario,
          as: 'funcionario',
          attributes: ['nome']
        }],
        group: ['usuario_id', 'funcionario.id'],
        raw: true
      });
      
      // Formatar dados para o relatório
      const dadosFuncionarios = resultados.map(resultado => ({
        id: resultado.usuario_id,
        nome: resultado['funcionario.nome'],
        quantidade: parseInt(resultado.quantidade),
        total: parseFloat(resultado.total)
      }));
      
      // Calcular totais
      const totalGeral = dadosFuncionarios.reduce((acc, val) => acc + val.total, 0);
      const totalQuantidade = dadosFuncionarios.reduce((acc, val) => acc + val.quantidade, 0);
      
      return res.render('relatorios/por-funcionario', {
        dadosFuncionarios,
        totalGeral,
        totalQuantidade,
        filtros: {
          data_inicio,
          data_fim
        }
      });
    } catch (error) {
      console.error('Erro ao gerar relatório por funcionário:', error);
      req.flash('error_msg', 'Erro ao gerar relatório por funcionário');
      return res.redirect('/relatorios');
    }
  }

  /**
   * Gera relatório de pagamentos por motivo
   */
  async relatorioPorMotivo(req, res) {
    try {
      const { data_inicio, data_fim, agrupar_por = 'descricao' } = req.query;
      
      // Construir condições de busca
      const where = { status: 'confirmado' };
      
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
      
      // Consulta para agrupar por motivo
      let resultados;
      
      if (agrupar_por === 'descricao') {
        // Agrupar por descrição exata
        resultados = await Pagamento.findAll({
          attributes: [
            'descricao',
            [sequelize.fn('COUNT', sequelize.col('id')), 'quantidade'],
            [sequelize.fn('SUM', sequelize.col('valor')), 'total']
          ],
          where,
          group: ['descricao'],
          raw: true
        });
      } else {
        // Agrupar por palavras-chave (simplificado)
        // Aqui seria ideal usar uma tabela de categorias de motivos
        // Como alternativa, vamos agrupar por palavras comuns na descrição
        const pagamentos = await Pagamento.findAll({
          attributes: ['id', 'descricao', 'valor'],
          where,
          raw: true
        });
        
        // Categorizar manualmente
        const categorias = {};
        const palavrasChave = [
          'mensalidade', 'anuidade', 'taxa', 'multa', 'documento', 
          'carteira', 'licença', 'inscrição', 'curso', 'outros'
        ];
        
        pagamentos.forEach(pagamento => {
          const descricao = pagamento.descricao.toLowerCase();
          let categorizado = false;
          
          for (const palavra of palavrasChave) {
            if (descricao.includes(palavra)) {
              if (!categorias[palavra]) {
                categorias[palavra] = { quantidade: 0, total: 0 };
              }
              
              categorias[palavra].quantidade += 1;
              categorias[palavra].total += parseFloat(pagamento.valor);
              categorizado = true;
              break;
            }
          }
          
          if (!categorizado) {
            if (!categorias['outros']) {
              categorias['outros'] = { quantidade: 0, total: 0 };
            }
            
            categorias['outros'].quantidade += 1;
            categorias['outros'].total += parseFloat(pagamento.valor);
          }
        });
        
        resultados = Object.keys(categorias).map(categoria => ({
          descricao: categoria,
          quantidade: categorias[categoria].quantidade,
          total: categorias[categoria].total
        }));
      }
      
      // Calcular totais
      const totalGeral = resultados.reduce((acc, val) => acc + parseFloat(val.total), 0);
      const totalQuantidade = resultados.reduce((acc, val) => acc + parseInt(val.quantidade), 0);
      
      return res.render('relatorios/por-motivo', {
        resultados,
        totalGeral,
        totalQuantidade,
        filtros: {
          data_inicio,
          data_fim,
          agrupar_por
        }
      });
    } catch (error) {
      console.error('Erro ao gerar relatório por motivo:', error);
      req.flash('error_msg', 'Erro ao gerar relatório por motivo');
      return res.redirect('/relatorios');
    }
  }

  /**
   * Exporta dados de pagamentos para CSV
   */
  async exportarCSV(req, res) {
    try {
      const { data_inicio, data_fim, tipo_relatorio } = req.query;
      
      // Construir condições de busca
      const where = {};
      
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
      
      // Buscar pagamentos
      const pagamentos = await Pagamento.findAll({
        where,
        include: [
          { association: 'pescador', attributes: ['nome', 'cpf'] },
          { association: 'funcionario', attributes: ['nome'] }
        ],
        order: [['data_hora', 'DESC']]
      });
      
      // Formatar dados para CSV
      let csvContent = 'ID,Data,Pescador,CPF,Valor,Forma de Pagamento,Status,Funcionário,Descrição\n';
      
      pagamentos.forEach(pagamento => {
        const data = new Date(pagamento.data_hora).toLocaleDateString('pt-BR');
        const linha = [
          pagamento.id,
          data,
          pagamento.pescador.nome,
          pagamento.pescador.cpf,
          pagamento.valor,
          pagamento.forma_pagamento,
          pagamento.status,
          pagamento.funcionario.nome,
          `"${pagamento.descricao.replace(/"/g, '""')}"`
        ].join(',');
        
        csvContent += linha + '\n';
      });
      
      // Configurar cabeçalhos para download
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=pagamentos_${new Date().toISOString().split('T')[0]}.csv`);
      
      return res.send(csvContent);
    } catch (error) {
      console.error('Erro ao exportar dados para CSV:', error);
      req.flash('error_msg', 'Erro ao exportar dados');
      return res.redirect('/relatorios');
    }
  }

  /**
   * Método auxiliar para obter anos disponíveis para relatórios
   */
  async obterAnosDisponiveis() {
    try {
      const resultado = await sequelize.query(
        'SELECT DISTINCT YEAR(data_hora) as ano FROM Pagamentos ORDER BY ano DESC',
        { type: sequelize.QueryTypes.SELECT }
      );
      
      return resultado.map(r => r.ano);
    } catch (error) {
      console.error('Erro ao obter anos disponíveis:', error);
      return [new Date().getFullYear()];
    }
  }
}

module.exports = new RelatorioController();