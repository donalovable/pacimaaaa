-- Criação do banco de dados
CREATE DATABASE IF NOT EXISTS sistema_pagamentos;
USE sistema_pagamentos;

-- Tabela de usuários
CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  senha VARCHAR(255) NOT NULL,
  cargo ENUM('comum', 'administrador') DEFAULT 'comum',
  ativo BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabela de pescadores
CREATE TABLE IF NOT EXISTS pescadores (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  cpf VARCHAR(14) NOT NULL UNIQUE,
  telefone VARCHAR(15),
  endereco TEXT,
  data_entrada TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  situacao ENUM('ativo', 'inativo') DEFAULT 'ativo',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabela de pagamentos
CREATE TABLE IF NOT EXISTS pagamentos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  valor DECIMAL(10, 2) NOT NULL,
  data_hora TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  forma_pagamento ENUM('pix', 'cartao', 'dinheiro') NOT NULL,
  descricao TEXT NOT NULL,
  referencia_externa VARCHAR(255),
  status ENUM('pendente', 'confirmado', 'cancelado') DEFAULT 'pendente',
  pescador_id INT NOT NULL,
  usuario_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (pescador_id) REFERENCES pescadores(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Inserir um usuário administrador padrão (senha: admin123)
-- A senha está com hash bcrypt e deve ser alterada após o primeiro login
INSERT INTO usuarios (nome, email, senha, cargo) VALUES
('Administrador', 'admin@example.com', '$2a$10$ywfGm9gYLPJ3/BX5VRYTqesMGOIkL0Z8PsTmEJOLzU0SZ9PMmPGHu', 'administrador');