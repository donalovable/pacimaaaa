/**
 * Script para testar manualmente o webhook do Mercado Pago
 * 
 * Este script simula uma notificação de pagamento do Mercado Pago
 * enviando uma requisição POST para o endpoint do webhook
 * 
 * Uso: node testar_webhook.js [id_pagamento] [referencia_externa]
 */

const axios = require('axios');
const dotenv = require('dotenv');

// Carregar variáveis de ambiente
dotenv.config();

// Verificar argumentos da linha de comando
const paymentId = process.argv[2] || '123456789';
const externalReference = process.argv[3] || '';

// URL do webhook
const webhookUrl = `${process.env.APP_URL}/pagamentos/webhook/mercadopago`;

// Dados da notificação simulada
const notificacao = {
  action: 'payment.updated',
  api_version: 'v1',
  data: {
    id: paymentId
  },
  date_created: new Date().toISOString(),
  id: Math.floor(Math.random() * 1000000000),
  live_mode: false,
  type: 'payment',
  user_id: '463502110'
};

// Simular também a resposta do Mercado Pago para o findById
const mockPaymentResponse = {
  body: {
    id: paymentId,
    status: 'approved',
    status_detail: 'accredited',
    external_reference: externalReference || `PESCADOR_1_${Date.now()}`,
    payment_method_id: 'pix',
    payment_type_id: 'bank_transfer',
    transaction_amount: 100,
    date_created: new Date().toISOString(),
    date_approved: new Date().toISOString(),
    payer: {
      email: 'pescador1@email.com',
      identification: {
        type: 'CPF',
        number: '19119119100'
      }
    }
  }
};

console.log(`Enviando notificação simulada para: ${webhookUrl}`);
console.log('Dados da notificação:', JSON.stringify(notificacao, null, 2));

// Monkey patch para simular a resposta do Mercado Pago
const originalPost = axios.post;
axios.post = async (url, data) => {
  if (url.includes('/v1/payments/') && url.includes(paymentId)) {
    console.log('Interceptando chamada para API do Mercado Pago e retornando mock');
    return { data: mockPaymentResponse };
  }
  return originalPost(url, data);
};

// Enviar a requisição POST para o webhook
axios.post(webhookUrl, notificacao)
  .then(response => {
    console.log('Resposta do servidor:', response.status, response.statusText);
    console.log('Notificação enviada com sucesso!');
  })
  .catch(error => {
    console.error('Erro ao enviar notificação:', error.message);
    if (error.response) {
      console.error('Resposta do servidor:', error.response.status, error.response.statusText);
      console.error('Dados da resposta:', error.response.data);
    }
  });