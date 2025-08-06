const moment = require('moment');
moment.locale('pt-br');

/**
 * Helpers para o Handlebars
 */
module.exports = {
  // Formatação de data e hora
  formatarData: (data) => {
    return moment(data).format('DD/MM/YYYY');
  },
  
  formatarDataHora: (dataHora) => {
    return moment(dataHora).format('DD/MM/YYYY HH:mm');
  },
  
  // Formatação de valores monetários
  formatarValor: (valor) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(valor);
  },
  
  // Comparação de valores para condicionais
  igual: (v1, v2) => {
    return v1 === v2;
  },
  
  diferente: (v1, v2) => {
    return v1 !== v2;
  },
  
  // Verificação de cargo para controle de acesso na interface
  isAdmin: (cargo) => {
    return cargo === 'administrador';
  },
  
  // Formatação de status de pagamento
  statusPagamento: (status) => {
    const classes = {
      'pendente': 'badge bg-warning',
      'confirmado': 'badge bg-success',
      'cancelado': 'badge bg-danger'
    };
    
    return `<span class="${classes[status] || 'badge bg-secondary'}">${status}</span>`;
  },
  
  // Formatação de forma de pagamento
  formaPagamento: (forma) => {
    const nomes = {
      'pix': 'PIX',
      'cartao': 'Cartão',
      'dinheiro': 'Dinheiro'
    };
    
    return nomes[forma] || forma;
  },
  
  // Formatação de situação do pescador
  situacaoPescador: (situacao) => {
    const classes = {
      'ativo': 'badge bg-success',
      'inativo': 'badge bg-danger'
    };
    
    return `<span class="${classes[situacao] || 'badge bg-secondary'}">${situacao}</span>`;
  },
  
  // Seleção de opção em select
  selected: (value, option) => {
    return value === option ? 'selected' : '';
  },
  
  // Verificação de array vazio
  isEmpty: (arr) => {
    return !arr || arr.length === 0;
  },
  
  // Paginação
  paginate: (currentPage, totalPages, options) => {
    let result = '';
    const pages = [];
    
    // Determinar quais páginas mostrar
    const startPage = Math.max(1, currentPage - 2);
    const endPage = Math.min(totalPages, currentPage + 2);
    
    // Adicionar páginas ao array
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    
    // Construir HTML da paginação
    result += '<nav><ul class="pagination">';
    
    // Botão Anterior
    if (currentPage > 1) {
      result += `<li class="page-item"><a class="page-link" href="?page=${currentPage - 1}">Anterior</a></li>`;
    } else {
      result += '<li class="page-item disabled"><a class="page-link">Anterior</a></li>';
    }
    
    // Páginas numeradas
    pages.forEach(page => {
      if (page === currentPage) {
        result += `<li class="page-item active"><a class="page-link">${page}</a></li>`;
      } else {
        result += `<li class="page-item"><a class="page-link" href="?page=${page}">${page}</a></li>`;
      }
    });
    
    // Botão Próximo
    if (currentPage < totalPages) {
      result += `<li class="page-item"><a class="page-link" href="?page=${currentPage + 1}">Próximo</a></li>`;
    } else {
      result += '<li class="page-item disabled"><a class="page-link">Próximo</a></li>';
    }
    
    result += '</ul></nav>';
    return result;
  }
};