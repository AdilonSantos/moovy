// Teste de checkout PagBank via Node.js
const axios = require('axios');

async function testarCheckout() {
  try {
    const response = await axios.post('http://localhost:3000/api/pagbank/checkout', {
      name: 'Cliente Teste',
      email: 'cliente@teste.com',
      cpf: '12345678909',
      items: [
        { name: 'Produto Teste', quantity: 1, price: 10.00 }
      ]
    });
    console.log('Resposta do checkout:', response.data);
  } catch (error) {
    if (error.response) {
      console.error('Erro na resposta:', error.response.data);
    } else {
      console.error('Erro ao conectar:', error.message);
    }
  }
}

testarCheckout();
