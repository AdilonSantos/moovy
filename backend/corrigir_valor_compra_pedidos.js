// Script para atualizar pedidos antigos preenchendo o campo valorCompra nos produtos
// Execute: node backend/corrigir_valor_compra_pedidos.js

const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database/moovy.db');

function atualizarPedidos() {
  db.all("SELECT id, produtos FROM pedidos", [], (err, rows) => {
    if (err) throw err;
    let totalAlterados = 0;
    let pendentes = rows.length;
    if (pendentes === 0) {

      db.close();
      return;
    }
    rows.forEach(row => {
      let produtos;
      try {
        produtos = JSON.parse(row.produtos);
      } catch { produtos = []; }
      let mudou = false;
      const proms = produtos.map((prod, idx) => {
        if ((prod.valorCompra === undefined || prod.valorCompra === null || prod.valorCompra === '' || prod.valorCompra === 0) && prod.id) {
          return new Promise(resolve => {
            db.get('SELECT valorCompra FROM produtos WHERE id = ?', [prod.id], (err2, row2) => {
              if (row2 && row2.valorCompra !== undefined && row2.valorCompra !== null) {
                produtos[idx].valorCompra = Number(row2.valorCompra);
                mudou = true;
              }
              resolve();
            });
          });
        } else {
          return Promise.resolve();
        }
      });
      Promise.all(proms).then(() => {
        if (mudou) {
          db.run('UPDATE pedidos SET produtos = ? WHERE id = ?', [JSON.stringify(produtos), row.id], err3 => {
            if (!err3) totalAlterados++;
            pendentes--;
            if (pendentes === 0) {

              db.close();
            }
          });
        } else {
          pendentes--;
          if (pendentes === 0) {

            db.close();
          }
        }
      });
    });
  });
}

atualizarPedidos();
