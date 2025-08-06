// Scripts para os gráficos do dashboard

document.addEventListener('DOMContentLoaded', function() {
  // Carregar dados do dashboard
  loadDashboardData();
  
  // Inicializar gráficos
  initializeCharts();
});

// Função para carregar dados do dashboard via AJAX
function loadDashboardData() {
  // Verificar se estamos na página do dashboard
  if (!document.getElementById('pagamentos-hoje')) {
    return;
  }
  
  // Carregar dados via AJAX
  fetch('/api/dashboard/data')
    .then(response => response.json())
    .then(data => {
      // Atualizar contadores
      updateCounters(data.counters);
      
      // Atualizar tabela de pagamentos recentes
      updateRecentPayments(data.recentPayments);
      
      // Atualizar gráficos
      updateCharts(data.charts);
    })
    .catch(error => {
      console.error('Erro ao carregar dados do dashboard:', error);
      // Em caso de erro, mostrar dados simulados
      showSimulatedData();
    });
}

// Função para atualizar contadores
function updateCounters(counters) {
  if (!counters) return;
  
  // Atualizar contador de pagamentos hoje
  const pagamentosHojeElement = document.getElementById('pagamentos-hoje');
  if (pagamentosHojeElement) {
    pagamentosHojeElement.textContent = counters.pagamentosHoje || 0;
  }
  
  // Atualizar valor total hoje
  const valorHojeElement = document.getElementById('valor-hoje');
  if (valorHojeElement) {
    valorHojeElement.textContent = formatCurrency(counters.valorHoje || 0);
  }
  
  // Atualizar pescadores ativos
  const pescadoresAtivosElement = document.getElementById('pescadores-ativos');
  if (pescadoresAtivosElement) {
    pescadoresAtivosElement.textContent = counters.pescadoresAtivos || 0;
  }
}

// Função para atualizar tabela de pagamentos recentes
function updateRecentPayments(payments) {
  if (!payments || !payments.length) return;
  
  const tableBody = document.getElementById('pagamentos-recentes');
  if (!tableBody) return;
  
  // Limpar tabela
  tableBody.innerHTML = '';
  
  // Adicionar pagamentos recentes
  payments.forEach(payment => {
    const row = document.createElement('tr');
    
    // Criar células da linha
    row.innerHTML = `
      <td>${formatDateTime(payment.data_hora)}</td>
      <td>${payment.pescador ? payment.pescador.nome : 'N/A'}</td>
      <td>${formatCurrency(payment.valor)}</td>
      <td>${getPaymentMethodName(payment.forma_pagamento)}</td>
      <td><span class="badge ${getPaymentStatusBadgeClass(payment.status)}">${getPaymentStatusName(payment.status)}</span></td>
      <td>
        <a href="/pagamentos/detalhes/${payment.id}" class="btn btn-sm btn-info">
          <i class="fas fa-eye"></i>
        </a>
      </td>
    `;
    
    // Adicionar linha à tabela
    tableBody.appendChild(row);
  });
}

// Função para atualizar gráficos
function updateCharts(chartsData) {
  if (!chartsData) return;
  
  // Atualizar gráfico de métodos de pagamento
  updatePaymentMethodsChart(chartsData.paymentMethods);
}

// Função para atualizar gráfico de métodos de pagamento
function updatePaymentMethodsChart(data) {
  if (!data) return;
  
  const ctx = document.getElementById('grafico-pagamentos');
  if (!ctx) return;
  
  // Verificar se já existe um gráfico e destruí-lo
  if (window.paymentMethodsChart) {
    window.paymentMethodsChart.destroy();
  }
  
  // Criar novo gráfico
  window.paymentMethodsChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: data.map(item => getPaymentMethodName(item.method)),
      datasets: [{
        data: data.map(item => item.value),
        backgroundColor: [
          '#4e73df',  // Azul (PIX)
          '#1cc88a',  // Verde (Dinheiro)
          '#36b9cc'   // Ciano (Cartão)
        ],
        hoverBackgroundColor: [
          '#2e59d9',  // Azul escuro
          '#17a673',  // Verde escuro
          '#2c9faf'   // Ciano escuro
        ],
        hoverBorderColor: "rgba(234, 236, 244, 1)",
      }],
    },
    options: {
      maintainAspectRatio: false,
      tooltips: {
        backgroundColor: "rgb(255,255,255)",
        bodyFontColor: "#858796",
        borderColor: '#dddfeb',
        borderWidth: 1,
        xPadding: 15,
        yPadding: 15,
        displayColors: false,
        caretPadding: 10,
        callbacks: {
          label: function(tooltipItem, data) {
            const dataset = data.datasets[tooltipItem.datasetIndex];
            const currentValue = dataset.data[tooltipItem.index];
            const total = dataset.data.reduce((acc, val) => acc + val, 0);
            const percentage = Math.round((currentValue / total) * 100);
            return `${data.labels[tooltipItem.index]}: ${formatCurrency(currentValue)} (${percentage}%)`;
          }
        }
      },
      legend: {
        display: true,
        position: 'bottom'
      },
      cutoutPercentage: 70,
    },
  });
}

// Função para inicializar gráficos
function initializeCharts() {
  // Verificar se estamos na página do dashboard
  if (!document.getElementById('grafico-pagamentos')) {
    return;
  }
  
  // Mostrar dados simulados enquanto carrega os dados reais
  showSimulatedData();
}

// Função para mostrar dados simulados - apenas como fallback em caso de erro
function showSimulatedData() {
  console.warn('Usando dados simulados devido a erro na API');
  // Dados simulados para contadores
  updateCounters({
    pagamentosHoje: 0,
    valorHoje: 0,
    pescadoresAtivos: 0
  });
  
  // Dados simulados para pagamentos recentes
  const recentPayments = [
    {
      id: '1',
      pescador: { nome: 'Carregando...' },
      valor: 0,
      data_hora: new Date().toISOString(),
      forma_pagamento: 'pix',
      status: 'pendente'
    }
  ];
  updateRecentPayments(recentPayments);
  
  // Dados simulados para gráficos - valores zerados
  updatePaymentMethodsChart([
    { method: 'pix', value: 0 },
    { method: 'dinheiro', value: 0 },
    { method: 'cartao', value: 0 }
  ]);
  
  // Mostrar mensagem de erro na tabela
  const tableBody = document.getElementById('pagamentos-recentes');
  if (tableBody) {
    tableBody.innerHTML = '<tr><td colspan="6" class="text-center">Erro ao carregar dados. Tente novamente mais tarde.</td></tr>';
  }
}

// Funções auxiliares

// Formatar valor monetário
function formatCurrency(value) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value);
}

// Formatar data e hora
function formatDateTime(dateString) {
  if (!dateString) return '-';
  
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString; // Retorna o original se for inválido
  
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
}

// Obter nome do método de pagamento
function getPaymentMethodName(method) {
  const methods = {
    'pix': 'PIX',
    'dinheiro': 'Dinheiro',
    'cartao': 'Cartão'
  };
  return methods[method] || method;
}

// Obter ícone do método de pagamento
function getPaymentMethodIcon(method) {
  const icons = {
    'pix': '<i class="fas fa-qrcode"></i>',
    'dinheiro': '<i class="fas fa-money-bill-wave"></i>',
    'cartao': '<i class="fas fa-credit-card"></i>'
  };
  return icons[method] || '';
}

// Obter classe de badge para método de pagamento
function getPaymentMethodBadgeClass(method) {
  const classes = {
    'pix': 'bg-primary',
    'dinheiro': 'bg-success',
    'cartao': 'bg-info'
  };
  return classes[method] || 'bg-secondary';
}

// Obter nome do status de pagamento
function getPaymentStatusName(status) {
  const statuses = {
    'pendente': 'Pendente',
    'confirmado': 'Confirmado',
    'cancelado': 'Cancelado'
  };
  return statuses[status] || status;
}

// Obter classe de badge para status de pagamento
function getPaymentStatusBadgeClass(status) {
  const classes = {
    'pendente': 'bg-warning',
    'confirmado': 'bg-success',
    'cancelado': 'bg-danger'
  };
  return classes[status] || 'bg-secondary';
}