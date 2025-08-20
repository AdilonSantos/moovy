// Script para apagar todos os produtos do estoque
// Uso: node backend/apagar_todos_produtos.js

const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database/moovy.db');

db.run('DELETE FROM produtos', [], function(err) {
  if (err) {
    console.error('Erro ao apagar produtos:', err);
  } else {
    console.log('Todos os produtos foram apagados do estoque.');
  }
  db.close();
});
