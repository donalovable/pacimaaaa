# Instruções para Confirmação Automática de Pagamentos PIX

## Visão Geral

Este documento explica como funciona a confirmação automática de pagamentos PIX no sistema e como configurá-la corretamente.

## Como Funciona

A confirmação automática de pagamentos PIX é realizada através do mecanismo de webhooks do Mercado Pago. Quando um pagamento PIX é realizado, o Mercado Pago envia uma notificação para a URL configurada no sistema, que então processa essa notificação e atualiza o status do pagamento automaticamente.

## Configurações Realizadas

As seguintes alterações foram implementadas para habilitar a confirmação automática:

1. Adicionada a URL de notificação (webhook) na criação do pagamento PIX
2. Configurada uma rota específica para receber as notificações do Mercado Pago sem necessidade de autenticação
3. Melhorada a função de processamento de webhook para registrar logs detalhados e tratar corretamente as notificações

## Requisitos

Para que a confirmação automática funcione corretamente, é necessário:

1. **URL Pública com HTTPS**: O sistema DEVE estar acessível através de uma URL pública com HTTPS. O Mercado Pago **não aceita** URLs HTTP para notificações.

2. **Configuração do .env**: A variável `APP_URL` no arquivo `.env` deve apontar para a URL pública do sistema com HTTPS:

```
APP_URL=https://seu-dominio.com
```

3. **Ativar a URL de Notificação**: No arquivo `mercadopago.service.js`, você precisará descomentar e configurar a linha `notification_url` quando tiver um domínio HTTPS:

```javascript
notification_url: `https://seu-dominio.com/pagamentos/webhook/mercadopago`
```

4. **Credenciais de Produção**: Utilizar credenciais de produção do Mercado Pago

## Configuração para Testes

Para testar a confirmação automática em ambiente de desenvolvimento, você pode usar ferramentas como o ngrok para criar um túnel HTTPS seguro para seu servidor local:

1. Instale o ngrok: [https://ngrok.com/download](https://ngrok.com/download)

2. Execute o ngrok para criar um túnel para a porta do seu servidor:
   ```
   ngrok http 3000
   ```

3. Copie a URL HTTPS fornecida pelo ngrok (ex: https://a1b2c3d4.ngrok.io)

4. Atualize a variável `APP_URL` no arquivo `.env`:
   ```
   APP_URL=https://a1b2c3d4.ngrok.io
   ```

5. Edite o arquivo `mercadopago.service.js` para descomentar e atualizar a URL de notificação:
   ```javascript
   notification_url: `https://a1b2c3d4.ngrok.io/pagamentos/webhook/mercadopago`
   ```

6. Reinicie o servidor para aplicar as alterações

7. Teste realizando um pagamento PIX e verifique nos logs se a notificação é recebida

**Observação**: O ngrok gera uma URL diferente a cada execução, a menos que você tenha uma conta paga. Lembre-se de atualizar a URL no `.env` e no código sempre que reiniciar o ngrok.

## Testando a Confirmação Automática

1. Realize um pagamento PIX de teste
2. Verifique os logs do sistema para confirmar que a notificação foi recebida e processada
3. Verifique se o status do pagamento foi atualizado automaticamente para "confirmado"

## Solução de Problemas

Se a confirmação automática não estiver funcionando, verifique:

1. Se a URL pública está corretamente configurada no `.env`
2. Se o sistema está acessível externamente (teste acessando a URL pública em outro dispositivo)
3. Se as credenciais do Mercado Pago estão corretas
4. Verifique os logs do sistema para identificar possíveis erros no processamento das notificações

## Observações Importantes

- As notificações do Mercado Pago podem levar alguns segundos para serem enviadas após a confirmação do pagamento
- Em ambiente de teste, as notificações podem não ser enviadas corretamente
- É recomendável manter a verificação manual de status como fallback

## Configuração no Painel do Mercado Pago

Para garantir que as notificações sejam enviadas corretamente, também é recomendável configurar o webhook no painel do desenvolvedor do Mercado Pago:

1. Acesse [https://www.mercadopago.com.br/developers/panel](https://www.mercadopago.com.br/developers/panel)
2. Selecione sua aplicação
3. Vá em "Webhooks" > "Configurar notificações"
4. Configure a URL de produção: `https://seu-dominio.com/pagamentos/webhook/mercadopago`
5. Selecione o evento "Pagamentos" para receber notificações

Com essas configurações, o sistema estará pronto para receber e processar automaticamente as confirmações de pagamentos PIX.