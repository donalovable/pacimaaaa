# Instruções para Criar o Banco de Dados no phpMyAdmin

Este documento contém instruções passo a passo para criar o banco de dados e tabelas usando o phpMyAdmin.

## Pré-requisitos

- Servidor MySQL instalado e em execução
- phpMyAdmin instalado e configurado
- Acesso ao phpMyAdmin com privilégios de administrador

## Passos para Criar o Banco de Dados

### 1. Acessar o phpMyAdmin

1. Abra seu navegador e acesse o phpMyAdmin (geralmente em http://localhost/phpmyadmin/)
2. Faça login com suas credenciais (usuário padrão: `root`)

### 2. Criar o Banco de Dados

#### Método 1: Usando a Interface Gráfica

1. Na página inicial do phpMyAdmin, clique em "Novo" no painel lateral esquerdo
2. No campo "Nome do banco de dados", digite `sistema_pagamentos`
3. Selecione `utf8mb4_unicode_ci` como collation
4. Clique em "Criar"

#### Método 2: Usando o Script SQL

1. Na página inicial do phpMyAdmin, clique na aba "SQL"
2. Copie e cole o conteúdo do arquivo `database_setup.sql`
3. Clique em "Executar"

### 3. Verificar a Criação do Banco de Dados

1. No painel lateral esquerdo, você deve ver o banco de dados `sistema_pagamentos`
2. Clique nele para expandir e verificar se as tabelas foram criadas:
   - `usuarios`
   - `pescadores`
   - `pagamentos`

### 4. Verificar o Usuário Administrador

1. Clique na tabela `usuarios`
2. Clique na aba "Procurar"
3. Você deve ver um registro com:
   - Nome: `Administrador`
   - Email: `admin@example.com`
   - Cargo: `administrador`

## Estrutura do Banco de Dados

### Tabela `usuarios`

- `id`: INT, AUTO_INCREMENT, PRIMARY KEY
- `nome`: VARCHAR(255), NOT NULL
- `email`: VARCHAR(255), NOT NULL, UNIQUE
- `senha`: VARCHAR(255), NOT NULL
- `cargo`: ENUM('comum', 'administrador'), DEFAULT 'comum'
- `ativo`: BOOLEAN, DEFAULT TRUE
- `created_at`: TIMESTAMP, DEFAULT CURRENT_TIMESTAMP
- `updated_at`: TIMESTAMP, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP

### Tabela `pescadores`

- `id`: INT, AUTO_INCREMENT, PRIMARY KEY
- `nome`: VARCHAR(255), NOT NULL
- `cpf`: VARCHAR(14), NOT NULL, UNIQUE
- `telefone`: VARCHAR(15)
- `endereco`: TEXT
- `data_entrada`: TIMESTAMP, DEFAULT CURRENT_TIMESTAMP
- `situacao`: ENUM('ativo', 'inativo'), DEFAULT 'ativo'
- `created_at`: TIMESTAMP, DEFAULT CURRENT_TIMESTAMP
- `updated_at`: TIMESTAMP, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP

### Tabela `pagamentos`

- `id`: INT, AUTO_INCREMENT, PRIMARY KEY
- `valor`: DECIMAL(10, 2), NOT NULL
- `data_hora`: TIMESTAMP, DEFAULT CURRENT_TIMESTAMP
- `forma_pagamento`: ENUM('pix', 'cartao', 'dinheiro'), NOT NULL
- `descricao`: TEXT, NOT NULL
- `referencia_externa`: VARCHAR(255)
- `status`: ENUM('pendente', 'confirmado', 'cancelado'), DEFAULT 'pendente'
- `pescador_id`: INT, NOT NULL, FOREIGN KEY REFERENCES pescadores(id)
- `usuario_id`: INT, NOT NULL, FOREIGN KEY REFERENCES usuarios(id)
- `created_at`: TIMESTAMP, DEFAULT CURRENT_TIMESTAMP
- `updated_at`: TIMESTAMP, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP

## Credenciais de Acesso ao Sistema

Após criar o banco de dados, você pode acessar o sistema com as seguintes credenciais:

- **Email**: admin@example.com
- **Senha**: admin123

**Importante**: Por segurança, altere a senha do administrador após o primeiro login.