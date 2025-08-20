
// Script para atualizar o campo 'parcelas' dos produtos usando a API do Mercado Pago
const axios = require('axios');
const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database/moovy.db');

async function getAccessToken() {
  return new Promise((resolve, reject) => {
    db.get("SELECT valor FROM config_site WHERE categoria = 'mercadopago' AND chave = 'accessToken'", [], (err, row) => {
      if (err) return reject('Erro ao buscar accessToken no banco: ' + err.message);
      resolve(row?.valor || '');
    });
  });
}

async function getMaxParcelas(valor, accessToken) {
  try {
    // BIN de cartão Visa válido para simulação
    const bin = '411111';
    const url = 'https://api.mercadopago.com/v1/payment_methods/installments';
    const { data } = await axios.get(url, {
      params: {
        amount: valor,
        payment_type_id: 'credit_card',
        bin
      },
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    if (Array.isArray(data) && data[0]?.payer_costs?.length) {
      // Preferir o maior número de parcelas SEM juros
      const semJuros = data[0].payer_costs.filter(p => p.installment_rate === 0);
      if (semJuros.length > 0) return semJuros.at(-1).installments;
      // Se não houver sem juros, retorna o máximo disponível
      return data[0].payer_costs.at(-1).installments;
    }
    return 1;
  } catch (err) {
    const msg = err.response?.data || err.message;
    console.error('Erro ao consultar parcelas Mercado Pago:', msg);
    return 1;
  }
}

async function atualizarParcelas() {
  let accessToken;
  try {
    accessToken = await getAccessToken();
    if (!accessToken) throw new Error('Access Token do Mercado Pago não encontrado no banco de dados.');
  } catch (e) {
    console.error(e.message || e);
    db.close();
    return;
  }

  db.all('SELECT id, valor FROM produtos', async (err, produtos) => {
    if (err) {
      console.error('Erro ao buscar produtos:', err.message);
      db.close();
      return;
    }
    for (const produto of produtos) {
      const maxParcelas = await getMaxParcelas(produto.valor, accessToken);
      await new Promise(resolve => {
        db.run('UPDATE produtos SET parcelas = ? WHERE id = ?', [maxParcelas, produto.id], (err2) => {
          if (err2) {
            console.error(`Erro ao atualizar produto ${produto.id}:`, err2.message);
          } else {
            // ...existing code...
          }
          resolve();
        });
      });
      await new Promise(r => setTimeout(r, 250)); // Evita rate limit
    }
  // ...existing code...
    db.close();
  });
}

atualizarParcelas();
