// Script Node.js para adicionar a coluna cpf na tabela clientes
const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database/moovy.db');

db.serialize(() => {
  db.run('ALTER TABLE clientes ADD COLUMN cpf TEXT', (err) => {
    if (err && !/duplicate column/i.test(err.message)) {

    } else if (err) {

    } else {

    }
    db.close();
  });
});
