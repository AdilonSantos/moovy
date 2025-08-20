// testar-mercadopago.js
// Página de teste para requisição Mercado Pago (Node.js)

const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

// Seu Access Token de sandbox
const ACCESS_TOKEN = 'TEST-SEU_ACCESS_TOKEN'; // Substitua pelo seu token de teste

// Gerar o token do cartão
async function gerarCardToken() {
  const cardData = {
    card_number: "5031755734530604",
    expiration_month: 11,
    expiration_year: 2025,
    security_code: "123",
    cardholder: {
      name: "APRO",
      identification: {
        type: "CPF",
        number: "12345678909"
      }
    }
  };

  const response = await fetch("https://api.mercadopago.com/v1/card_tokens", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${ACCESS_TOKEN}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(cardData)
  });

  const data = await response.json();
  return data.id; // token do cartão
}

// Enviar pagamento
async function enviarPagamento(cardToken) {
  const pagamentoData = {
    transaction_amount: 180,
    description: "Compra Moovy",
    payment_method_id: "visa",
    installments: 1,
    token: cardToken,
    payer: {
      email: "test_user_123456@testuser.com",
      identification: {
        type: "CPF",
        number: "12345678909"
      },
      first_name: "joao"
    }
  };
  const response = await fetch("https://api.mercadopago.com/v1/payments", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${ACCESS_TOKEN}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(pagamentoData)
  });

  const data = await response.json();
  console.log("Resposta do pagamento:", data);
}

// Executar fluxo ao clicar no botão (Node.js CLI)
(async () => {
  try {
    const token = await gerarCardToken();
    console.log("Token gerado:", token);
    await enviarPagamento(token);
  } catch (error) {
    console.error("Erro:", error);
  }
})();
