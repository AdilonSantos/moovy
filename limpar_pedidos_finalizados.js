// Script para remover todos os pedidos finalizados
db = require('sqlite3').verbose();
const dbConn = new db.Database('./database/moovy.db');
dbConn.run("DELETE FROM pedidos WHERE status = 'finalizado'", function(err) {
  if (err) {

  } else {

  }
  dbConn.close();
});
