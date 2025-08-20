// ...existing code...
// backend/proxy-mercadopago.js
// Endpoint proxy para Mercado Pago (evita CORS no frontend)

const express = require('express');
const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));
require('dotenv').config();

const router = express.Router();

// Alias para aceitar /payment além de /payments
router.post('/payment', async (req, res, next) => {
  req.url = '/payments';
  next();
});
const ACCESS_TOKEN = process.env.MERCADOPAGO_ACCESS_TOKEN;
// Endpoint para consultar status do pagamento Pix por ID
router.get('/payment-status/:id', async (req, res) => {
  const paymentId = req.params.id;
  try {
    const response = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${ACCESS_TOKEN}`,
        'Content-Type': 'application/json'
      }
    });
    const data = await response.json();
    // Retorna apenas o status principal
    res.json({ status: data.status, raw: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Proxy para gerar token do cartão
router.post('/card_tokens', async (req, res) => {
  try {
    const response = await fetch('https://api.mercadopago.com/v1/card_tokens', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${ACCESS_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(req.body)
    });
    const data = await response.json();
    res.status(response.status).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Endpoint para consultar opções de parcelamento (installments)
router.get('/installments', async (req, res) => {
  try {
    const amount = req.query.amount;
    const bin = req.query.bin; // opcional, pode ser enviado pelo frontend
    if (!amount) {
      return res.status(400).json({ error: 'amount é obrigatório' });
    }
    let url = `https://api.mercadopago.com/v1/payment_methods/installments?amount=${amount}`;
    if (bin) url += `&bin=${bin}`;
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${ACCESS_TOKEN}`,
        'Content-Type': 'application/json'
      }
    });
    const data = await response.json();
    res.status(response.status).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// Proxy para pagamento
router.post('/payments', async (req, res) => {
  try {
    // Log do corpo recebido
    console.log('Recebido em /payments:', JSON.stringify(req.body, null, 2));
    let payload = req.body;
    if (payload && payload.transaction_amount) {
      payload.transaction_amount = Number(payload.transaction_amount);
    }
    // Só adaptar para Pix se payment_method_id === 'pix'
    if (payload && payload.payment_method_id === 'pix') {
      const nomeSplit = (payload.dadosCliente?.nome || '').split(' ');
      const firstName = nomeSplit[0] || '';
      let lastName = nomeSplit.slice(1).join(' ');
      if (!lastName) lastName = firstName;
      const email = payload.dadosCliente?.email || 'pix@moovy.com';
      payload = {
        transaction_amount: Number(payload.valor),
        description: payload.descricao,
        payment_method_id: 'pix',
        payer: {
          email: email,
          first_name: firstName,
          last_name: lastName,
          identification: {
            type: 'CPF',
            number: payload.dadosCliente?.cpf
          }
        }
      };
      console.log('Payload adaptado para Pix:', JSON.stringify(payload, null, 2));
    }
    // Gerar um idempotency key único por requisição
    const idempotencyKey = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    console.log('Enviando para Mercado Pago:', JSON.stringify(payload, null, 2));
    const response = await fetch('https://api.mercadopago.com/v1/payments', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
        'X-Idempotency-Key': idempotencyKey
      },
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    console.log('Resposta Mercado Pago:', JSON.stringify(data, null, 2));
    res.status(response.status).json(data);
  } catch (err) {
    console.error('MercadoPago /payments - erro:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
