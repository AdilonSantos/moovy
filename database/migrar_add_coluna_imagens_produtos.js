// Script para adicionar a coluna 'imagens' na tabela produtos, se não existir
const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database/moovy.db');

db.serialize(() => {
  db.get("PRAGMA table_info(produtos)", (err, row) => {
    if (err) throw err;
  });
  db.all("PRAGMA table_info(produtos)", (err, columns) => {
    if (err) throw err;
    const hasImagens = columns.some(col => col.name === 'imagens');
    if (!hasImagens) {
      db.run("ALTER TABLE produtos ADD COLUMN imagens TEXT", (err2) => {
        if (err2) throw err2;
        console.log("Coluna 'imagens' adicionada com sucesso!");
          db.close();
        });
      } else {
        console.log("A coluna 'imagens' já existe.");
        db.close();
      }
    });
  });
