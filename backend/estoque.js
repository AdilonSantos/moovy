// Endpoint para atualizar estoque por cor/tamanho usando SQLite
const express = require('express');
const router = express.Router();
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const db = new sqlite3.Database(path.join(__dirname, '../database/moovy.db'));

// Atualiza o estoque ao receber um pedido
router.post('/api/atualizar-estoque', (req, res) => {
  const body = req.body || {};
  const itens = body.itens;
  // Atualização de estoque processada
  if (!Array.isArray(itens)) return res.status(400).json({ erro: 'Itens inválidos' });
  let erros = [];
  let atualizados = 0;
  let promises = itens.map(item => {
    return new Promise((resolve) => {
      db.get('SELECT id, nome, cores_tamanhos FROM produtos WHERE id = ?', [item.id], (err, row) => {
        if (err || !row) {
          // ...existing code...
          erros.push({ id: item.id, erro: 'Produto não encontrado' });
          return resolve();
        }
        let arr = [];
        try {
          arr = JSON.parse(row.cores_tamanhos || '[]');
        } catch {
          arr = [];
        }
        const corItem = String(item.cor || '').trim().toLowerCase();
        const tamItem = String(item.tamanho || '').trim().toLowerCase();
        let alterado = false;
        let erroEstoque = false;
        arr = arr.map(variacao => {
          const cor = String(variacao.cor || '').trim().toLowerCase();
          const tam = String(variacao.tamanho || '').trim().toLowerCase();
          let qtd = Number(variacao.qtd || 0);
          if (cor === corItem && tam === tamItem) {
            const qtdVenda = Number(item.quantidade) || 1;
            if (qtd < qtdVenda) {
              // ...existing code...
              erros.push({ id: item.id, nome: row.nome, erro: 'Estoque insuficiente', cor: variacao.cor, tamanho: variacao.tamanho, estoque: qtd, solicitado: qtdVenda });
              erroEstoque = true;
              return { ...variacao };
            } else {
              qtd = qtd - qtdVenda;
              alterado = true;
              // ...existing code...
              return { ...variacao, qtd };
            }
          }
          return { ...variacao };
        });
        if (erroEstoque) return resolve();
        if (alterado) {
          // Remove variações com quantidade zero
          const novoArr = arr.filter(v => Number(v.qtd) > 0);
          db.run('UPDATE produtos SET cores_tamanhos = ? WHERE id = ?', [JSON.stringify(novoArr), item.id], (err2) => {
            if (err2) {
              // ...existing code...
              erros.push({ id: item.id, erro: 'Erro ao atualizar estoque' });
            } else {
              atualizados++;
            }
            resolve();
          });
        } else {
          // ...existing code...
          erros.push({ id: item.id, erro: 'Cor/tamanho não encontrado' });
          resolve();
        }
      });
    });
  });
  Promise.all(promises).then(() => {
  // ...existing code...
    if (erros.length > 0) {
      res.status(400).json({ ok: false, atualizados, erros });
    } else {
      res.json({ ok: true, atualizados, erros });
    }
  });
});

module.exports = router;
