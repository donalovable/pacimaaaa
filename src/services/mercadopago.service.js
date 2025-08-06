const mercadopago = require('mercadopago');

// Configuração do Mercado Pago
mercadopago.configure({
  access_token: process.env.MERCADO_PAGO_ACCESS_TOKEN
});

console.log('Mercado Pago configurado com token:', process.env.MERCADO_PAGO_ACCESS_TOKEN);

/**
 * Serviço para integração com o Mercado Pago
 */
class MercadoPagoService {
  /**
   * Cria um QR Code para pagamento via PIX
   * @param {Object} dadosPagamento - Dados do pagamento
   * @param {number} dadosPagamento.valor - Valor do pagamento
   * @param {string} dadosPagamento.descricao - Descrição do pagamento
   * @param {string} dadosPagamento.pescadorNome - Nome do pescador
   * @param {string} dadosPagamento.pescadorId - ID do pescador
   * @returns {Promise<Object>} - Dados do QR Code
   */
  async criarQRCodePix(dadosPagamento) {
    try {
      console.log('Criando QR Code PIX com dados:', JSON.stringify(dadosPagamento));
      
      // Converter valor para número e garantir formato correto
      const valorNumerico = Number(dadosPagamento.valor.toString().replace(',', '.'));
      
      console.log('Valor numérico formatado:', valorNumerico);
      
      // Criar um identificador único para o pagamento
      const date = new Date();
      const timestamp = date.getTime();
      
      // Dados básicos do pagamento - mantendo apenas o essencial
      const payment_data = {
        transaction_amount: valorNumerico,
        description: dadosPagamento.descricao || 'Pagamento para pescador',
        payment_method_id: 'pix',
        payer: {
          email: `pescador${dadosPagamento.pescadorId}@email.com`,
          first_name: dadosPagamento.pescadorNome.split(' ')[0] || 'Pescador',
          last_name: dadosPagamento.pescadorNome.split(' ').slice(1).join(' ') || 'Anônimo',
          identification: {
            type: 'CPF',
            number: '19119119100' // CPF de teste
          }
        },
        external_reference: `PESCADOR_${dadosPagamento.pescadorId}_${timestamp}`,
        // O Mercado Pago exige HTTPS para notificações
        notification_url: `${process.env.APP_URL}/pagamentos/webhook/mercadopago`
      };
      
      console.log('Enviando requisição para Mercado Pago:', JSON.stringify(payment_data));
      
      // Adicionar cabeçalho de idempotência para evitar pagamentos duplicados
      const idempotencyKey = `pix_payment_${dadosPagamento.pescadorId}_${Date.now()}`;
      const requestOptions = { idempotencyKey };
      console.log('Usando chave de idempotência:', idempotencyKey);
      
      const response = await mercadopago.payment.create(payment_data, requestOptions);
      console.log('Resposta do Mercado Pago:', JSON.stringify(response.body));
      
      return {
        id: response.body.id,
        qr_code: response.body.point_of_interaction.transaction_data.qr_code,
        qr_code_base64: response.body.point_of_interaction.transaction_data.qr_code_base64,
        status: response.body.status
      };
    } catch (error) {
      console.error('Erro ao criar QR Code PIX:', error.message);
      console.error('Detalhes do erro:', JSON.stringify(error.response ? error.response.data : error));
      throw new Error(`Não foi possível gerar o QR Code PIX: ${error.message}`);
    }
  }

  /**
   * Cria um link de pagamento para cartão
   * @param {Object} dadosPagamento - Dados do pagamento
   * @param {number} dadosPagamento.valor - Valor do pagamento
   * @param {string} dadosPagamento.descricao - Descrição do pagamento
   * @param {string} dadosPagamento.pescadorNome - Nome do pescador
   * @param {string} dadosPagamento.pescadorId - ID do pescador
   * @returns {Promise<Object>} - Dados do link de pagamento
   */
  async criarLinkPagamento(dadosPagamento) {
    try {
      // Converter valor para número e garantir formato correto
      const valorNumerico = Number(dadosPagamento.valor.toString().replace(',', '.'));
      
      // Criar um identificador único para o pagamento
      const date = new Date();
      const timestamp = date.getTime();
      
      const preference = {
        items: [
          {
            title: dadosPagamento.descricao || 'Pagamento para pescador',
            unit_price: valorNumerico,
            quantity: 1,
          }
        ],
        payer: {
          email: `pescador${dadosPagamento.pescadorId}@email.com`,
          name: dadosPagamento.pescadorNome || 'Pescador Anônimo',
          identification: {
            type: 'CPF',
            number: '19119119100' // CPF de teste
          }
        },
        back_urls: {
          success: `${process.env.APP_URL}/pagamentos/confirmacao`,
          failure: `${process.env.APP_URL}/pagamentos/falha`,
          pending: `${process.env.APP_URL}/pagamentos/pendente`
        },
        auto_return: 'approved',
        external_reference: `PESCADOR_${dadosPagamento.pescadorId}_${timestamp}`,
        statement_descriptor: 'SINDICATO PESCADORES',
        expires: true,
        expiration_date_from: new Date().toISOString(),
        expiration_date_to: new Date(date.setDate(date.getDate() + 1)).toISOString() // Expira em 24 horas
      };

      // Adicionar cabeçalho de idempotência para evitar pagamentos duplicados
      const idempotencyKey = `card_payment_${dadosPagamento.pescadorId}_${Date.now()}`;
      const requestOptions = { idempotencyKey };
      console.log('Usando chave de idempotência para pagamento com cartão:', idempotencyKey);
      
      const response = await mercadopago.preferences.create(preference, requestOptions);
      
      return {
        id: response.body.id,
        init_point: response.body.init_point,
        sandbox_init_point: response.body.sandbox_init_point
      };
    } catch (error) {
      console.error('Erro ao criar link de pagamento:', error);
      throw new Error('Não foi possível gerar o link de pagamento');
    }
  }

  /**
   * Processa um webhook de notificação do Mercado Pago
   * @param {Object} notificacao - Dados da notificação
   * @returns {Promise<Object>} - Dados do pagamento
   */
  async processarWebhook(notificacao) {
    try {
      console.log('Processando webhook do Mercado Pago:', JSON.stringify(notificacao));
      
      if (notificacao.type === 'payment') {
        const paymentId = notificacao.data.id;
        console.log(`Buscando informações do pagamento ID: ${paymentId}`);
        
        const payment = await mercadopago.payment.findById(paymentId);
        console.log('Resposta do Mercado Pago:', JSON.stringify(payment.body));
        
        // Extrair dados relevantes do pagamento
        const paymentData = {
          id: payment.body.id,
          status: payment.body.status,
          status_detail: payment.body.status_detail,
          external_reference: payment.body.external_reference,
          payment_method_id: payment.body.payment_method_id,
          payment_type_id: payment.body.payment_type_id,
          transaction_amount: payment.body.transaction_amount,
          date_created: payment.body.date_created,
          date_approved: payment.body.date_approved,
          payer: payment.body.payer
        };
        
        console.log('Dados do pagamento extraídos:', JSON.stringify(paymentData));
        return paymentData;
      }
      
      console.log('Tipo de notificação não suportado:', notificacao.type);
      return null;
    } catch (error) {
      console.error('Erro ao processar webhook:', error.message);
      console.error('Detalhes do erro:', JSON.stringify(error.response ? error.response.data : error));
      throw new Error(`Erro ao processar notificação de pagamento: ${error.message}`);
    }
  }

  /**
   * Verifica o status de um pagamento
   * @param {string} paymentId - ID do pagamento no Mercado Pago
   * @returns {Promise<Object>} - Dados do status do pagamento
   */
  async verificarStatusPagamento(paymentId) {
    try {
      const payment = await mercadopago.payment.findById(paymentId);
      
      return {
        id: payment.body.id,
        status: payment.body.status,
        status_detail: payment.body.status_detail,
        date_approved: payment.body.date_approved,
        transaction_details: payment.body.transaction_details,
        init_point: payment.body.init_point,
        sandbox_init_point: payment.body.sandbox_init_point
      };
    } catch (error) {
      console.error('Erro ao verificar status do pagamento:', error);
      throw new Error('Não foi possível verificar o status do pagamento');
    }
  }

  /**
   * Obtém os dados do QR Code PIX a partir do ID do pagamento
   * @param {string} paymentId - ID do pagamento no Mercado Pago
   * @returns {Promise<Object>} - Dados do QR Code
   */
  async obterDadosQRCode(paymentId) {
    try {
      const payment = await mercadopago.payment.findById(paymentId);
      
      if (payment.body.payment_method_id !== 'pix') {
        throw new Error('O pagamento não é do tipo PIX');
      }
      
      if (!payment.body.point_of_interaction || 
          !payment.body.point_of_interaction.transaction_data ||
          !payment.body.point_of_interaction.transaction_data.qr_code ||
          !payment.body.point_of_interaction.transaction_data.qr_code_base64) {
        throw new Error('Dados do QR Code não encontrados');
      }
      
      return {
        id: payment.body.id,
        qr_code: payment.body.point_of_interaction.transaction_data.qr_code,
        qr_code_base64: payment.body.point_of_interaction.transaction_data.qr_code_base64,
        status: payment.body.status
      };
    } catch (error) {
      console.error('Erro ao obter dados do QR Code:', error);
      throw new Error('Não foi possível obter os dados do QR Code');
    }
  }
}

module.exports = new MercadoPagoService();

// Configuração do Mercado Pago
mercadopago.configure({
  access_token: process.env.MERCADO_PAGO_ACCESS_TOKEN
});