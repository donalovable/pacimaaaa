/**
 * Script para testar a conexão com a API do Mercado Pago
 * 
 * Este script verifica:
 * - Se as credenciais do Mercado Pago estão configuradas corretamente
 * - Se é possível obter informações da conta
 * - Se é possível buscar pagamentos
 * 
 * Uso: node testar_api_mercadopago.js
 */

require('dotenv').config();
const mercadopago = require('mercadopago');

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

// Configurar Mercado Pago
const accessToken = process.env.MERCADO_PAGO_ACCESS_TOKEN;

if (!accessToken) {
  console.error(`${colors.red}Erro: MERCADO_PAGO_ACCESS_TOKEN não está definido no arquivo .env${colors.reset}`);
  process.exit(1);
}

mercadopago.configure({
  access_token: accessToken
});

// Função para testar a conexão com a API do Mercado Pago
async function testarConexaoMercadoPago() {
  console.log(`${colors.bright}${colors.cyan}=== TESTE DE CONEXÃO COM A API DO MERCADO PAGO ===${colors.reset}\n`);
  
  // Verificar credenciais
  console.log(`${colors.bright}Verificando credenciais:${colors.reset}`);
  console.log(`Access Token: ${accessToken.substring(0, 8)}...${accessToken.substring(accessToken.length - 4)}`);
  
  const isSandbox = accessToken.includes('TEST');
  if (isSandbox) {
    console.log(`${colors.yellow}⚠ Usando credenciais de TESTE${colors.reset}`);
  } else {
    console.log(`${colors.green}✓ Usando credenciais de PRODUÇÃO${colors.reset}`);
  }
  
  console.log();
  
  // Testar obtenção de informações da conta
  console.log(`${colors.bright}Testando obtenção de informações da conta:${colors.reset}`);
  try {
    const response = await mercadopago.merchant_orders.search();
    console.log(`${colors.green}✓ Conexão com a API estabelecida com sucesso${colors.reset}`);
    console.log(`  Resposta da API: Status ${response.status}`);
  } catch (error) {
    console.log(`${colors.red}✗ Erro ao conectar com a API: ${error.message}${colors.reset}`);
    if (error.cause) {
      console.log(`  Causa do erro: ${JSON.stringify(error.cause)}`);
    }
    process.exit(1);
  }
  
  console.log();
  
  // Testar busca de pagamentos
  console.log(`${colors.bright}Testando busca de pagamentos:${colors.reset}`);
  try {
    const pagamentos = await mercadopago.payment.search({
      limit: 5,
      sort: 'date_created',
      criteria: 'desc'
    });
    
    if (pagamentos.body.results.length > 0) {
      console.log(`${colors.green}✓ Encontrados ${pagamentos.body.results.length} pagamentos${colors.reset}`);
      
      console.log(`\n${colors.bright}Últimos pagamentos:${colors.reset}`);
      pagamentos.body.results.forEach((pagamento, index) => {
        const status = pagamento.status;
        const statusColor = status === 'approved' ? colors.green : 
                           (status === 'pending' ? colors.yellow : colors.red);
        
        console.log(`${colors.bright}Pagamento #${index + 1}:${colors.reset}`);
        console.log(`  ID: ${pagamento.id}`);
        console.log(`  Status: ${statusColor}${pagamento.status}${colors.reset}`);
        console.log(`  Valor: ${pagamento.transaction_amount}`);
        console.log(`  Data: ${new Date(pagamento.date_created).toLocaleString()}`);
        console.log(`  Método: ${pagamento.payment_method_id}`);
        console.log(`  Referência Externa: ${pagamento.external_reference || 'N/A'}`);
        console.log();
      });
    } else {
      console.log(`${colors.yellow}⚠ Nenhum pagamento encontrado${colors.reset}`);
    }
  } catch (error) {
    console.log(`${colors.red}✗ Erro ao buscar pagamentos: ${error.message}${colors.reset}`);
    if (error.cause) {
      console.log(`  Causa do erro: ${JSON.stringify(error.cause)}`);
    }
  }
  
  console.log();
  console.log(`${colors.bright}${colors.green}=== TESTE CONCLUÍDO ===${colors.reset}`);
}

// Executar função principal
testarConexaoMercadoPago();