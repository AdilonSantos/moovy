-- Migração: adiciona coluna cpf na tabela clientes
ALTER TABLE clientes ADD COLUMN cpf TEXT;
