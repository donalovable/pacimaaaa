# Guia para Testar Webhooks do Mercado Pago com ngrok

Este guia explica como configurar e testar a confirmação automática de pagamentos PIX usando o ngrok para criar um túnel HTTPS para seu servidor local.

## Passo 1: Instalar o ngrok

1. Baixe o ngrok em [https://ngrok.com/download](https://ngrok.com/download)
2. Extraia o arquivo baixado
3. Siga as instruções de instalação para o seu sistema operacional

## Passo 2: Iniciar o ngrok

1. Abra um terminal/prompt de comando
2. Navegue até a pasta onde o ngrok está instalado
3. Execute o comando para criar um túnel para a porta do seu servidor:

```
ngrok http 3000
```

4. O ngrok exibirá uma interface com informações sobre o túnel criado
5. Copie a URL HTTPS fornecida pelo ngrok (ex: https://a1b2c3d4.ngrok.io)

## Passo 3: Configurar o sistema para usar a URL do ngrok

1. Execute o script de configuração fornecido, passando a URL HTTPS do ngrok como argumento:

```
node configurar_ngrok.js https://a1b2c3d4.ngrok.io
```

2. O script atualizará automaticamente o arquivo `.env` com a URL do ngrok

## Passo 4: Reiniciar o servidor

1. Pare o servidor atual (se estiver em execução)
2. Inicie o servidor novamente:

```
node app.js
```

## Passo 5: Testar a confirmação automática

1. Acesse o sistema através da URL do ngrok (https://a1b2c3d4.ngrok.io)
2. Realize um pagamento PIX de teste
3. Verifique os logs do servidor para confirmar que a notificação foi recebida e processada
4. Verifique se o status do pagamento foi atualizado automaticamente para "confirmado"

## Solução de Problemas

### Verificar se o webhook está funcionando

1. Observe os logs do servidor após realizar um pagamento PIX
2. Procure por mensagens como "Webhook do Mercado Pago recebido"
3. Se não houver mensagens, verifique se a URL do ngrok está correta e se o servidor está em execução

### Verificar a interface do ngrok

1. A interface do ngrok exibe todas as requisições recebidas
2. Verifique se há requisições POST para o endpoint `/pagamentos/webhook/mercadopago`
3. Observe o código de status das respostas (deve ser 200)

### Testar manualmente o webhook

Você pode usar ferramentas como Postman ou curl para enviar uma requisição POST para o endpoint do webhook:

```
curl -X POST https://a1b2c3d4.ngrok.io/pagamentos/webhook/mercadopago \
  -H "Content-Type: application/json" \
  -d '{"type":"payment","data":{"id":"123456789"}}'
```

## Observações Importantes

- O ngrok gera uma URL diferente a cada execução, a menos que você tenha uma conta paga
- Lembre-se de atualizar a configuração sempre que reiniciar o ngrok
- Em ambiente de teste, as notificações do Mercado Pago podem não ser enviadas imediatamente
- Mantenha a verificação manual de status como fallback

## Próximos Passos

Quando estiver pronto para ir para produção:

1. Configure um domínio HTTPS para seu sistema
2. Atualize o arquivo `.env` com a URL de produção
3. Configure o webhook no painel do desenvolvedor do Mercado Pago
4. Use credenciais de produção do Mercado Pago