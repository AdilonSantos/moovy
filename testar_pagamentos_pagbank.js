// Script de exemplo para testar pagamentos PagBank automaticamente
const axios = require('axios');

async function testarPagamentos() {
  // 1. Boleto
  const boleto = await axios.post('http://localhost:3000/api/pagbank/boleto-payment', {
    id: 123,
    customer: {
      name: 'João da Silva',
      email: 'joao@email.com',
      tax_id: '12345678909',
      phone_area: '11',
      phone_number: '999999999'
    },
    items: [
      { id: 1, name: 'Produto Teste', quantity: 2, price: 49.90 }
    ],
    total: 99.80
  });
  console.log('Boleto:', boleto.data);

  // 2. Débito
  const debito = await axios.post('http://localhost:3000/api/pagbank/debit-card-payment', {
    id: 124,
    customer: {
      name: 'Maria Souza',
      email: 'maria@email.com',
      tax_id: '98765432100',
      phone_area: '21',
      phone_number: '988888888'
    },
    items: [
      { id: 2, name: 'Outro Produto', quantity: 1, price: 150.00 }
    ],
    total: 150.00,
    card: {
      encrypted: 'CARTAO_CRIPTOGRAFADO',
      security_code: '123',
      holder_name: 'MARIA SOUZA'
    }
  });
  console.log('Débito:', debito.data);

  // 3. Wallet
  const wallet = await axios.post('http://localhost:3000/api/pagbank/wallet-payment', {
    id: 125,
    customer: {
      name: 'Carlos Lima',
      email: 'carlos@email.com',
      tax_id: '11122233344',
      phone_area: '31',
      phone_number: '977777777'
    },
    items: [
      { id: 3, name: 'Produto Wallet', quantity: 1, price: 200.00 }
    ],
    total: 200.00
  });
  console.log('Wallet:', wallet.data);
}

testarPagamentos().catch(console.error);
