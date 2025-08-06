# Sistema de Pagamentos para Sindicato de Pescadores

Este é um sistema web desenvolvido para gerenciar pagamentos de pescadores associados ao sindicato. O sistema permite o registro de pescadores, processamento de pagamentos (dinheiro, PIX e cartão), geração de relatórios e gerenciamento de usuários.

> **Nota importante:** Esta versão do sistema foi atualizada para utilizar dados reais do banco de dados em todas as páginas, removendo os dados fictícios que existiam anteriormente.

## Funcionalidades

### Gestão de Pescadores
- Cadastro de pescadores com informações pessoais
- Listagem com filtros e paginação
- Visualização de detalhes e histórico de pagamentos
- Ativação/inativação de cadastros

### Processamento de Pagamentos
- Pagamentos em dinheiro com confirmação imediata
- Pagamentos via PIX com geração de QR Code
- Pagamentos via cartão com integração ao Mercado Pago
- Confirmação e cancelamento manual de pagamentos
- Webhook para confirmação automática de pagamentos

### Relatórios
- Relatório mensal de pagamentos
- Relatório por forma de pagamento
- Relatório por atendente
- Relatório por motivo/descrição
- Exportação de dados para CSV

### Gestão de Usuários
- Cadastro de usuários (administradores e atendentes)
- Controle de acesso baseado em perfis
- Alteração de senha
- Ativação/inativação de usuários

## Tecnologias Utilizadas

### Backend
- Node.js
- Express.js
- MySQL (banco de dados)
- Sequelize (ORM)
- Express-Handlebars (template engine)
- Mercado Pago API (processamento de pagamentos)

### Frontend
- HTML5, CSS3, JavaScript
- Bootstrap 5 (framework CSS)
- Font Awesome (ícones)
- Chart.js (gráficos)
- jQuery

## Atualizações Recentes

### Remoção de Dados Fictícios
O sistema foi atualizado para utilizar exclusivamente dados reais do banco de dados em todas as páginas:

- **Dashboard**: Agora carrega dados reais de pagamentos, pescadores ativos e estatísticas via API
- **Páginas estáticas**: Arquivos HTML estáticos com dados fictícios foram removidos
- **Tratamento de erros**: Melhorias no tratamento de erros ao carregar dados
- **Autenticação**: Adicionada verificação de autenticação em todas as rotas da API

## Requisitos

- Node.js (versão 14 ou superior)
- MySQL (versão 5.7 ou superior)
- Conta no Mercado Pago (para processamento de pagamentos)

## Instalação

1. Clone o repositório:
   ```
   git clone https://github.com/seu-usuario/sistema-pagamentos-pescadores.git
   cd sistema-pagamentos-pescadores
   ```

2. Instale as dependências:
   ```
   npm install
   ```

3. Configure as variáveis de ambiente:
   ```
   cp .env.example .env
   ```
   Edite o arquivo `.env` com suas configurações.

4. Inicie o servidor:
   ```
   npm run dev
   ```

5. Acesse o sistema no navegador:
   ```
   http://localhost:3000
   ```

## Estrutura do Projeto

```
├── app.js                 # Ponto de entrada da aplicação
├── package.json           # Dependências e scripts
├── .env.example           # Exemplo de variáveis de ambiente
├── public/                # Arquivos estáticos (CSS, JS, imagens)
│   ├── css/               # Folhas de estilo
│   └── js/                # Scripts JavaScript
│       ├── dashboard-charts.js  # Carrega dados reais para o dashboard
│       └── scripts.js     # Scripts gerais do sistema
├── src/
│   ├── controllers/       # Controladores da aplicação
│   │   ├── auth.controller.js       # Autenticação
│   │   ├── dashboard.controller.js  # Dados do dashboard
│   │   ├── pagamento.controller.js  # Gestão de pagamentos
│   │   ├── pescador.controller.js   # Gestão de pescadores
│   │   ├── relatorio.controller.js  # Geração de relatórios
│   │   └── usuario.controller.js    # Gestão de usuários
│   ├── helpers/           # Funções auxiliares
│   ├── middlewares/       # Middlewares personalizados
│   ├── models/            # Modelos de dados
│   ├── routes/            # Definição de rotas
│   │   ├── auth.routes.js       # Rotas de autenticação
│   │   ├── dashboard.routes.js  # Rotas do dashboard e API de dados
│   │   ├── pagamento.routes.js  # Rotas de pagamentos
│   │   ├── pescador.routes.js   # Rotas de pescadores
│   │   ├── relatorio.routes.js  # Rotas de relatórios
│   │   └── usuario.routes.js    # Rotas de usuários
│   ├── services/          # Serviços externos (Mercado Pago, etc)
│   └── views/             # Templates Handlebars
│       ├── layouts/       # Layouts principais
│       ├── partials/      # Componentes reutilizáveis
│       ├── pescadores/    # Views de pescadores
│       ├── pagamentos/    # Views de pagamentos
│       └── dashboard.handlebars  # View do dashboard
```

## Usuário Padrão

Ao iniciar o sistema pela primeira vez, um usuário administrador padrão é criado:

- **Email**: admin@example.com
- **Senha**: admin123

**Importante**: Altere a senha deste usuário após o primeiro login.

## Licença

Este projeto está licenciado sob a licença ISC.