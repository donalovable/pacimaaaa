const moment = require('moment');

// Configurar moment para português do Brasil
moment.locale('pt-br');

// Helpers para o Handlebars
module.exports = {
  // Formatação de data para campos input
  formatarDataInput: function(data) {
    if (!data) return '';
    return moment(data).format('YYYY-MM-DD');
  },
  // Formatação de data
  formatarData: function(data) {
    if (!data) return '-';
    return moment(data).format('DD/MM/YYYY');
  },
  
  // Formatação de data e hora
  formatarDataHora: function(data) {
    if (!data) return '-';
    return moment(data).format('DD/MM/YYYY HH:mm');
  },
  
  // Formatação de valores monetários
  formatarMoeda: function(valor) {
    if (valor === undefined || valor === null) return 'R$ 0,00';
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(valor);
  },
  
  // Formatação de CPF
  formatarCPF: function(cpf) {
    if (!cpf) return '-';
    return cpf.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4');
  },
  
  // Formatação de telefone
  formatarTelefone: function(telefone) {
    if (!telefone) return '-';
    if (telefone.length === 11) {
      return telefone.replace(/^(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3');
    } else if (telefone.length === 10) {
      return telefone.replace(/^(\d{2})(\d{4})(\d{4})$/, '($1) $2-$3');
    }
    return telefone;
  },
  
  // Verificar se dois valores são iguais
  eq: function(v1, v2) {
    return v1 === v2;
  },
  
  // Alias para eq (compatibilidade com templates existentes)
  igual: function(v1, v2) {
    return v1 === v2;
  },
  
  // Verificar se um valor é diferente de outro
  ne: function(v1, v2) {
    return v1 !== v2;
  },
  
  // Verificar se um valor é maior que outro
  gt: function(v1, v2) {
    return v1 > v2;
  },
  
  // Verificar se um valor é maior ou igual a outro
  gte: function(v1, v2) {
    return v1 >= v2;
  },
  
  // Verificar se um valor é menor que outro
  lt: function(v1, v2) {
    return v1 < v2;
  },
  
  // Verificar se um valor é menor ou igual a outro
  lte: function(v1, v2) {
    return v1 <= v2;
  },
  
  // Operação de adição
  add: function(v1, v2) {
    return v1 + v2;
  },
  
  // Operação de subtração
  subtract: function(v1, v2) {
    return v1 - v2;
  },
  
  // Operação de multiplicação
  multiply: function(v1, v2) {
    return v1 * v2;
  },
  
  // Operação de divisão
  divide: function(v1, v2) {
    return v1 / v2;
  },
  
  // Formatação de percentual
  formatarPercentual: function(valor) {
    if (valor === undefined || valor === null) return '0%';
    return new Intl.NumberFormat('pt-BR', {
      style: 'percent',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(valor / 100);
  },
  
  // Obter nome do método de pagamento
  nomeFormaPagamento: function(forma) {
    const formas = {
      'dinheiro': 'Dinheiro',
      'pix': 'PIX',
      'cartao': 'Cartão'
    };
    return formas[forma] || forma;
  },
  
  // Obter nome do status de pagamento
  nomeStatusPagamento: function(status) {
    const statuses = {
      'pending': 'Pendente',
      'confirmed': 'Confirmado',
      'canceled': 'Cancelado'
    };
    return statuses[status] || status;
  },
  
  // Obter classe de badge para status de pagamento
  classeBadgeStatus: function(status) {
    const classes = {
      'pending': 'bg-warning',
      'confirmed': 'bg-success',
      'canceled': 'bg-danger'
    };
    return classes[status] || 'bg-secondary';
  },
  
  // Obter classe de badge para método de pagamento
  classeBadgeFormaPagamento: function(forma) {
    const classes = {
      'dinheiro': 'bg-success',
      'pix': 'bg-primary',
      'cartao': 'bg-info'
    };
    return classes[forma] || 'bg-secondary';
  },
  
  // Obter ícone para método de pagamento
  iconeFormaPagamento: function(forma) {
    const icones = {
      'dinheiro': 'fas fa-money-bill-wave',
      'pix': 'fas fa-qrcode',
      'cartao': 'fas fa-credit-card'
    };
    return icones[forma] || 'fas fa-question';
  },
  
  // Truncar texto
  truncar: function(texto, tamanho) {
    if (!texto) return '';
    if (texto.length <= tamanho) return texto;
    return texto.substring(0, tamanho) + '...';
  },
  
  // Verificar se um valor está em um array
  includes: function(array, valor) {
    if (!array) return false;
    return array.includes(valor);
  },
  
  // Gerar um array com números para paginação
  gerarArrayPaginacao: function(inicio, fim) {
    const array = [];
    for (let i = inicio; i <= fim; i++) {
      array.push(i);
    }
    return array;
  },
  
  // Obter o mês por extenso
  mesExtenso: function(mes) {
    const meses = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];
    return meses[mes - 1] || '';
  },
  
  // Verificar se um usuário é administrador
  isAdmin: function(user) {
    return user && user.admin === true;
  },
  
  // Verificar se um valor é nulo ou vazio
  isEmpty: function(value) {
    return value === null || value === undefined || value === '' || 
           (Array.isArray(value) && value.length === 0) || 
           (typeof value === 'object' && Object.keys(value).length === 0);
  },
  
  // Verificar se um valor não é nulo ou vazio
  isNotEmpty: function(value) {
    return !this.isEmpty(value);
  },
  
  // Formatar data relativa (ex: "há 2 dias")
  formatarDataRelativa: function(data) {
    if (!data) return '-';
    return moment(data).fromNow();
  },
  
  // Converter primeira letra para maiúscula
  capitalizar: function(texto) {
    if (!texto) return '';
    return texto.charAt(0).toUpperCase() + texto.slice(1).toLowerCase();
  },
  
  // Converter string para JSON
  json: function(objeto) {
    return JSON.stringify(objeto);
  },
  
  // Formatação de situação do pescador
  situacaoPescador: function(situacao) {
    const classes = {
      'ativo': 'badge bg-success',
      'inativo': 'badge bg-danger'
    };
    
    return `<span class="${classes[situacao] || 'badge bg-secondary'}">${situacao}</span>`;
  },
  
  // Formatação de forma de pagamento
  formatarFormaPagamento: function(forma) {
    const icones = {
      'dinheiro': 'fas fa-money-bill-wave',
      'pix': 'fas fa-qrcode',
      'cartao': 'fas fa-credit-card'
    };
    
    const classes = {
      'dinheiro': 'badge bg-success',
      'pix': 'badge bg-primary',
      'cartao': 'badge bg-info'
    };
    
    const nomes = {
      'dinheiro': 'Dinheiro',
      'pix': 'PIX',
      'cartao': 'Cartão'
    };
    
    return `<span class="${classes[forma] || 'badge bg-secondary'}"><i class="${icones[forma] || 'fas fa-question'} me-1"></i> ${nomes[forma] || forma}</span>`;
  },
  
  // Formatação de status de pagamento
  formatarStatusPagamento: function(status) {
    const classes = {
      'pendente': 'badge bg-warning',
      'confirmado': 'badge bg-success',
      'cancelado': 'badge bg-danger'
    };
    
    const icones = {
      'pendente': 'fas fa-clock',
      'confirmado': 'fas fa-check-circle',
      'cancelado': 'fas fa-times-circle'
    };
    
    return `<span class="${classes[status] || 'badge bg-secondary'}"><i class="${icones[status] || 'fas fa-question'} me-1"></i> ${status}</span>`;
  },
  
  // Paginação
  paginate: function(currentPage, totalPages) {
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