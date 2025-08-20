// Script Node.js para atualizar o campo parcelas de todos os produtos
const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database/moovy.db');

db.serialize(() => {
  db.run('UPDATE produtos SET parcelas = 6', function(err) {
    if (err) {
      console.error('Erro ao atualizar parcelas:', err.message);
    } else {
      console.log(`Parcelas atualizadas para todos os produtos. Linhas afetadas: ${this.changes}`);
    }
    db.close();
  });
});
