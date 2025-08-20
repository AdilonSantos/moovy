// ...existing code...
const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('database/moovy.db');

db.serialize(() => {
  db.run("DELETE FROM pedidos WHERE status = 'finalizado'", function(err) {
    if (err) {
      console.error('Erro ao limpar pedidos:', err.message);
    } else {
  // ...existing code...
    }
  });
});

db.close();
