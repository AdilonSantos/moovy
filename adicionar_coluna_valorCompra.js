// Script Node.js para adicionar coluna valorCompra à tabela produtos
const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database/moovy.db');

db.run('ALTER TABLE produtos ADD COLUMN valorCompra REAL', function(err) {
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
