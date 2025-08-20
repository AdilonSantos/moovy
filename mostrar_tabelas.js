// Script para mostrar conteúdo das tabelas do banco de dados
const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('database/moovy.db');




db.serialize(() => {
  // Listar todas as tabelas
  db.all("SELECT name FROM sqlite_master WHERE type='table'", (err, tables) => {
    if (err) {

      return;
    }
    



    
    // Processar cada tabela
    let processedTables = 0;
    const totalTables = tables.length;
    
    function processNextTable() {
      if (processedTables >= totalTables) {

        db.close();
        return;
      }
      
      const tableName = tables[processedTables].name;
      

      
      // Contar registros
      db.get(`SELECT COUNT(*) as count FROM ${tableName}`, (err, countResult) => {
        if (err) {

          processedTables++;
          processNextTable();
          return;
        }
        

        
        if (countResult.count > 0) {
          // Mostrar estrutura da tabela
          db.all(`PRAGMA table_info(${tableName})`, (err, columns) => {
            if (err) {

              processedTables++;
              processNextTable();
              return;
            }
            

            columns.forEach(col => {

            });
            
            // Mostrar alguns registros (máximo 3)
            const limit = Math.min(3, countResult.count);
            db.all(`SELECT * FROM ${tableName} LIMIT ${limit}`, (err, rows) => {
              if (err) {

                processedTables++;
                processNextTable();
                return;
              }
              
              // ...existing code...
              rows.forEach((row, index) => {
                // ...existing code...
                Object.keys(row).forEach(key => {
                  let value = row[key];
                  if (typeof value === 'string' && value.length > 80) {
                    value = value.substring(0, 80) + '...';
                  }
                  // ...existing code...
                });
              });
              
              processedTables++;
              if (processedTables < totalTables) {
                // ...existing code...
              }
              processNextTable();
            });
          });
        } else {
          // ...existing code...
          processedTables++;
          if (processedTables < totalTables) {
            // ...existing code...
          }
          processNextTable();
        }
      });
    }
    
    processNextTable();
  });
});
