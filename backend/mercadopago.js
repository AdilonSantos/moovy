// backend/mercadopago.js
// Integração Mercado Pago Checkout Transparente

const axios = require('axios');

const ACCESS_TOKEN = process.env.MERCADOPAGO_ACCESS_TOKEN || 'SUA_ACCESS_TOKEN_AQUI';
const PUBLIC_KEY = process.env.MERCADOPAGO_PUBLIC_KEY || '';


const { randomUUID } = require('crypto');

const mercadopagoApi = axios.create({
  baseURL: 'https://api.mercadopago.com',
  headers: {
    Authorization: `Bearer ${ACCESS_TOKEN}`,
    'Content-Type': 'application/json',
  },
});

async function criarPagamento({ valor, descricao, metodo, dadosCliente, dadosPagamento }) {
  const isCartao = dadosPagamento && dadosPagamento.token;
  const payment_method_id = isCartao ? (dadosPagamento.paymentMethodId || 'credit_card') : metodo;
  const body = {
    transaction_amount: valor,
    description: descricao,
    payment_method_id,
    payer: {
      email: dadosCliente.email,
      identification: {
        type: 'CPF',
        number: dadosCliente.cpf,
      },
      first_name: dadosCliente.nome,
    },
  };
  if (isCartao) {
    body.token = dadosPagamento.token; // Token do cartão gerado pelo MercadoPago.js
    body.installments = Number(dadosPagamento.installments) || 1;
    // Adiciona issuer_id obrigatório para cartão
    body.issuer_id = dadosPagamento.issuer_id || '1';
  }

  try {
    // Sempre envie o header X-Idempotency-Key para qualquer método
    const config = {
      headers: {
        'X-Idempotency-Key': randomUUID(),
      },
    };
    const { data } = await mercadopagoApi.post('/v1/payments', body, config);
    return { success: true, data };
  } catch (err) {
    console.error('Erro Mercado Pago:', err.response?.data || err.message, '\nBody enviado:', body);
    return { success: false, error: err.response?.data || err.message };
  }
}

module.exports = { criarPagamento, PUBLIC_KEY };
