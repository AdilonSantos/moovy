// Script Node.js para adicionar coluna valor_compra_total à tabela pedidos
const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database/moovy.db');

db.run('ALTER TABLE pedidos ADD COLUMN valor_compra_total REAL', function(err) {
  if (err) {
    if (err.message.includes('duplicate column name')) {
  // ...existing code...
    } else {
  // ...existing code...
    }
  } else {
  // ...existing code...
  }
  db.close();
});
