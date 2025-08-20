// Script para atualizar o campo valor_compra_total dos pedidos já existentes
const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database/moovy.db');

db.all('SELECT id, produtos FROM pedidos', [], (err, rows) => {
  if (err) throw err;
  let total = rows.length;
  if (total === 0) return db.close();
  rows.forEach((row, idx) => {
    let valor_compra_total = 0;
    try {
      const produtos = JSON.parse(row.produtos);
      if (Array.isArray(produtos)) {
        valor_compra_total = produtos.reduce((sum, prod) => {
          const vCompra = Number(prod.valorCompra || 0);
          const qtd = Number(prod.qtd || 1);
          return sum + vCompra * qtd;
        }, 0);
      }
    } catch {}
    db.run('UPDATE pedidos SET valor_compra_total = ? WHERE id = ?', [valor_compra_total, row.id], function(err2) {

      if (idx === total - 1) {

        db.close();
      }
    });
  });
});
