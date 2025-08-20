// Mercado Pago Webhook Handler
// Recebe notificações de pagamento (Pix, cartão, etc) do Mercado Pago

const express = require('express');
const router = express.Router();
const sqlite3 = require('sqlite3').verbose();
const { sendEmailPedido } = require('../sendNotification');

// Mercado Pago envia POST para este endpoint com informações de pagamento
router.post(['/webhook/mercadopago', '/webhook-mercadopago'], async (req, res) => {
  const debugLog = (...args) => {
    try { require('fs').appendFileSync('webhook-estoque.log', args.map(a => (typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' ') + '\n'); } catch {}
  };
  try {
    const body = req.body;
    // Mercado Pago envia notification_type e data.id (payment id)
    if (body.type === 'payment' && body.data && body.data.id) {
  // ...existing code...
      const paymentId = body.data.id;
      // Buscar status do pagamento via API Mercado Pago
      const axios = require('axios');
      const ACCESS_TOKEN = process.env.MERCADOPAGO_ACCESS_TOKEN;
  // ...existing code...
      const { data } = await axios.get(`https://api.mercadopago.com/v1/payments/${paymentId}`,
        { headers: { Authorization: `Bearer ${ACCESS_TOKEN}` } });
  // ...existing code...
      if (data.status === 'approved') {
  // ...existing code...
        // Buscar pedido pelo pagamento_id
        const db = new sqlite3.Database('./database/moovy.db');
        db.get('SELECT * FROM pedidos WHERE pagamento_id = ?', [paymentId], (err, pedido) => {
          debugLog('Webhook: Pedido encontrado:', pedido);
          // ...existing code...
          if (!err && pedido && pedido.status !== 'Aprovado') {
            debugLog('Webhook: Iniciando atualização de estoque para pedido', pedido.id);
            // ...existing code...
            // Atualizar estoque somente agora
            let produtos = [];
            try {
              produtos = JSON.parse(pedido.produtos);
              debugLog('Webhook: Produtos do pedido:', produtos);
            } catch (e) {
              // ...existing code...
            }
            // Buscar dados do cliente e adicionar ao objeto pedido
            const dbCliente = new sqlite3.Database('./database/moovy.db');
            dbCliente.get('SELECT * FROM clientes WHERE id = ?', [pedido.cliente_id], (errCli, cliente) => {
              if (!errCli && cliente) {
                pedido.cliente = cliente;
              } else {
                pedido.cliente = {};
              }
              dbCliente.close();
            // ...existing code...
            // Atualizar estoque diretamente no banco usando os dados do pedido
            (async () => {
              // ...existing code...
              const estoqueDb = new sqlite3.Database('./database/moovy.db');
              for (const item of produtos) {
                debugLog('Webhook: Atualizando item:', item);
                try {
                  // Aceita tanto corSelecionada/tamanhoSelecionado/qtd quanto cor/tamanho/quantidade
                  const corItem = (item.corSelecionada || item.cor || '').toLowerCase().replace(/\s+/g, ' ').trim();
                  const tamItem = (item.tamanhoSelecionado || item.tamanho || '').toLowerCase().replace(/\s+/g, ' ').trim();
                  const qtdItem = Number(item.qtd || item.quantidade || 1);
                  // ...existing code...
                  let prodRow = await new Promise((resolve, reject) => {
                    debugLog('Webhook: Buscando produto id', item.id);
                    estoqueDb.get('SELECT id, cores_tamanhos FROM produtos WHERE id = ?', [item.id], (err, row) => {
                      if (err) return resolve(null);
                      resolve(row);
                    });
                  });
                  if (prodRow && prodRow.cores_tamanhos) {
                    debugLog('Webhook: Produto encontrado no estoque:', prodRow);
                    let arr = [];
                    try { arr = JSON.parse(prodRow.cores_tamanhos); } catch { arr = []; }
                    // ...existing code...
                    let encontrou = false;
                    arr = arr.map(variacao => {
                      const corVar = (variacao.cor || '').toLowerCase().replace(/\s+/g, ' ').trim();
                      const tamVar = (variacao.tamanho || '').toLowerCase().replace(/\s+/g, ' ').trim();
                      if (corVar === corItem && tamVar === tamItem) {
                        encontrou = true;
                        let qtd = Number(variacao.qtd || 0) - qtdItem;
                        // ...existing code...
                        return { ...variacao, qtd: qtd > 0 ? qtd : 0 };
                      }
                      return { ...variacao };
                    });
                    if (!encontrou) {
                      // ...existing code...
                    }
                    // Removido filtro para manter variações mesmo com estoque 0
                    // ...existing code...
                    await new Promise((resolve, reject) => {
                        debugLog('Webhook: Atualizando estoque para produto', item.id, 'com', arr);
                      estoqueDb.run('UPDATE produtos SET cores_tamanhos = ? WHERE id = ?', [JSON.stringify(arr), item.id], (err2) => {
                        // ...existing code...
                        resolve();
                      });
                    });
                  } else {
                    // ...existing code...
                  }
                } catch (e) {
                  // ...existing code...
                }
              }
              estoqueDb.close();
              debugLog('Webhook: Estoque atualizado e banco fechado para pedido', pedido.id);
            })().then(() => {
              db.run('UPDATE pedidos SET status = ? WHERE id = ?', ['Aprovado', pedido.id], (err2) => {
              debugLog('Webhook: Status do pedido atualizado para Aprovado:', pedido.id, 'Erro:', err2);
                if (!err2 && this.changes > 0) {
                  // Só envia e-mail se o status foi realmente alterado (this.changes > 0)
                  try {
                    if (pedido.email) {
                      sendEmailPedido(pedido, pedido.email);
                    }
                    sendEmailPedido(pedido, 'adilonalmeidasantos@gmail.com');
                  } catch (e) {}
                }
                db.close();
              });
            });
            });
          } else {
            db.close();
          }
        });
      }
    }
    res.status(200).send('OK');
  } catch (e) {
    res.status(200).send('OK'); // Mercado Pago exige 200 mesmo em erro
  }
});

module.exports = router;
