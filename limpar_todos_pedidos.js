// Script para limpar TODOS os pedidos do banco de dados
const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('database/moovy.db');



db.serialize(() => {
  // Primeiro, verificar quantos pedidos existem
  db.get("SELECT COUNT(*) as total FROM pedidos", (err, row) => {
    if (err) {

      return;
    }
    

    
    if (row.total === 0) {

      db.close();
      return;
    }
    
    // Limpar todos os pedidos
    db.run("DELETE FROM pedidos", function(err) {
      if (err) {

      } else {

      }
      
      // Verificar se realmente foi limpo
      db.get("SELECT COUNT(*) as total FROM pedidos", (err, row) => {
        if (err) {

        } else {

          
          if (row.total === 0) {

          } else {

          }
        }
        

        db.close();
      });
    });
  });
});
