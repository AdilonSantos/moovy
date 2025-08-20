// Script para adicionar a coluna valorCompra na tabela produtos, caso não exista
const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database/moovy.db');

db.serialize(() => {
  db.get("PRAGMA table_info(produtos)", (err, row) => {
    if (err) {
  // ...existing code...
      db.close();
      return;
    }
    db.all("PRAGMA table_info(produtos)", (err, columns) => {
      if (err) {
  // ...existing code...
        db.close();
        return;
      }
      const hasValorCompra = columns.some(col => col.name === 'valorCompra');
      if (!hasValorCompra) {
        db.run('ALTER TABLE produtos ADD COLUMN valorCompra REAL', (err) => {
          if (err) {
            // ...existing code...
          } else {
            // ...existing code...
          }
          db.close();
        });
      } else {
  // ...existing code...
        db.close();
      }
    });
  });
});
