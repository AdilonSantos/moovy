// ...existing code...
// Uso: node corrigir_estoque.js

const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const db = new sqlite3.Database(path.join(__dirname, '../database/moovy.db'));

function parseCoresTamanhos(str) {
  if (!str) return [];
  try {
    // Já é JSON válido
    return JSON.parse(str);
  } catch (e) {
    // Tenta converter formato antigo: "Azul P 2 / Branco P 2"
    const arr = str.split(' / ').map(item => {
      const partes = item.trim().split(' ');
      if (partes.length >= 3) {
        return {
          cor: partes[0],
          tamanho: partes[1],
          quantidade: Number(partes[2]) || 0
        };
      }
      return null;
    }).filter(Boolean);
    return arr;
  }
}

db.all('SELECT id, cores_tamanhos FROM produtos', [], (err, rows) => {
  if (err) {
  // ...existing code...
    process.exit(1);
  }
  let corrigidos = 0;
  let promises = rows.map(row => {
    let novo = parseCoresTamanhos(row.cores_tamanhos);
    if (Array.isArray(novo) && novo.length > 0) {
      const json = JSON.stringify(novo);
      if (row.cores_tamanhos !== json) {
        corrigidos++;
        return new Promise(resolve => {
          db.run('UPDATE produtos SET cores_tamanhos = ? WHERE id = ?', [json, row.id], err2 => {
            if (err2) {

            } else {
              // ...existing code...
            }
            resolve();
          });
        });
      }
    }
    return Promise.resolve();
  });
  Promise.all(promises).then(() => {
  // ...existing code...
    db.close();
  });
});
