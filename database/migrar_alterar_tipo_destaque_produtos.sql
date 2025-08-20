-- Altera o tipo da coluna destaque para TEXT na tabela produtos
PRAGMA foreign_keys=off;
BEGIN TRANSACTION;
ALTER TABLE produtos RENAME TO produtos_old;
CREATE TABLE produtos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT,
    categoria TEXT,
    descricao TEXT,
    valor REAL,
    valorCompra REAL,
    genero TEXT,
    cores_tamanhos TEXT,
    imagem TEXT,
    destaque TEXT
);
INSERT INTO produtos (id, nome, categoria, descricao, valor, valorCompra, genero, cores_tamanhos, imagem, destaque)
SELECT id, nome, categoria, descricao, valor, valorCompra, genero, cores_tamanhos, imagem, destaque FROM produtos_old;
DROP TABLE produtos_old;
COMMIT;
PRAGMA foreign_keys=on;
