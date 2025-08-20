-- Script para atualizar a tabela pedidos com os campos necessários para integração Mercado Pago
ALTER TABLE pedidos ADD COLUMN valor_compra_total REAL;
ALTER TABLE pedidos ADD COLUMN tipo_pagamento TEXT;
ALTER TABLE pedidos ADD COLUMN endereco_entrega TEXT;
ALTER TABLE pedidos ADD COLUMN pagamento_id TEXT;
