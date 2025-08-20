// limpar_pedidos.js
// Script para limpar todos os pedidos do banco SQLite

const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database/moovy.db');

db.serialize(() => {
  db.run('DELETE FROM pedidos', (err) => {
    if (err) {
      console.error('Erro ao limpar pedidos:', err.message);
    } else {
      console.log('Todos os pedidos foram removidos com sucesso.');
    }
    db.close();
  });
});
