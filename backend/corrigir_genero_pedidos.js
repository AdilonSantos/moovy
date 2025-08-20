// corrigir_genero_pedidos.js
// ...existing code...
// Preenche com o gênero do produto cadastrado, se possível

const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database/moovy.db');

function buscarGeneroProduto(idProduto) {
  return new Promise((resolve) => {
    db.get('SELECT genero FROM produtos WHERE id = ?', [idProduto], (err, row) => {
      if (err || !row) return resolve(null);
      resolve(row.genero || null);
    });
  });
}

async function corrigirPedidos() {
  db.all('SELECT id, produtos FROM pedidos', async (err, pedidos) => {
    if (err) {
  // ...existing code...
      return;
    }
    for (const pedido of pedidos) {
      let alterado = false;
      let prods;
      try {
        prods = JSON.parse(pedido.produtos);
      } catch {
        continue;
      }
      if (!Array.isArray(prods)) continue;
      for (const prod of prods) {
        if (!prod.genero || prod.genero === '' || prod.genero === null) {
          // Tenta buscar pelo id do produto
          if (prod.id) {
            const genero = await buscarGeneroProduto(prod.id);
            if (genero) {
              prod.genero = genero;
              alterado = true;
            }
          }
        }
      }
      if (alterado) {
        const novosProdutos = JSON.stringify(prods);
        db.run('UPDATE pedidos SET produtos = ? WHERE id = ?', [novosProdutos, pedido.id], (err2) => {
            if (err2) { 
              // ...existing code...
          } else {
            // ...existing code...
          }
        });
      }
    }
  });
}

corrigirPedidos();
