// Script para adicionar ou corrigir variações de cor/tamanho de um produto no banco SQLite
// Altere os valores conforme necessário antes de rodar

const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database/moovy.db');

const produtoId = 34; // ID do produto a corrigir
const novasVariacoes = [
  { cor: 'Azul', tamanho: 'P', qtd: 10 },
  { cor: 'Azul', tamanho: 'M', qtd: 5 },
  { cor: 'Preto', tamanho: 'P', qtd: 7 }
];

db.run(
  'UPDATE produtos SET cores_tamanhos = ? WHERE id = ?',
  [JSON.stringify(novasVariacoes), produtoId],
  function (err) {
    if (err) {
      console.error('Erro ao atualizar variações:', err);
    } else {
  // ...existing code...
    }
    db.close();
  }
);
