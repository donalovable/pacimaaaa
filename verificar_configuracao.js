/**
 * Script para verificar a configuração atual do sistema
 * 
 * Este script verifica:
 * - Variáveis de ambiente (APP_URL, credenciais do Mercado Pago)
 * - Configuração da notification_url no código
 * - Acessibilidade da URL do webhook
 * 
 * Uso: node verificar_configuracao.js
 */

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const axios = require('axios');

// Cores para o console
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m'
};

// Função para verificar se uma URL é acessível
async function verificarURL(url) {
  try {
    const response = await axios.get(url, { timeout: 5000 });
    return { acessivel: true, status: response.status };
  } catch (error) {
    if (error.response) {
      return { acessivel: true, status: error.response.status };
    }
    return { acessivel: false, erro: error.message };
  }
}

// Função para verificar se uma string contém uma URL HTTPS
function contemURLHTTPS(texto) {
  return /https:\/\/[\w.-]+(?:\.[\w.-]+)+[\w\-._~:/?#[\]@!$&'()*+,;=]+/i.test(texto);
}

// Função para verificar se uma string contém uma URL HTTP
function contemURLHTTP(texto) {
  return /http:\/\/[\w.-]+(?:\.[\w.-]+)+[\w\-._~:/?#[\]@!$&'()*+,;=]+/i.test(texto);
}

// Função principal
async function verificarConfiguracao() {
  console.log(`${colors.bright}${colors.cyan}=== VERIFICAÇÃO DE CONFIGURAÇÃO ===${colors.reset}\n`);
  
  // Verificar variáveis de ambiente
  console.log(`${colors.bright}Verificando variáveis de ambiente:${colors.reset}`);
  
  // Verificar APP_URL
  const appUrl = process.env.APP_URL;
  if (!appUrl) {
    console.log(`${colors.red}✗ APP_URL não está definida no arquivo .env${colors.reset}`);
  } else {
    const isHttps = appUrl.startsWith('https://');
    if (isHttps) {
      console.log(`${colors.green}✓ APP_URL está configurada com HTTPS: ${appUrl}${colors.reset}`);
    } else {
      console.log(`${colors.yellow}⚠ APP_URL não está usando HTTPS: ${appUrl}${colors.reset}`);
      console.log(`  ${colors.yellow}O Mercado Pago exige HTTPS para webhooks${colors.reset}`);
    }
    
    // Verificar acessibilidade da APP_URL
    try {
      const urlResult = await verificarURL(appUrl);
      if (urlResult.acessivel) {
        console.log(`${colors.green}✓ APP_URL é acessível (status: ${urlResult.status})${colors.reset}`);
      } else {
        console.log(`${colors.red}✗ APP_URL não é acessível: ${urlResult.erro}${colors.reset}`);
      }
    } catch (error) {
      console.log(`${colors.red}✗ Erro ao verificar APP_URL: ${error.message}${colors.reset}`);
    }
  }
  
  // Verificar credenciais do Mercado Pago
  const mpAccessToken = process.env.MERCADO_PAGO_ACCESS_TOKEN;
  if (!mpAccessToken) {
    console.log(`${colors.red}✗ MERCADO_PAGO_ACCESS_TOKEN não está definida${colors.reset}`);
  } else {
    const isSandbox = mpAccessToken.includes('TEST');
    if (isSandbox) {
      console.log(`${colors.yellow}⚠ Usando credenciais de TESTE do Mercado Pago${colors.reset}`);
      console.log(`  ${colors.yellow}As notificações podem não funcionar em ambiente de teste${colors.reset}`);
    } else {
      console.log(`${colors.green}✓ Usando credenciais de PRODUÇÃO do Mercado Pago${colors.reset}`);
    }
  }
  
  console.log();
  
  // Verificar configuração da notification_url no código
  console.log(`${colors.bright}Verificando configuração da notification_url:${colors.reset}`);
  
  const servicePath = path.join(__dirname, 'src', 'services', 'mercadopago.service.js');
  
  try {
    const serviceCode = fs.readFileSync(servicePath, 'utf8');
    
    // Verificar se notification_url está comentada
    if (serviceCode.includes('// notification_url:')) {
      console.log(`${colors.red}✗ notification_url está COMENTADA no código${colors.reset}`);
    } else if (serviceCode.includes('notification_url:')) {
      console.log(`${colors.green}✓ notification_url está configurada no código${colors.reset}`);
      
      // Verificar se notification_url usa APP_URL
      if (serviceCode.includes('notification_url: `${process.env.APP_URL}')) {
        console.log(`${colors.green}✓ notification_url está usando APP_URL${colors.reset}`);
      } else {
        console.log(`${colors.yellow}⚠ notification_url não está usando APP_URL${colors.reset}`);
      }
      
      // Verificar se há URLs hardcoded no código
      if (contemURLHTTPS(serviceCode)) {
        console.log(`${colors.yellow}⚠ Encontrada URL HTTPS hardcoded no código${colors.reset}`);
      }
      if (contemURLHTTP(serviceCode)) {
        console.log(`${colors.red}✗ Encontrada URL HTTP hardcoded no código${colors.reset}`);
      }
    } else {
      console.log(`${colors.red}✗ notification_url não encontrada no código${colors.reset}`);
    }
  } catch (error) {
    console.log(`${colors.red}✗ Erro ao ler o arquivo mercadopago.service.js: ${error.message}${colors.reset}`);
  }
  
  console.log();
  
  // Verificar webhook URL
  console.log(`${colors.bright}Verificando URL do webhook:${colors.reset}`);
  
  const webhookUrl = `${appUrl}/pagamentos/webhook/mercadopago`;
  console.log(`URL do webhook: ${webhookUrl}`);
  
  if (!appUrl) {
    console.log(`${colors.red}✗ Não é possível verificar webhook (APP_URL não definida)${colors.reset}`);
  } else {
    // Verificar se a URL do webhook é HTTPS
    if (webhookUrl.startsWith('https://')) {
      console.log(`${colors.green}✓ URL do webhook usa HTTPS${colors.reset}`);
    } else {
      console.log(`${colors.red}✗ URL do webhook não usa HTTPS${colors.reset}`);
      console.log(`  ${colors.red}O Mercado Pago rejeitará esta URL${colors.reset}`);
    }
    
    // Verificar se a URL do webhook é acessível externamente
    if (webhookUrl.includes('localhost') || webhookUrl.includes('127.0.0.1')) {
      console.log(`${colors.red}✗ URL do webhook usa localhost (não acessível externamente)${colors.reset}`);
      console.log(`  ${colors.yellow}Use ngrok para criar um túnel HTTPS para desenvolvimento${colors.reset}`);
    } else {
      console.log(`${colors.green}✓ URL do webhook não usa localhost${colors.reset}`);
      
      // Verificar acessibilidade da URL do webhook
      try {
        const webhookResult = await verificarURL(webhookUrl);
        if (webhookResult.acessivel) {
          console.log(`${colors.green}✓ URL do webhook é acessível (status: ${webhookResult.status})${colors.reset}`);
        } else {
          console.log(`${colors.red}✗ URL do webhook não é acessível: ${webhookResult.erro}${colors.reset}`);
        }
      } catch (error) {
        console.log(`${colors.red}✗ Erro ao verificar URL do webhook: ${error.message}${colors.reset}`);
      }
    }
  }
  
  console.log();
  console.log(`${colors.bright}${colors.magenta}=== RECOMENDAÇÕES ===${colors.reset}`);
  
  // Verificar se está usando localhost
  if (appUrl && (appUrl.includes('localhost') || appUrl.includes('127.0.0.1'))) {
    console.log(`${colors.yellow}1. Você está usando localhost (${appUrl})${colors.reset}`);
    console.log(`   ${colors.yellow}Para testes, use ngrok para criar um túnel HTTPS:${colors.reset}`);
    console.log(`   ${colors.reset}   ngrok http 3000${colors.reset}`);
    console.log(`   ${colors.reset}   node configurar_ngrok.js https://sua-url-ngrok.io${colors.reset}`);
  }
  
  // Verificar se notification_url está comentada
  try {
    const serviceCode = fs.readFileSync(servicePath, 'utf8');
    if (serviceCode.includes('// notification_url:')) {
      console.log(`${colors.yellow}2. A notification_url está comentada no código${colors.reset}`);
      console.log(`   ${colors.yellow}Descomente a linha no arquivo src/services/mercadopago.service.js${colors.reset}`);
    }
  } catch (error) {}
  
  // Verificar se está usando HTTP em vez de HTTPS
  if (appUrl && appUrl.startsWith('http://')) {
    console.log(`${colors.yellow}3. Você está usando HTTP em vez de HTTPS${colors.reset}`);
    console.log(`   ${colors.yellow}O Mercado Pago exige HTTPS para webhooks${colors.reset}`);
  }
  
  console.log();
  console.log(`${colors.bright}Para mais informações, consulte:${colors.reset}`);
  console.log(`- ${colors.reset}README_CONFIRMACAO_PIX.md${colors.reset}`);
  console.log(`- ${colors.reset}INSTRUCOES_CONFIRMACAO_PIX.md${colors.reset}`);
  console.log(`- ${colors.reset}GUIA_TESTE_WEBHOOK.md${colors.reset}`);
}

// Executar função principal
verificarConfiguracao();