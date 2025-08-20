-- Script para adicionar campos de endereço completo na tabela clientes
ALTER TABLE clientes ADD COLUMN rua TEXT;
ALTER TABLE clientes ADD COLUMN numero TEXT;
ALTER TABLE clientes ADD COLUMN complemento TEXT;
ALTER TABLE clientes ADD COLUMN bairro TEXT;
ALTER TABLE clientes ADD COLUMN cidade TEXT;
ALTER TABLE clientes ADD COLUMN estado TEXT;
ALTER TABLE clientes ADD COLUMN cep TEXT;
