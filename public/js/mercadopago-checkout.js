// Preenche automaticamente o formulário de cartão Mercado Pago com dados de teste
document.addEventListener('DOMContentLoaded', () => {
  const btnTeste = document.getElementById('preencher-cartao-teste');
  if (btnTeste) {
    btnTeste.addEventListener('click', () => {
      // O SDK Mercado Pago monta campos dinâmicos, então precisamos usar querySelectorAll
      // Cartão de teste: Master 5031 7557 3453 0604, Venc: 11/25, CVV: 123, Nome: APRO, CPF: 19119119100, Email: teste@mp.com
      setTimeout(() => {
        const cardNumber = document.querySelector('input[data-checkout="cardNumber"], input[name="cardNumber"], input#cardNumber');
        const expMonth = document.querySelector('input[data-checkout="cardExpirationMonth"], input[name="cardExpirationMonth"], input#validade-mes');
        const expYear = document.querySelector('input[data-checkout="cardExpirationYear"], input[name="cardExpirationYear"], input#validade-ano');
        const cvv = document.querySelector('input[data-checkout="securityCode"], input[name="securityCode"], input#cvv');
        const name = document.querySelector('input[data-checkout="cardholderName"], input[name="cardholderName"], input#nome');
        const email = document.querySelector('input[data-checkout="cardholderEmail"], input[name="cardholderEmail"], input#email');
        const cpf = document.querySelector('input[data-checkout="identificationNumber"], input[name="identificationNumber"], input#cpf');
        if(cardNumber) cardNumber.value = '5031 7557 3453 0604';
        if(expMonth) expMonth.value = '11';
        if(expYear) expYear.value = '25';
        if(cvv) cvv.value = '123';
        if(name) name.value = 'APRO';
        if(email) email.value = 'teste@mp.com';
        if(cpf) cpf.value = '19119119100';
      }, 500);
    });
  }
});
// public/js/mercadopago-checkout.js
// Integração Mercado Pago Checkout Transparente (frontend)

// Adicione o script MercadoPago.js no HTML:
// <script src="https://sdk.mercadopago.com/js/v2"></script>

let mp;

export function inicializarMercadoPago(publicKey) {
  // Aguarda até 2 segundos pelo MercadoPago SDK
  let tentativas = 0;
  function tryInit() {
    if (window.MercadoPago) {
      mp = new window.MercadoPago(publicKey, {
        locale: 'pt-BR',
      });
    } else if (tentativas < 20) {
      tentativas++;
      setTimeout(tryInit, 100);
    } else {
      console.error('MercadoPago SDK não carregou.');
    }
  }
  tryInit();
}

export async function criarTokenCartao(formId) {
  // formId: id do formulário de cartão
  // Gera o token do cartão via proxy backend
  return new Promise((resolve, reject) => {
    const cardForm = mp.cardForm({
      amount: document.getElementById('carrinhoTotal').textContent.replace('R$ ', '').replace(',', '.'),
      form: {
        id: formId,
        cardholderName: { id: 'nome', placeholder: 'Nome impresso no cartão' },
        cardholderEmail: { id: 'email', placeholder: 'E-mail' },
        cardNumber: { id: 'numero', placeholder: 'Número do cartão' },
        cardExpirationMonth: { id: 'validade-mes', placeholder: 'MM' },
        cardExpirationYear: { id: 'validade-ano', placeholder: 'AA' },
        securityCode: { id: 'cvv', placeholder: 'CVV' },
        installments: { id: 'installments', placeholder: 'Parcelas' },
        identificationNumber: { id: 'cpf', placeholder: 'CPF' },
        issuer: { id: 'issuer', placeholder: 'Banco emissor', value: '1' },
      },
      callbacks: {
        onFormMounted: error => {
          if (error) reject(error);
        },
        onSubmit: async event => {
          event.preventDefault();
          const formData = cardForm.getCardFormData();
          // Monta o objeto para o proxy
          const cardData = {
            card_number: formData.cardNumber.replace(/\D/g, ''),
            expiration_month: Number(formData.cardExpirationMonth),
            expiration_year: Number(formData.cardExpirationYear.length === 2 ? '20' + formData.cardExpirationYear : formData.cardExpirationYear),
            security_code: formData.securityCode,
            cardholder: {
              name: formData.cardholderName,
              identification: {
                type: 'CPF',
                number: formData.identificationNumber.replace(/\D/g, '')
              }
            }
          };
          try {
            const resp = await fetch('/api/mercadopago/card_tokens', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(cardData)
            });
            const tokenResp = await resp.json();
            if (!tokenResp.id) return reject(tokenResp);
            resolve({ token: tokenResp.id, installments: formData.installments, issuer_id: formData.issuer });
          } catch (err) {
            reject(err);
          }
        },
        onFetching: resource => {},
      },
    });
  });
}

// Para Pix, apenas envie os dados do cliente para o backend
export async function pagarPix({ valor, descricao, dadosCliente }) {
  // Agora usa o endpoint correto para Pix Mercado Pago
  const resp = await fetch('/api/mercadopago/payments', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      valor,
      descricao,
      dadosCliente,
      payment_method_id: 'pix'
    })
  });
  return resp.json();
}

// Para Cartão, envie token e installments
export async function pagarCartao({ valor, descricao, dadosCliente, token, installments }) {
  // Aceita também issuer_id e paymentMethodId
  let issuer_id = arguments[0]?.issuer_id || '1';
  let payment_method_id = arguments[0]?.paymentMethodId || '';
  // Monta o objeto para o proxy
  const paymentData = {
    transaction_amount: valor,
    description: descricao,
    payment_method_id: payment_method_id,
    installments: Number(installments || 1),
    token,
    payer: {
      email: dadosCliente.email,
      identification: {
        type: 'CPF',
        number: dadosCliente.cpf
      },
      first_name: dadosCliente.nome
    }
  };
  const resp = await fetch('/api/mercadopago/payments', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(paymentData)
  });
  return resp.json();
}
