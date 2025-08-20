-- Adiciona a coluna data_finalizado na tabela pedidos, se não existir
ALTER TABLE pedidos ADD COLUMN data_finalizado TEXT;
