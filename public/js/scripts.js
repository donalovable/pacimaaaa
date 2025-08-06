// Scripts personalizados para o sistema de pagamentos

document.addEventListener('DOMContentLoaded', function() {
  // Inicialização de tooltips do Bootstrap
  const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
  tooltipTriggerList.map(function (tooltipTriggerEl) {
    return new bootstrap.Tooltip(tooltipTriggerEl);
  });
  
  // Inicialização de popovers do Bootstrap
  const popoverTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="popover"]'));
  popoverTriggerList.map(function (popoverTriggerEl) {
    return new bootstrap.Popover(popoverTriggerEl);
  });
  
  // Toggle do sidebar em dispositivos móveis
  const sidebarToggle = document.getElementById('sidebarToggle');
  if (sidebarToggle) {
    sidebarToggle.addEventListener('click', function() {
      document.querySelector('.sidebar').classList.toggle('show');
    });
  }
  
  // Máscaras para inputs
  initializeMasks();
  
  // Inicialização de datepickers
  initializeDatepickers();
  
  // Inicialização de selects com busca
  initializeSelectSearch();
});

// Função para inicializar máscaras de input
function initializeMasks() {
  // Máscara para CPF
  const cpfInputs = document.querySelectorAll('.cpf-mask');
  if (cpfInputs.length > 0) {
    cpfInputs.forEach(input => {
      input.addEventListener('input', function(e) {
        let value = e.target.value;
        value = value.replace(/\D/g, '');
        value = value.replace(/^(\d{3})(\d)/, '$1.$2');
        value = value.replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3');
        value = value.replace(/\.(\d{3})(\d)/, '.$1-$2');
        e.target.value = value;
      });
    });
  }
  
  // Máscara para telefone
  const phoneInputs = document.querySelectorAll('.phone-mask');
  if (phoneInputs.length > 0) {
    phoneInputs.forEach(input => {
      input.addEventListener('input', function(e) {
        let value = e.target.value;
        value = value.replace(/\D/g, '');
        if (value.length > 10) {
          value = value.replace(/^(\d{2})(\d{5})(\d{4}).*/, '($1) $2-$3');
        } else if (value.length > 5) {
          value = value.replace(/^(\d{2})(\d{4})(\d{0,4}).*/, '($1) $2-$3');
        } else if (value.length > 2) {
          value = value.replace(/^(\d{2})(\d{0,5})/, '($1) $2');
        } else if (value.length > 0) {
          value = value.replace(/^(\d{0,2})/, '($1');
        }
        e.target.value = value;
      });
    });
  }
  
  // Máscara para valores monetários
  const moneyInputs = document.querySelectorAll('.money-mask');
  if (moneyInputs.length > 0) {
    moneyInputs.forEach(input => {
      input.addEventListener('input', function(e) {
        let value = e.target.value;
        value = value.replace(/\D/g, '');
        value = (parseInt(value) / 100).toFixed(2) + '';
        value = value.replace(".", ",");
        value = value.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
        e.target.value = value;
      });
    });
  }
}

// Função para inicializar datepickers
function initializeDatepickers() {
  const dateInputs = document.querySelectorAll('.datepicker');
  if (dateInputs.length > 0 && typeof flatpickr !== 'undefined') {
    dateInputs.forEach(input => {
      flatpickr(input, {
        dateFormat: "d/m/Y",
        locale: "pt",
        allowInput: true
      });
    });
  }
}

// Função para inicializar selects com busca
function initializeSelectSearch() {
  const selectSearchInputs = document.querySelectorAll('.select-search');
  if (selectSearchInputs.length > 0 && typeof Choices !== 'undefined') {
    selectSearchInputs.forEach(select => {
      new Choices(select, {
        searchEnabled: true,
        itemSelectText: '',
        searchPlaceholderValue: 'Digite para buscar...',
        noResultsText: 'Nenhum resultado encontrado',
        noChoicesText: 'Sem opções para selecionar'
      });
    });
  }
}

// Função para formatar valores monetários
function formatCurrency(value) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value);
}

// Função para formatar datas
function formatDate(dateString) {
  if (!dateString) return '';
  
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('pt-BR').format(date);
}

// Função para formatar data e hora
function formatDateTime(dateString) {
  if (!dateString) return '';
  
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
}

// Função para copiar texto para a área de transferência
function copyToClipboard(text) {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand('copy');
  document.body.removeChild(textarea);
  
  // Feedback visual
  const toast = new bootstrap.Toast(document.getElementById('copyToast'));
  toast.show();
}

// Função para verificar status de pagamento
function checkPaymentStatus(paymentId, statusElement) {
  fetch(`/pagamentos/status/${paymentId}`)
    .then(response => response.json())
    .then(data => {
      if (data.status === 'confirmed') {
        statusElement.innerHTML = '<span class="badge bg-success">Confirmado</span>';
        // Recarregar a página após 2 segundos
        setTimeout(() => {
          window.location.reload();
        }, 2000);
      } else if (data.status === 'canceled') {
        statusElement.innerHTML = '<span class="badge bg-danger">Cancelado</span>';
        // Recarregar a página após 2 segundos
        setTimeout(() => {
          window.location.reload();
        }, 2000);
      }
    })
    .catch(error => {
      console.error('Erro ao verificar status:', error);
    });
}

// Função para iniciar verificação periódica de status de pagamento
function startPaymentStatusCheck(paymentId, statusElement) {
  // Verificar imediatamente
  checkPaymentStatus(paymentId, statusElement);
  
  // Continuar verificando a cada 5 segundos
  const interval = setInterval(() => {
    fetch(`/pagamentos/status/${paymentId}`)
      .then(response => response.json())
      .then(data => {
        if (data.status === 'confirmed' || data.status === 'canceled') {
          // Se o status mudou, parar de verificar
          clearInterval(interval);
          // Recarregar a página após 2 segundos
          setTimeout(() => {
            window.location.reload();
          }, 2000);
        }
      })
      .catch(error => {
        console.error('Erro ao verificar status:', error);
        // Em caso de erro, parar de verificar
        clearInterval(interval);
      });
  }, 5000); // Verificar a cada 5 segundos
  
  // Armazenar o ID do intervalo para poder cancelá-lo posteriormente
  window.paymentCheckInterval = interval;
  
  // Parar de verificar após 5 minutos (300000 ms)
  setTimeout(() => {
    if (window.paymentCheckInterval) {
      clearInterval(window.paymentCheckInterval);
    }
  }, 300000);
}

// Função para validar formulário de pagamento
function validatePaymentForm() {
  const pescadorSelect = document.getElementById('pescador');
  const valorInput = document.getElementById('valor');
  const descricaoInput = document.getElementById('descricao');
  
  let isValid = true;
  
  // Validar pescador
  if (!pescadorSelect.value) {
    document.getElementById('pescadorFeedback').style.display = 'block';
    pescadorSelect.classList.add('is-invalid');
    isValid = false;
  } else {
    document.getElementById('pescadorFeedback').style.display = 'none';
    pescadorSelect.classList.remove('is-invalid');
    pescadorSelect.classList.add('is-valid');
  }
  
  // Validar valor
  if (!valorInput.value || valorInput.value === '0,00') {
    document.getElementById('valorFeedback').style.display = 'block';
    valorInput.classList.add('is-invalid');
    isValid = false;
  } else {
    document.getElementById('valorFeedback').style.display = 'none';
    valorInput.classList.remove('is-invalid');
    valorInput.classList.add('is-valid');
  }
  
  // Validar descrição
  if (!descricaoInput.value.trim()) {
    document.getElementById('descricaoFeedback').style.display = 'block';
    descricaoInput.classList.add('is-invalid');
    isValid = false;
  } else {
    document.getElementById('descricaoFeedback').style.display = 'none';
    descricaoInput.classList.remove('is-invalid');
    descricaoInput.classList.add('is-valid');
  }
  
  return isValid;
}