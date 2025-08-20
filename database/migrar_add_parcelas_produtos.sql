-- Migração para adicionar campo parcelas na tabela produtos
-- Data: 2025-08-04
-- Descrição: Adiciona campo para informar o número máximo de parcelas que o produto pode ser dividido

ALTER TABLE produtos ADD COLUMN parcelas INTEGER DEFAULT 1;

-- Comentários:
-- - Campo parcelas permite valores de 1 a 12 (sugestão)
-- - Valor padrão é 1 (à vista)
-- - Campo será usado para exibir informações de parcelamento nos cards do site
-- - Formato de exibição: "R$ 150,00 ou 3x de R$ 50,00"
