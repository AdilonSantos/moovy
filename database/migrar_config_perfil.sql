-- Criação das tabelas para configurações do site e gerenciamento de usuários

-- Tabela de configurações do site
CREATE TABLE IF NOT EXISTS config_site (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    categoria TEXT NOT NULL,
    chave TEXT NOT NULL,
    valor TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(categoria, chave)
);

-- Inserir configurações padrão
INSERT OR IGNORE INTO config_site (categoria, chave, valor) VALUES
-- Configurações da Loja
('loja', 'nome', 'Moovy'),
('loja', 'slogan', 'Moda Moderna e Estilosa'),
('loja', 'logo', 'https://i.imgur.com/1Q9Z1Zm.png'),
('loja', 'cnpj', ''),
('loja', 'ie', ''),
('loja', 'endereco', ''),

-- Configurações PagBank
('pagbank', 'ambiente', 'sandbox'),
('pagbank', 'client_id', ''),
('pagbank', 'client_secret', ''),
('pagbank', 'token', ''),
('pagbank', 'webhook', 'https://localhost:3000/api/pagbank/webhook'),

-- Configurações Email
('email', 'provider', 'gmail'),
('email', 'remetente', 'adilonalmeidasantos@gmail.com'),
('email', 'senha', 'ajox spac ydpi siks'),
('email', 'nome', 'Moovy'),
('email', 'admin', 'adilonalmeidasantos@gmail.com'),

-- Configurações Contato
('contato', 'telefone1', ''),
('contato', 'telefone2', ''),
('contato', 'whatsapp', ''),
('contato', 'email', ''),
('contato', 'horario', ''),
('contato', 'instagram', ''),
('contato', 'facebook', '');

-- Tabela de usuários admin (expandida)
CREATE TABLE IF NOT EXISTS admin_usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario TEXT UNIQUE NOT NULL,
    senha TEXT NOT NULL,
    nivel TEXT DEFAULT 'moderador' CHECK(nivel IN ('admin', 'moderador', 'visualizacao')),
    status TEXT DEFAULT 'ativo' CHECK(status IN ('ativo', 'inativo', 'suspenso')),
    ultimo_acesso DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Criar índices para melhor performance
CREATE INDEX IF NOT EXISTS idx_config_categoria ON config_site(categoria);
CREATE INDEX IF NOT EXISTS idx_config_chave ON config_site(chave);
CREATE INDEX IF NOT EXISTS idx_usuario_status ON admin_usuarios(status);
CREATE INDEX IF NOT EXISTS idx_usuario_nivel ON admin_usuarios(nivel);
