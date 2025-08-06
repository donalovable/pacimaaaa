# Confirmação Automática de Pagamentos PIX

Este documento fornece instruções completas para configurar e testar a confirmação automática de pagamentos PIX usando o Mercado Pago.

## Arquivos de Configuração e Ferramentas

Foram criados os seguintes arquivos para facilitar a configuração e teste da confirmação automática:

1. **INSTRUCOES_CONFIRMACAO_PIX.md** - Documentação detalhada sobre como funciona a confirmação automática
2. **GUIA_TESTE_WEBHOOK.md** - Guia passo a passo para testar webhooks usando ngrok
3. **configurar_ngrok.js** - Script para configurar o sistema com a URL do ngrok
4. **testar_webhook.js** - Script para testar manualmente o webhook
5. **verificar_pagamento.js** - Script para verificar o status de um pagamento no banco de dados
6. **atualizar_status_pagamento.js** - Script para atualizar manualmente o status de um pagamento
7. **monitorar_logs_webhook.js** - Script para monitorar logs relacionados ao webhook em tempo real
8. **verificar_configuracao.js** - Script para verificar a configuração atual do sistema
9. **testar_api_mercadopago.js** - Script para testar a conexão com a API do Mercado Pago

## Configuração Rápida

### Para Ambiente de Desenvolvimento (Testes)

1. **Instale e configure o ngrok**:
   ```
   ngrok http 3000
   ```

2. **Configure o sistema com a URL do ngrok**:
   ```
   node configurar_ngrok.js https://sua-url-ngrok.io
   ```

3. **Reinicie o servidor**:
   ```
   node app.js
   ```

4. **Teste o webhook manualmente** (opcional):
   ```
   node testar_webhook.js
   ```

### Para Ambiente de Produção

1. **Configure um domínio com HTTPS**

2. **Atualize o arquivo `.env`**:
   ```
   APP_URL=https://seu-dominio.com
   ```

3. **Configure o webhook no painel do Mercado Pago**:
   - Acesse [https://www.mercadopago.com.br/developers/panel](https://www.mercadopago.com.br/developers/panel)
   - Vá em "Webhooks" > "Configurar notificações"
   - Configure a URL: `https://seu-dominio.com/pagamentos/webhook/mercadopago`

4. **Use credenciais de produção do Mercado Pago**

## Ferramentas de Teste e Diagnóstico

### Verificação da Configuração do Sistema

Para verificar se o sistema está configurado corretamente para receber webhooks:

```
node verificar_configuracao.js
```

Este script verifica:
- Se a APP_URL está configurada com HTTPS
- Se as credenciais do Mercado Pago estão configuradas
- Se a notification_url está configurada corretamente no código
- Se a URL do webhook é acessível externamente

O script fornece recomendações específicas para corrigir problemas encontrados.

### Monitoramento de Logs em Tempo Real

Para monitorar os logs relacionados ao webhook em tempo real:

```
node monitorar_logs_webhook.js
```

Este script inicia o servidor e filtra apenas as mensagens relacionadas ao webhook do Mercado Pago, destacando palavras-chave importantes.

### Verificação de Status de Pagamento

Para verificar o status atual de um pagamento no banco de dados:

```
node verificar_pagamento.js [id_pagamento]
```

Você pode usar tanto o ID interno do pagamento quanto a referência externa do Mercado Pago.

### Atualização Manual de Status

Se precisar atualizar manualmente o status de um pagamento:

```
node atualizar_status_pagamento.js [id_pagamento] [novo_status]
```

Valores válidos para [novo_status]: pendente, confirmado, cancelado

### Teste Manual do Webhook

Para simular uma notificação do Mercado Pago:

```
node testar_webhook.js [id_pagamento] [referencia_externa]
```

Este script envia uma notificação simulada para o endpoint do webhook e também simula a resposta da API do Mercado Pago.

### Teste da API do Mercado Pago

Para verificar se as credenciais do Mercado Pago estão funcionando corretamente:

```
node testar_api_mercadopago.js
```

Este script testa a conexão com a API do Mercado Pago, verifica se as credenciais estão válidas e exibe os últimos pagamentos registrados na sua conta.

## Verificação e Solução de Problemas

### Logs do Sistema

Verifique os logs do servidor para confirmar que as notificações estão sendo recebidas e processadas corretamente. Procure por mensagens como:

- "Webhook do Mercado Pago recebido"
- "Processando notificação de pagamento"
- "Dados do pagamento processados"
- "Pagamento encontrado"
- "Atualizando status do pagamento para 'confirmado'"

### Verificação Manual

Se a confirmação automática não estiver funcionando, você pode verificar manualmente o status do pagamento acessando a página de detalhes do pagamento. O sistema tentará atualizar o status do pagamento consultando o Mercado Pago.

### Teste com Pagamentos Reais

Para testar completamente a confirmação automática, é necessário realizar pagamentos PIX reais. Os pagamentos de teste com credenciais de teste podem não enviar notificações.

## Observações Importantes

- O Mercado Pago **exige HTTPS** para webhooks
- As notificações podem levar alguns segundos para serem enviadas
- Mantenha a verificação manual de status como fallback
- Configure corretamente o webhook no painel do Mercado Pago

## Suporte

Se precisar de ajuda adicional, consulte a documentação oficial do Mercado Pago sobre webhooks:
[https://www.mercadopago.com.br/developers/pt/docs/checkout-api/webhooks](https://www.mercadopago.com.br/developers/pt/docs/checkout-api/webhooks)