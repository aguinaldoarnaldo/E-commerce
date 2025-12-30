-- Schema do banco de dados para o e-commerce Mundo dos Doces
CREATE DATABASE IF NOT EXISTS mundo_dos_doces;
USE mundo_dos_doces;

-- Tabela de categorias
CREATE TABLE categorias (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    descricao TEXT,
    ativo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabela de produtos
CREATE TABLE produtos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(200) NOT NULL,
    descricao TEXT,
    preco DECIMAL(10,2) NOT NULL,
    imagem VARCHAR(500),
    categoria_id INT,
    estoque INT DEFAULT 0,
    ativo BOOLEAN DEFAULT TRUE,
    destaque BOOLEAN DEFAULT FALSE,
    badge VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (categoria_id) REFERENCES categorias(id)
);

-- Tabela de clientes
CREATE TABLE clientes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(200) NOT NULL,
    email VARCHAR(200) UNIQUE NOT NULL,
    telefone VARCHAR(20),
    senha VARCHAR(255),
    endereco TEXT,
    cidade VARCHAR(100),
    estado VARCHAR(2),
    cep VARCHAR(10),
    ativo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabela de pedidos
CREATE TABLE pedidos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cliente_id INT,
    numero_pedido VARCHAR(20) UNIQUE NOT NULL,
    status ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled') DEFAULT 'pending',
    subtotal DECIMAL(10,2) NOT NULL,
    frete DECIMAL(10,2) DEFAULT 0,
    desconto DECIMAL(10,2) DEFAULT 0,
    total DECIMAL(10,2) NOT NULL,
    metodo_pagamento VARCHAR(50),
    observacoes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (cliente_id) REFERENCES clientes(id)
);

-- Tabela de itens do pedido
CREATE TABLE pedido_itens (
    id INT AUTO_INCREMENT PRIMARY KEY,
    pedido_id INT NOT NULL,
    produto_id INT NOT NULL,
    quantidade INT NOT NULL,
    preco_unitario DECIMAL(10,2) NOT NULL,
    subtotal DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (pedido_id) REFERENCES pedidos(id) ON DELETE CASCADE,
    FOREIGN KEY (produto_id) REFERENCES produtos(id)
);

-- Tabela de administradores
CREATE TABLE administradores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(200) NOT NULL,
    email VARCHAR(200) UNIQUE NOT NULL,
    senha VARCHAR(255) NOT NULL,
    ativo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabela de configurações
CREATE TABLE configuracoes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    chave VARCHAR(100) UNIQUE NOT NULL,
    valor TEXT,
    descricao TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Inserir dados iniciais
INSERT INTO categorias (nome, descricao) VALUES
('Bolos', 'Deliciosos bolos artesanais'),
('Tortas', 'Tortas cremosas e saborosas'),
('Doces', 'Doces tradicionais e gourmet'),
('Cookies', 'Cookies crocantes e macios');

INSERT INTO produtos (nome, descricao, preco, imagem, categoria_id, estoque, destaque, badge) VALUES
('Bolo de Chocolate', 'Delicioso bolo de chocolate com cobertura de ganache e morangos frescos.', 2500.00, 'uploads/produtos/bolo_chocolate.jpg', 1, 10, TRUE, 'Mais Vendido'),
('Torta de Morango', 'Torta cremosa com morangos frescos e chantilly caseiro.', 2100.00, 'uploads/produtos/torta_morango.jpg', 2, 8, TRUE, 'Novidade'),
('Cookies de Chocolate', 'Cookies crocantes com gotas de chocolate belga.', 700.00, 'uploads/produtos/cookies_chocolate.jpg', 4, 20, FALSE, NULL),
('Bolo de Cenoura', 'Bolo de cenoura tradicional com cobertura de chocolate.', 2300.00, 'uploads/produtos/bolo_cenoura.jpg', 1, 12, FALSE, NULL),
('Brigadeiro Gourmet', 'Brigadeiros artesanais com sabores especiais.', 450.00, 'uploads/produtos/brigadeiro_gourmet.jpg', 3, 50, FALSE, 'Especial'),
('Torta de Limão', 'Torta refrescante de limão com merengue italiano.', 1950.00, 'uploads/produtos/torta_limao.jpg', 2, 6, FALSE, NULL),
('Bolo Red Velvet', 'Bolo aveludado com cream cheese e decoração elegante.', 3000.00, 'uploads/produtos/bolo_red_velvet.jpg', 1, 5, TRUE, 'Premium'),
('Macarons Coloridos', 'Macarons franceses com recheios variados e cores vibrantes.', 850.00, 'uploads/produtos/macarons_coloridos.jpg', 3, 30, FALSE, 'Importado');

INSERT INTO administradores (nome, email, senha) VALUES
('Administrador', 'admin@mundodosdoces.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi');

INSERT INTO configuracoes (chave, valor, descricao) VALUES
('frete_gratis_valor', '5000.00', 'Valor mínimo para frete grátis em Kz'),
('desconto_pix', '5', 'Percentual de desconto para pagamento via PIX'),
('taxa_frete', '500.00', 'Taxa de frete padrão em Kz'),
('site_nome', 'Mundo dos Doces Angola', 'Nome do site'),
('site_email', 'contato@mundodosdoces.ao', 'E-mail de contato'),
('site_telefone', '+244 923 456 789', 'Telefone de contato'),
('moeda', 'Kz', 'Símbolo da moeda'),
('pais', 'Angola', 'País de operação');
