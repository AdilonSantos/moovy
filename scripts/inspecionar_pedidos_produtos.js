// Script para inspecionar os últimos pedidos e produtos no banco SQLite
// Salve como: scripts/inspecionar_pedidos_produtos.js

const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database/moovy.db');

// ...existing code...
db.all('SELECT id, produtos, pagamento_id, status FROM pedidos ORDER BY id DESC LIMIT 5', [], (err, rows) => {
  if (err) return console.error('Erro ao buscar pedidos:', err);
  rows.forEach(p => {
  // ...existing code...
  // ...existing code...
  // ...existing code...
    try {
      const produtos = JSON.parse(p.produtos);
  // ...existing code...
    } catch (e) {
  // ...existing code...
    }
  });

  // ...existing code...
  const allIds = rows.flatMap(p => {
    try {
      return JSON.parse(p.produtos).map(prod => prod.id);
    } catch { return []; }
  });
  const idsUnicos = [...new Set(allIds)].filter(Boolean);
  if (idsUnicos.length === 0) return db.close();
  db.all(`SELECT id, nome, cores_tamanhos FROM produtos WHERE id IN (${idsUnicos.map(()=>'?').join(',')})`, idsUnicos, (err2, prods) => {
    if (err2) return console.error('Erro ao buscar produtos:', err2);
    prods.forEach(prod => {
  // ...existing code...
      try {
        const variacoes = JSON.parse(prod.cores_tamanhos);
  // ...existing code...
      } catch (e) {
  // ...existing code...
      }
    });
    db.close();
  });
});
