-- Migração para adicionar campos do PagBank na tabela pedidos
ALTER TABLE pedidos ADD COLUMN pagbank_order_id TEXT;
ALTER TABLE pedidos ADD COLUMN pagbank_charge_id TEXT;
ALTER TABLE pedidos ADD COLUMN pagbank_status TEXT;
ALTER TABLE pedidos ADD COLUMN pagbank_payment_method TEXT;
ALTER TABLE pedidos ADD COLUMN pagbank_installments INTEGER DEFAULT 1;
ALTER TABLE pedidos ADD COLUMN pagbank_qr_code TEXT;
ALTER TABLE pedidos ADD COLUMN pagbank_pix_expiration TEXT;
ALTER TABLE pedidos ADD COLUMN pagbank_response TEXT;
ALTER TABLE pedidos ADD COLUMN payment_processed_at TEXT;
