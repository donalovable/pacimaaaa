/**
 * Script para configurar o ngrok para testes de webhook do Mercado Pago
 * 
 * Este script deve ser executado após iniciar o ngrok e obter a URL HTTPS
 * Ele atualiza o arquivo .env com a URL do ngrok
 * 
 * Uso: node configurar_ngrok.js https://sua-url-ngrok.io
 */

const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

// Verificar se a URL foi fornecida como argumento
if (process.argv.length < 3) {
  console.error('Erro: URL do ngrok não fornecida');
  console.log('Uso: node configurar_ngrok.js https://sua-url-ngrok.io');
  process.exit(1);
}

// Obter a URL do ngrok do argumento da linha de comando
const ngrokUrl = process.argv[2];

// Verificar se a URL é HTTPS
if (!ngrokUrl.startsWith('https://')) {
  console.error('Erro: A URL deve começar com https://');
  console.log('O Mercado Pago exige HTTPS para webhooks');
  process.exit(1);
}

// Caminho para o arquivo .env
const envPath = path.resolve(__dirname, '.env');

// Verificar se o arquivo .env existe
if (!fs.existsSync(envPath)) {
  console.error(`Erro: Arquivo .env não encontrado em ${envPath}`);
  process.exit(1);
}

// Ler o conteúdo atual do arquivo .env
let envContent = fs.readFileSync(envPath, 'utf8');

// Substituir a linha APP_URL
envContent = envContent.replace(
  /APP_URL=.*/,
  `APP_URL=${ngrokUrl}`
);

// Escrever o conteúdo atualizado no arquivo .env
fs.writeFileSync(envPath, envContent);

console.log(`Arquivo .env atualizado com sucesso!`);
console.log(`APP_URL configurado para: ${ngrokUrl}`);
console.log('\nAgora reinicie o servidor para aplicar as alterações.');
console.log('\nPara testar o webhook, realize um pagamento PIX e verifique os logs.');