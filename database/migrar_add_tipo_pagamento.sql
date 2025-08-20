-- Adiciona a coluna tipo_pagamento na tabela pedidos, se não existir
ALTER TABLE pedidos ADD COLUMN tipo_pagamento TEXT;
