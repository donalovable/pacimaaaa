/**
 * Script para monitorar os logs do servidor em tempo real,
 * filtrando apenas as mensagens relacionadas ao webhook do Mercado Pago
 * 
 * Este script inicia o servidor e exibe apenas os logs relacionados ao webhook
 * 
 * Uso: node monitorar_logs_webhook.js
 */

const { spawn } = require('child_process');
const readline = require('readline');

// Palavras-chave para filtrar logs relacionados ao webhook
const KEYWORDS = [
  'webhook',
  'Webhook',
  'mercadopago',
  'MercadoPago',
  'Mercado Pago',
  'payment.updated',
  'notificação',
  'notification',
  'processando',
  'pagamento encontrado',
  'atualizando status',
  'confirmado',
  'cancelado'
];

// Cores para o console
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  underscore: '\x1b[4m',
  blink: '\x1b[5m',
  reverse: '\x1b[7m',
  hidden: '\x1b[8m',
  
  black: '\x1b[30m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',
  
  bgBlack: '\x1b[40m',
  bgRed: '\x1b[41m',
  bgGreen: '\x1b[42m',
  bgYellow: '\x1b[43m',
  bgBlue: '\x1b[44m',
  bgMagenta: '\x1b[45m',
  bgCyan: '\x1b[46m',
  bgWhite: '\x1b[47m'
};

// Função para destacar palavras-chave no texto
function highlightKeywords(text) {
  let highlighted = text;
  
  KEYWORDS.forEach(keyword => {
    const regex = new RegExp(keyword, 'gi');
    highlighted = highlighted.replace(regex, match => `${colors.bright}${colors.yellow}${match}${colors.reset}`);
  });
  
  return highlighted;
}

// Função para verificar se uma linha contém alguma das palavras-chave
function containsKeyword(line) {
  return KEYWORDS.some(keyword => line.toLowerCase().includes(keyword.toLowerCase()));
}

// Função para iniciar o servidor e monitorar os logs
function startServerAndMonitorLogs() {
  console.log(`${colors.bright}${colors.cyan}Iniciando monitoramento de logs do webhook do Mercado Pago...${colors.reset}`);
  console.log(`${colors.dim}Filtrando logs por palavras-chave: ${KEYWORDS.join(', ')}${colors.reset}`);
  console.log(`${colors.bright}${colors.magenta}=== LOGS DO WEBHOOK ====${colors.reset}\n`);
  
  // Iniciar o servidor usando nodemon para reiniciar automaticamente em caso de alterações
  const serverProcess = spawn('npx', ['nodemon', 'app.js'], {
    stdio: ['ignore', 'pipe', 'pipe'],
    shell: true
  });
  
  // Configurar leitura da saída padrão (stdout)
  const stdoutReader = readline.createInterface({
    input: serverProcess.stdout,
    terminal: false
  });
  
  // Configurar leitura da saída de erro (stderr)
  const stderrReader = readline.createInterface({
    input: serverProcess.stderr,
    terminal: false
  });
  
  // Processar cada linha da saída padrão
  stdoutReader.on('line', (line) => {
    if (containsKeyword(line)) {
      const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
      console.log(`${colors.dim}[${timestamp}] ${colors.green}[INFO]${colors.reset} ${highlightKeywords(line)}`);
    }
  });
  
  // Processar cada linha da saída de erro
  stderrReader.on('line', (line) => {
    if (containsKeyword(line)) {
      const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
      console.log(`${colors.dim}[${timestamp}] ${colors.red}[ERROR]${colors.reset} ${highlightKeywords(line)}`);
    }
  });
  
  // Lidar com o encerramento do processo
  serverProcess.on('close', (code) => {
    console.log(`\n${colors.bright}${colors.red}Servidor encerrado com código ${code}${colors.reset}`);
    process.exit(code);
  });
  
  // Lidar com sinais de interrupção (Ctrl+C)
  process.on('SIGINT', () => {
    console.log(`\n${colors.bright}${colors.yellow}Encerrando monitoramento...${colors.reset}`);
    serverProcess.kill('SIGINT');
  });
}

// Iniciar o monitoramento
startServerAndMonitorLogs();