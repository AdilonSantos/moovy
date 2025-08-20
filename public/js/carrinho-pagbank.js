
import * as api from './api.js';
import { inicializarMercadoPago, criarTokenCartao, pagarPix, pagarCartao } from './mercadopago-checkout.js';
// Carrinho integrado com Mercado Pago - Moovy


// Verificar estoque disponível
async function verificarEstoque(itens) {
  const agrupados = {};
  
  // Agrupar produtos por id/cor/tamanho
  for (const item of itens) {
    const key = `${item.id}_${item.corSelecionada}_${item.tamanhoSelecionado}`;
    agrupados[key] = (agrupados[key] || 0) + item.qtd;
  }

  // Verificar cada agrupamento
  for (const key in agrupados) {
    const [id, cor, tamanho] = key.split('_');
    try {
      const response = await fetch(`/api/produtos/${id}`);
      const produto = await response.json();
      let estoque = 0;
      if (produto.cores_tamanhos && Array.isArray(produto.cores_tamanhos)) {
        produto.cores_tamanhos.forEach(v => {
          if (Array.isArray(v.tamanhos)) {
            v.tamanhos.forEach(tam => {
              if (v.cor === cor && tam === tamanho) {
                estoque = v.qtd || 0;
              }
            });
          } else if (v.tamanho && v.cor === cor && v.tamanho === tamanho) {
            estoque = v.qtd || 0;
          }
        });
      }
      if (agrupados[key] > estoque) {
        // Return detailed error info
        return {
          erro: true,
          msg: `O produto "${produto.nome}" está indisponível na quantidade solicitada (em estoque: ${estoque}, solicitado: ${agrupados[key]}).`
        };
      }
    } catch (error) {

      return { erro: true, msg: 'Erro ao verificar estoque. Tente novamente.' };
    }
  }
    return { erro: false };
  }

  // Inicializar modal de pagamento




// Inicializar modal de pagamento
function initializePaymentModal() {
  const modalPagamento = document.getElementById('modal-pagamento');
  const fecharModal = document.getElementById('fechar-modal-pagamento');
  const opcoesPagamento = document.querySelectorAll('.pagamento-opcao');

  // Fechar modal
  if (fecharModal) {
    fecharModal.addEventListener('click', () => {
      modalPagamento.classList.add('hidden');
      resetPaymentModal();
    });
  }

  // Opções de pagamento: redirecionar imediatamente ao clicar
  opcoesPagamento.forEach(btn => {
    btn.addEventListener('click', async () => {
      const tipoPagamento = btn.getAttribute('data-pagamento');
      // Obter dados do cliente e carrinho
      const cliente = JSON.parse(localStorage.getItem('cliente') || '{}');
      const carrinho = api.getCarrinho();
      const dadosPagamento = {};
      const carrinhoArray = Array.isArray(carrinho) ? carrinho : [];
      // Chamar backend e redirecionar
      // Novo fluxo Mercado Pago
      if (tipoPagamento === 'cartao') {
        // Buscar public key do backend
        let publicKey = '';
        try {
          const resp = await fetch('/api/mercadopago/public-key');
          const data = await resp.json();
          publicKey = data.publicKey || '';
        } catch {}
        if (!publicKey) {
          showMessage('Public Key Mercado Pago não configurada.', 'error');
          return;
        }
        inicializarMercadoPago(publicKey);
        // Exibir formulário cartão Mercado Pago e criar token
        try {
          const { token, installments } = await criarTokenCartao('form-cartao');
          const valor = parseFloat(document.getElementById('carrinhoTotal').textContent.replace('R$ ', '').replace(',', '.'));
          const descricao = 'Compra Moovy';
          const result = await pagarCartao({ valor, descricao, dadosCliente: cliente, token, installments });
          if (result.status === 'approved') {
            showMessage('Pagamento aprovado!', 'success');
          } else if (result.status === 'in_process' || result.status === 'pending') {
            showMessage('Pagamento em análise. Aguarde confirmação.', 'info');
          } else {
            showMessage('Pagamento recusado: ' + (result.status_detail || 'Verifique os dados.'), 'error');
          }
        } catch (err) {
          showMessage('Erro ao processar cartão: ' + err.message, 'error');
        }
      } else if (tipoPagamento === 'pix') {
        // Pagamento via Pix Mercado Pago
        try {
          const valor = parseFloat(document.getElementById('carrinhoTotal').textContent.replace('R$ ', '').replace(',', '.'));
          const descricao = 'Compra Moovy';
          const result = await pagarPix({ valor, descricao, dadosCliente: cliente });
          if (result.point_of_interaction && result.point_of_interaction.transaction_data) {
            const qr = result.point_of_interaction.transaction_data.qr_code_base64;
            // Exiba o QR Code Pix para o usuário
            const qrImg = document.getElementById('pix-qr-code');
            if (qrImg) {
              qrImg.src = 'data:image/png;base64,' + qr;
              document.getElementById('pix-qr-section').classList.remove('hidden');
              showMessage('Escaneie o QR Code para pagar com Pix.', 'info');
            } else {
              showMessage('QR Code Pix não encontrado na página. Verifique o HTML.', 'error');
            }
          } else {
            showMessage('Erro ao gerar Pix.', 'error');
          }
        } catch (err) {
          showMessage('Erro ao processar Pix: ' + err.message, 'error');
        }
      }
    });
  });

  // Não precisa mais dos listeners de cartão/pix locais
}

// Selecionar método de pagamento
function selectPaymentMethod(tipo) {
  const etapa1 = document.getElementById('etapa-pagamento-1');
  const etapa2 = document.getElementById('etapa-pagamento-2');
  const etapaPix = document.getElementById('etapa-pagamento-pix');
  
  etapa1.classList.add('hidden');
  
  if (tipo === 'cartao') {
    etapa2.classList.remove('hidden');
    // Carregar opções de parcelamento
    loadInstallmentOptions();
  } else if (tipo === 'pix') {
    etapaPix.classList.remove('hidden');
    // Resetar seção PIX
    resetPixSection();
  }
}

// Carregar opções de parcelamento
async function loadInstallmentOptions() {
  const total = parseFloat(document.getElementById('carrinhoTotal')?.textContent?.replace('R$ ', '').replace(',', '.')) || 0;
  // Parcelamento dinâmico removido: handled by PagBank Checkout
  // Nenhuma ação necessária aqui
}

// Resetar seção PIX
function resetPixSection() {
  const customerForm = document.getElementById('pix-customer-form');
  const qrSection = document.getElementById('pix-qr-section');
  const voltarBtn = document.getElementById('voltar-pagamento-1c');
  
  customerForm.style.display = 'block';
  qrSection.classList.add('hidden');
  voltarBtn.style.display = 'block';
}

// O fluxo de cartão é feito via Mercado Pago Checkout Transparente

// Processar pagamento com cartão
async function processCardPayment(form) {
  const formData = new FormData(form);
  
  // Validar dados do cartão
  const cardNumber = formData.get('numero').replace(/\s/g, '');
  // Validação de cartão removida: handled by PagBank Checkout

  // Preparar dados do cliente e pagamento
  const dadosPagamento = {
    nome: formData.get('nome'),
    email: formData.get('email'),
    cpf: formData.get('cpf'),
    telefone: formData.get('telefone'),
    dadosCartao: {
      number: cardNumber,
      holder_name: formData.get('nome'),
      exp_month: formData.get('validade').split('/')[0],
      exp_year: '20' + formData.get('validade').split('/')[1],
      security_code: formData.get('cvv'),
      installments: parseInt(formData.get('installments') || '1')
    }
  };

  // Mostrar loading
  showPaymentProcessing();

  try {
    const cliente = JSON.parse(localStorage.getItem('cliente') || '{}');
    const carrinho = api.getCarrinho();
    
    const result = await processarPagamentoPagBank({
      cliente,
      carrinho,
      dadosPagamento,
      metodoPagamento: 'cartao'
    });
    
    if (result.success) {
      showPaymentSuccess(result.order_id);
      
      // Atualizar navbar do carrinho
      if (window.atualizarCarrinhoNavbar) {
        window.atualizarCarrinhoNavbar();
      }
      
      // Limpar endereço temporário
      localStorage.removeItem('endereco-entrega-temp');
    } else {
      throw new Error(result.error || 'Erro no processamento do pagamento');
    }
  } catch (error) {

    showPaymentError(error.message);
  }
}

// Inicializar pagamento PIX
function initializePixPayment() {
  const gerarPixBtn = document.getElementById('gerar-pix');
  const confirmarPixBtn = document.getElementById('confirmar-pix');
  const copiarPixBtn = document.getElementById('copiar-pix');
  const showQrBtn = document.getElementById('show-qr-btn');
  const showCodeBtn = document.getElementById('show-code-btn');

  if (gerarPixBtn) {
    gerarPixBtn.addEventListener('click', async () => {
      const pixName = document.getElementById('pix-name').value;
      const pixEmail = document.getElementById('pix-email').value;
      const pixCpf = document.getElementById('pix-cpf').value;
      const pixPhone = document.getElementById('pix-phone').value;
      if (!pixName || !pixEmail || !pixCpf || !pixPhone) {
        showMessage('Preencha todos os campos para gerar o PIX.', 'warning');
        return;
      }
      const dadosCliente = {
        nome: pixName,
        email: pixEmail,
        cpf: pixCpf,
        telefone: pixPhone
      };
      try {
        const result = await pagBankCheckout.processPixPayment(dadosCliente);
        if (result.success) {
          // O SDK já exibe o QR Code e timer
          startPaymentStatusPolling(result.order_id, 'pix');
          if (window.atualizarCarrinhoNavbar) window.atualizarCarrinhoNavbar();
        }
      } catch (error) {

        showMessage('Erro ao gerar PIX: ' + error.message, 'error');
      }
    });
  }
}

// ...existing code...
// Manipular finalização da compra
async function handleFinalizarCompra(e) {
  e.preventDefault();
  // ...existing code...

  const itens = api.getCarrinho();
  if (!itens.length) {
  // ...existing code...
    showMessage('O carrinho está vazio.', 'warning');
    return;
  }

  if (!isClienteLogado()) {
  // ...existing code...
    atualizarEstadoLogin();
    return;
  }

  // ...existing code...
  // Verificar estoque disponível
  const estoqueResult = await verificarEstoque(itens);
  if (estoqueResult && estoqueResult.erro) {
    showMessage(estoqueResult.msg, 'error');
    return;
  }

  // Mostrar modal de endereço de entrega
  mostrarModalEndereco();
}

// Inicializar event listeners
function initializeEventListeners() {
  // Botão finalizar compra
  const btnFinalizar = document.getElementById('btn-finalizar-compra');
  if (btnFinalizar) {
  // ...existing code...
    btnFinalizar.addEventListener('click', handleFinalizarCompra);
  } else {

  }

  // Modal de pagamento
  initializePaymentModal();
  
  // Modal de endereço
  initializeAddressModal();
}

// ...existing code...

document.addEventListener('DOMContentLoaded', function() {
  // ...existing code...
  
  // Inicializar formatação de campos
  initializeFormatting();
  
  // Renderizar carrinho inicial
  window.renderCarrinho().then(() => {
    // Atualizar total após renderização
    setTimeout(() => {
      atualizarTotal();
    }, 100);
  });
  
  // Event listeners principais
  initializeEventListeners();
  
  // Verificar estado do cliente
  atualizarEstadoLogin();
});

// Inicializar formatação de campos
function initializeFormatting() {
  // Formatação CPF
  ['#card-cpf', '#pix-cpf'].forEach(selector => {
    const input = document.querySelector(selector);
    if (input) {
      input.addEventListener('input', (e) => {
        e.target.value = formatCPF(e.target.value);
      });
    }
  });

  // Formatação telefone
  ['#card-phone', '#pix-phone'].forEach(selector => {
    const input = document.querySelector(selector);
    if (input) {
      input.addEventListener('input', (e) => {
        e.target.value = formatPhone(e.target.value);
      });
    }
  });

  // Formatação cartão
  const cardNumber = document.querySelector('#card-number');
  if (cardNumber) {
    cardNumber.addEventListener('input', (e) => {
      e.target.value = formatCardNumber(e.target.value);
    });
  }

  // Formatação validade cartão
  const cardExpiry = document.querySelector('#card-expiry');
  if (cardExpiry) {
    cardExpiry.addEventListener('input', (e) => {
      e.target.value = formatCardExpiry(e.target.value);
    });
  }

// Funções utilitárias de formatação (substituem as do antigo SDK)
function formatCPF(value) {
  return value
    .replace(/\D/g, '')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})/, '$1-$2')
    .replace(/(-\d{2})\d+?$/, '$1');
}

function formatPhone(value) {
  return value
    .replace(/\D/g, '')
    .replace(/(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{5})(\d)/, '$1-$2')
    .replace(/(-\d{4})\d+?$/, '$1');
}

function formatCardNumber(value) {
  return value
    .replace(/\D/g, '')
    .replace(/(\d{4})(\d)/, '$1 $2')
    .replace(/(\d{4})(\d)/, '$1 $2')
    .replace(/(\d{4})(\d)/, '$1 $2')
    .replace(/(\d{4})\d+?$/, '$1');
}

function formatCardExpiry(value) {
  return value
    .replace(/\D/g, '')
    .replace(/(\d{2})(\d)/, '$1/$2')
    .replace(/(\d{2}\/\d{2})\d+?$/, '$1');
}

  // Formatação CVV
  const cardCvv = document.querySelector('#card-cvv');
  if (cardCvv) {
    cardCvv.addEventListener('input', (e) => {
      e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4);
    });
  }


// Polling de status de pagamento PagBank
let paymentStatusInterval = null;
function startPaymentStatusPolling(orderId, tipo) {
  clearInterval(paymentStatusInterval);
  let tentativas = 0;
  paymentStatusInterval = setInterval(async () => {
    tentativas++;
    try {
      const res = await fetch(`/api/pagbank/payment-status/${orderId}`);
      if (!res.ok) return;
      const statusData = await res.json();
      if (statusData.status === 'PAID' || statusData.status === 'AUTHORIZED' || statusData.status === 'CAPTURED') {
        clearInterval(paymentStatusInterval);
        showPaymentSuccess(orderId);
        pagBankCheckout.finalizarPedido();
      } else if (statusData.status === 'DECLINED' || statusData.status === 'CANCELLED' || statusData.status === 'FAILED') {
        clearInterval(paymentStatusInterval);
        showPaymentError('Pagamento recusado ou cancelado. Tente novamente.');
      } else {
        // Atualiza mensagem de status no modal
        showPaymentProcessing('Aguardando confirmação do PagBank... (' + (tentativas * 2) + 's)');
      }
      // Timeout de 2 minutos
      if (tentativas > 60) {
        clearInterval(paymentStatusInterval);
        showPaymentError('Tempo limite atingido. Não foi possível confirmar o pagamento.');
      }
    } catch (e) {
      // Ignora erros intermitentes
    }
  }, 2000);
}

// Alternar para visualização QR Code
function showQrView() {
  const qrView = document.getElementById('qr-view');
  const codeView = document.getElementById('code-view');
  const qrBtn = document.getElementById('show-qr-btn');
  const codeBtn = document.getElementById('show-code-btn');

  qrView.classList.remove('hidden');
  codeView.classList.add('hidden');
  
  qrBtn.classList.add('bg-white', 'text-primary', 'shadow-sm');
  qrBtn.classList.remove('text-gray-500');
  
  codeBtn.classList.remove('bg-white', 'text-primary', 'shadow-sm');
  codeBtn.classList.add('text-gray-500');
}

// Alternar para visualização código PIX
function showCodeView() {
  const qrView = document.getElementById('qr-view');
  const codeView = document.getElementById('code-view');
  const qrBtn = document.getElementById('show-qr-btn');
  const codeBtn = document.getElementById('show-code-btn');

  qrView.classList.add('hidden');
  codeView.classList.remove('hidden');
  
  codeBtn.classList.add('bg-white', 'text-primary', 'shadow-sm');
  codeBtn.classList.remove('text-gray-500');
  
  qrBtn.classList.remove('bg-white', 'text-primary', 'shadow-sm');
  qrBtn.classList.add('text-gray-500');
}

// Gerar pagamento PIX
async function generatePixPayment() {
  const pixName = document.getElementById('pix-name').value;
  const pixEmail = document.getElementById('pix-email').value;
  const pixCpf = document.getElementById('pix-cpf').value;
  const pixPhone = document.getElementById('pix-phone').value;

  if (!pixName || !pixEmail || !pixCpf || !pixPhone) {
    showMessage('Preencha todos os campos para gerar o PIX.', 'warning');
    return;
  }

  const dadosPagamento = {
    nome: pixName,
    email: pixEmail,
    cpf: pixCpf,
    telefone: pixPhone
  };

  try {
    const cliente = JSON.parse(localStorage.getItem('cliente') || '{}');
    const carrinho = api.getCarrinho();
    
    const result = await processarPagamentoPagBank({
      cliente,
      carrinho,
      dadosPagamento,
      metodoPagamento: 'pix'
    });
    
    if (result.success) {
      // Exibir QR Code
      showPixQRCode(result);
      
      // Atualizar navbar do carrinho
      if (window.atualizarCarrinhoNavbar) {
        window.atualizarCarrinhoNavbar();
      }
      
  // ...existing code...
    } else {
      throw new Error(result.error || 'Erro ao gerar PIX');
    }
  } catch (error) {

    showMessage('Erro ao gerar PIX: ' + error.message, 'error');
  }
}


// Integração PagBank Checkout API (redirect)
async function processarPagamentoPagBank({ cliente, carrinho, dadosPagamento, metodoPagamento }) {
  try {
    // Monta o payload para o backend
    // Garante que todos os campos obrigatórios do cliente estejam presentes
  let clienteCorrigido = { ...cliente };
  // Nunca envie senha para o backend
  if ('senha' in clienteCorrigido) delete clienteCorrigido.senha;
    // Se faltar algum campo, tenta preencher a partir do localStorage
    const clienteLS = JSON.parse(localStorage.getItem('cliente') || '{}');
    ['id','nome','email','telefone','rua','numero','bairro','cidade','uf','cep','complemento'].forEach(campo => {
      if (!clienteCorrigido[campo] && clienteLS[campo]) {
        clienteCorrigido[campo] = clienteLS[campo];
      }
    });
    // Preencher CPF de todas as fontes possíveis
    if (!clienteCorrigido.cpf || clienteCorrigido.cpf === null) {
      if (clienteLS.cpf) clienteCorrigido.cpf = clienteLS.cpf;
      else if (dadosPagamento && dadosPagamento.cpf) clienteCorrigido.cpf = dadosPagamento.cpf;
      else {
        // Tenta buscar em campos alternativos
        const cpfLS = localStorage.getItem('cpf');
        if (cpfLS) clienteCorrigido.cpf = cpfLS;
        else clienteCorrigido.cpf = '';
      }
    }
    // Preencher endereco se estiver nulo
    if (!clienteCorrigido.endereco || clienteCorrigido.endereco === null) {
      // Tenta montar o endereço a partir dos campos disponíveis
      const partes = [];
      if (clienteCorrigido.rua) partes.push(clienteCorrigido.rua);
      if (clienteCorrigido.numero) partes.push(clienteCorrigido.numero);
      if (clienteCorrigido.complemento) partes.push(clienteCorrigido.complemento);
      if (clienteCorrigido.bairro) partes.push(clienteCorrigido.bairro);
      if (clienteCorrigido.cidade) partes.push(clienteCorrigido.cidade);
      if (clienteCorrigido.uf) partes.push(clienteCorrigido.uf);
      if (clienteCorrigido.cep) partes.push(clienteCorrigido.cep);
      clienteCorrigido.endereco = partes.length ? partes.join(', ') : 'Não informado';
    }
    if (!clienteCorrigido.endereco) clienteCorrigido.endereco = 'Não informado';
    // Preencher estado/uf se estiver nulo
    if (!clienteCorrigido.uf && clienteCorrigido.estado) {
      clienteCorrigido.uf = clienteCorrigido.estado;
    }
    if (!clienteCorrigido.uf) {
      clienteCorrigido.uf = '';
    }
    if (!clienteCorrigido.estado && clienteCorrigido.uf) {
      clienteCorrigido.estado = clienteCorrigido.uf;
    }
    if (!clienteCorrigido.estado) {
      clienteCorrigido.estado = '';
    }
    // Garante que cada item do carrinho tenha os campos obrigatórios
    const carrinhoCorrigido = (carrinho || []).map(item => {
      const novoItem = { ...item };
      // Preenche campos essenciais se faltarem
      ['id','nome','valor','qtd','corSelecionada','tamanhoSelecionado'].forEach(campo => {
        if (novoItem[campo] === undefined && item[campo] !== undefined) {
          novoItem[campo] = item[campo];
        }
      });
      return novoItem;
    });
    // Remover senha se ainda existir
    if ('senha' in clienteCorrigido) delete clienteCorrigido.senha;
    // Garante que cpf está presente
    if (!clienteCorrigido.cpf) clienteCorrigido.cpf = '';
    const payload = {
      cliente: clienteCorrigido,
      carrinho: carrinhoCorrigido,
      dadosPagamento,
      metodoPagamento
    };
  // ...existing code...
  const response = await fetch('/api/pagbank/payment-link', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    let data = {};
    try {
      data = await response.json();
    } catch (e) {
      data = { error: 'Resposta inválida do backend' };
    }
    if (!response.ok) {
      const errorDetails = {
        status: response.status,
        statusText: response.statusText,
        headers: Object.fromEntries(response.headers.entries()),
        body: data,
        payload
      };

      // Exibe na tela para facilitar diagnóstico
      const pre = document.createElement('pre');
      pre.style.background = '#fee';
      pre.style.color = '#a00';
      pre.style.padding = '16px';
      pre.style.margin = '16px';
      pre.style.fontSize = '14px';
      pre.style.overflow = 'auto';
      pre.textContent = 'Erro PagBank Checkout (detalhes):\n' + JSON.stringify(errorDetails, null, 2);
      document.body.appendChild(pre);
  // ...existing code...
    }
    if (response.ok && data.checkout_url) {
      // Redireciona o usuário para o checkout PagBank
      window.location.href = data.checkout_url;
      // Não retorna success, pois o fluxo é interrompido pelo redirect
      return { success: true };
    } else {
      return { success: false, error: data.error || 'Erro ao iniciar checkout PagBank.' };
    }
  } catch (err) {
  // ...existing code...
    return { success: false, error: err.message || 'Erro inesperado ao iniciar checkout PagBank.' };
  }
}
window.processarPagamentoPagBank = processarPagamentoPagBank;

// Exibir QR Code PIX
function showPixQRCode(pixData) {
  const qrSection = document.getElementById('pix-qr-section');
  const customerForm = document.getElementById('pix-customer-form');
  const voltarBtn = document.getElementById('voltar-pagamento-1c');
  
  // Esconder formulário e mostrar QR Code
  customerForm.style.display = 'none';
  voltarBtn.style.display = 'none';
  qrSection.classList.remove('hidden');
  
  // Definir QR Code

  const pixCode = document.getElementById('pix-code');
  const btn = document.getElementById('copiar-pix');
  navigator.clipboard.writeText(pixCode.value).then(() => {
    // Feedback visual de sucesso
    const originalHTML = btn.innerHTML;
    btn.innerHTML =
      '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">' +
        '<polyline points="20,6 9,17 4,12"></polyline>' +
      '</svg>' +
      ' Copiado!';
    btn.classList.remove('bg-secondary', 'hover:bg-accent');
    btn.classList.add('bg-green-500');
    setTimeout(() => {
      btn.innerHTML = originalHTML;
      btn.classList.remove('bg-green-500');
      btn.classList.add('bg-secondary', 'hover:bg-accent');
    }, 2000);
    showMessage('Código PIX copiado para a área de transferência!', 'success');
  }).catch(() => {
    // Fallback para navegadores sem suporte a Clipboard API
    try {
      pixCode.select();
      pixCode.setSelectionRange(0, 99999); // Para dispositivos móveis
      document.execCommand('copy');
      showMessage('Código PIX copiado!', 'success');
    } catch (err) {
      showMessage('Erro ao copiar código PIX. Copie manualmente.', 'error');
    }
  });
}

// Integração PagBank Checkout API (redirect)
async function processarPagamentoPagBank({ cliente, carrinho, dadosPagamento, metodoPagamento }) {
  try {
    // Monta o payload para o backend
    const payload = {
      cliente,
      carrinho,
      dadosPagamento,
      metodoPagamento
    };
  const response = await fetch('/api/pagbank/payment-link', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    if (response.ok && data.checkout_url) {
      // Redireciona o usuário para o checkout PagBank
      window.location.href = data.checkout_url;
      // Não retorna success, pois o fluxo é interrompido pelo redirect
      return { success: true };
    } else {
      return { success: false, error: data.error || 'Erro ao iniciar checkout PagBank.' };
    }
  } catch (err) {
    return { success: false, error: err.message || 'Erro inesperado ao iniciar checkout PagBank.' };
  }
}
}

// Mostrar feedback de processamento do pagamento
function showPaymentProcessing(message = 'Processando pagamento...') {
  const etapaFinal = document.getElementById('etapa-pagamento-final');
  const spinner = document.getElementById('pagamento-spinner');
  const finalSucesso = document.getElementById('pagamento-final-sucesso');
  let processingElement = document.getElementById('pagamento-processing');

  // Esconde outros estados
  if (finalSucesso) finalSucesso.classList.add('hidden');
  if (spinner) spinner.classList.remove('hidden');

  // Cria elemento de processamento se não existir
  if (!processingElement) {
    processingElement = document.createElement('div');
    processingElement.id = 'pagamento-processing';
    processingElement.className = 'text-center space-y-4';
    etapaFinal.appendChild(processingElement);
  }

  processingElement.innerHTML = `
    <svg class="h-10 w-10 text-primary mx-auto mb-2 animate-spin" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none" />
      <path d="M4 12a8 8 0 018-8" stroke="currentColor" stroke-width="4" stroke-linecap="round" />
    </svg>
    <h3 class="text-lg font-bold text-primary mb-2">${message}</h3>
    <p class="text-sm text-gray-700 mb-4">Por favor, aguarde enquanto processamos seu pagamento.</p>`;
  processingElement.classList.remove('hidden');
}

// Mostrar sucesso do pagamento
function showPaymentSuccess(orderId) {
  const spinner = document.getElementById('pagamento-spinner');
  const finalSucesso = document.getElementById('pagamento-final-sucesso');
  const resumoPedido = document.getElementById('resumo-pedido');

  spinner.classList.add('hidden');
  finalSucesso.classList.remove('hidden');

  const total = parseFloat(document.getElementById('carrinhoTotal')?.textContent?.replace('R$ ', '').replace(',', '.')) || 0;
  resumoPedido.innerHTML = `
    <div class="mb-2">Nº do pedido: <b>${orderId}</b></div>
    <div>Total: <b>${api.formatarMoeda(total)}</b></div>`;

  // Atualizar navbar do carrinho
  if (window.atualizarCarrinhoNavbar) {
    window.atualizarCarrinhoNavbar();
  }

  // Limpar endereço temporário
  localStorage.removeItem('endereco-entrega-temp');
}

// Mostrar erro do pagamento
function showPaymentError(message) {
  const etapaFinal = document.getElementById('etapa-pagamento-final');
  const spinner = document.getElementById('pagamento-spinner');

  spinner.classList.add('hidden');
  
  // Criar elemento de erro se não existir
  let errorElement = document.getElementById('pagamento-error');
  if (!errorElement) {
    errorElement = document.createElement('div');
    errorElement.id = 'pagamento-error';
    errorElement.className = 'text-center space-y-4';
    etapaFinal.appendChild(errorElement);
  }

  errorElement.innerHTML = `
    <svg class="h-10 w-10 text-red-500 mx-auto mb-2" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"/>
    </svg>
    <h3 class="text-lg font-bold text-red-600 mb-2">Erro no Pagamento</h3>
    <p class="text-sm text-gray-700 mb-4">${message}</p>
    <button type="button" id="tentar-novamente" class="bg-secondary text-white font-bold rounded-lg px-6 py-3 hover:bg-accent transition-colors">Tentar Novamente</button>`;

  // Event listener para tentar novamente
  document.getElementById('tentar-novamente').addEventListener('click', () => {
    backToPaymentOptions();
    etapaFinal.classList.add('hidden');
    errorElement.remove();
  });

  errorElement.classList.remove('hidden');
}

// Resetar modal de pagamento
function resetPaymentModal() {
  const etapa1 = document.getElementById('etapa-pagamento-1');
  const etapa2 = document.getElementById('etapa-pagamento-2');
  const etapaPix = document.getElementById('etapa-pagamento-pix');
  const etapaFinal = document.getElementById('etapa-pagamento-final');

  etapa1.classList.remove('hidden');
  etapa2.classList.add('hidden');
  etapaPix.classList.add('hidden');
  etapaFinal.classList.add('hidden');

  // Limpar formulários
  const forms = [etapa2, etapaPix];
  forms.forEach(form => {
    if (form) {
      const inputs = form.querySelectorAll('input');
      inputs.forEach(input => {
        if (input.type !== 'submit' && input.type !== 'button') {
          input.value = '';
        }
      });
    }
  });

  resetPixSection();
}

// Modal de endereço (mantendo a lógica existente)
function initializeAddressModal() {
  const modalEndereco = document.getElementById('modal-endereco');
  const fecharModalEndereco = document.getElementById('fechar-modal-endereco');
  const confirmarEndereco = document.getElementById('confirmar-endereco');

  const cancelarEndereco = document.getElementById('cancelar-endereco');

  if (fecharModalEndereco) {
    fecharModalEndereco.addEventListener('click', () => {
      modalEndereco.classList.add('hidden');
    });
  }

  if (confirmarEndereco) {
    confirmarEndereco.addEventListener('click', (e) => {
      // Validação dos campos obrigatórios se "Entregar em outro endereço" estiver selecionado
      const radioOutro = document.querySelector('input[name="opcao-endereco"][value="outro"]');
      const novoEndereco = document.getElementById('novo-endereco');
      if (radioOutro && radioOutro.checked && novoEndereco) {
        // Seleciona todos os campos obrigatórios exceto complemento
        const campos = novoEndereco.querySelectorAll('input, select, textarea');
        let valido = true;
        campos.forEach(campo => {
          if (campo.name !== 'complemento' && campo.required && campo.offsetParent !== null) {
            if (!campo.value || campo.value.trim() === '') {
              valido = false;
              campo.classList.add('border-red-500', 'bg-red-50');
            } else {
              campo.classList.remove('border-red-500', 'bg-red-50');
            }
          }
        });
        if (!valido) {
          e.preventDefault();
          showMessage('Preencha todos os campos obrigatórios do endereço!', 'error');
          return;
        }
      }
      modalEndereco.classList.add('hidden');
      mostrarModalPagamento();
    });
  }

  if (cancelarEndereco) {
    cancelarEndereco.addEventListener('click', (e) => {
      e.preventDefault();
      modalEndereco.classList.add('hidden');
    });
  }
}

function mostrarModalEndereco() {
  const modalEndereco = document.getElementById('modal-endereco');
  const enderecoAtual = document.getElementById('endereco-atual');
  
  // Carrega o endereço do cliente logado
  const cliente = JSON.parse(localStorage.getItem('cliente') || '{}');
  if (cliente && cliente.id) {
    const enderecoParts = [
      cliente.rua,
      cliente.numero,
      cliente.complemento,
      cliente.bairro,
      cliente.cidade,
      cliente.uf || cliente.estado,
      cliente.cep
    ].filter(part => part && part.toString().trim() !== '');
    
    enderecoAtual.textContent = enderecoParts.length > 0 ? enderecoParts.join(', ') : 'Endereço não cadastrado';
  } else {
    enderecoAtual.textContent = 'Cliente não encontrado';
  }
  
  modalEndereco.classList.remove('hidden');
}

function mostrarModalPagamento() {
  const modalPagamento = document.getElementById('modal-pagamento');
  resetPaymentModal();
  modalPagamento.classList.remove('hidden');
}

// Exibe/oculta o formulário de novo endereço conforme seleção do radio
function setupEnderecoRadio() {
  const radioCadastrado = document.querySelector('input[name="opcao-endereco"][value="cadastrado"]');
  const radioOutro = document.querySelector('input[name="opcao-endereco"][value="outro"]');
  const novoEndereco = document.getElementById('novo-endereco');
  if (radioCadastrado && radioOutro && novoEndereco) {
    // Função para atualizar obrigatoriedade dos campos
    function atualizarObrigatoriedadeEndereco() {
      const camposObrigatorios = novoEndereco.querySelectorAll('input, select, textarea');
      camposObrigatorios.forEach(campo => {
        // Torna todos obrigatórios, exceto complemento
        if (campo.name === 'complemento') {
          campo.required = false;
        } else {
          campo.required = radioOutro.checked;
        }
      });
    }

    radioCadastrado.addEventListener('change', () => {
      if (radioCadastrado.checked) {
        novoEndereco.classList.add('hidden');
        atualizarObrigatoriedadeEndereco();
      }
    });
    radioOutro.addEventListener('change', () => {
      if (radioOutro.checked) {
        novoEndereco.classList.remove('hidden');
        atualizarObrigatoriedadeEndereco();
      }
    });

    // Atualiza obrigatoriedade ao carregar
    atualizarObrigatoriedadeEndereco();
  }
}

// Função global para renderizar o carrinho
window.renderCarrinho = async function renderCarrinho() {
  const container = document.getElementById('carrinhoItens');
  const carrinho = await api.getCarrinhoEnriquecido();
  if (!container) return;

  // Botão 'Continuar Comprando' sempre visível abaixo dos itens do carrinho
  let continuarComprandoBtn =
    '<div class="w-full flex justify-center mt-8">' +
      '<a href="/" class="inline-flex items-center gap-2 bg-gradient-to-r from-secondary to-accent text-white font-bold rounded-lg px-6 py-3 hover:shadow-lg hover:scale-105 transition-all duration-300">' +
        '<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">' +
          '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16l-4-4m0 0l4-4m-4 4h18" />' +
        '</svg>' +
        'Continuar Comprando' +
      '</a>' +
    '</div>';

  if (carrinho.length === 0) {
    container.innerHTML =
      '<div class="text-center py-12">' +
        '<svg xmlns="http://www.w3.org/2000/svg" class="h-16 w-16 text-gray-400 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">' +
          '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5M7 13h.01M19 13h.01M7 21a2 2 0 100-4 2 2 0 000 4zM19 21a2 2 0 100-4 2 2 0 000 4z" />' +
        '</svg>' +
        '<h3 class="text-xl font-bold text-gray-600 mb-2">Carrinho vazio</h3>' +
        '<p class="text-gray-500 mb-6">Adicione produtos para continuar</p>' +
        continuarComprandoBtn +
      '</div>';
    return;
  }

  container.innerHTML = carrinho.map(item =>
    '<div class="glass rounded-2xl p-6 hover-lift animate-fade-in">' +
      '<div class="flex gap-4">' +
        '<div class="w-24 h-24 flex-shrink-0 overflow-hidden rounded-xl">' +
          '<img src="/imagem/' + (item.imagem || 'Logomarca.jpeg') + '" alt="' + item.nome + '" class="w-full h-full object-cover">' +
        '</div>' +
        '<div class="flex-1 min-w-0">' +
          '<h3 class="font-bold text-primary text-lg leading-tight mb-2">' + item.nome + '</h3>' +
          '<div class="space-y-1 text-sm text-gray-600 mb-3">' +
            '<div>Cor: <span class="font-medium">' + item.corSelecionada + '</span> • Tamanho: <span class="font-medium">' + item.tamanhoSelecionado + '</span></div>' +
            '<div>Quantidade: <span class="font-medium">' + item.qtd + '</span></div>' +
            '<div class="flex flex-col">' +
              '<div class="text-lg font-bold text-secondary">' + api.formatarMoeda(item.valor * item.qtd) + '</div>' +
              '<div class="text-xs text-gray-400">(' + item.qtd + ' x ' + api.formatarMoeda(item.valor) + ')</div>' +
            '</div>' +
          '</div>' +
          '<div class="flex items-center justify-end">' +
            '<button class="text-red-500 hover:text-red-700 font-medium text-sm flex items-center gap-1 btn-remover-carrinho" ' +
              'data-id="' + item.id + '" ' +
              'data-cor="' + encodeURIComponent(item.corSelecionada) + '" ' +
              'data-tamanho="' + encodeURIComponent(item.tamanhoSelecionado) + '">' +
              '<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">' +
                '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />' +
              '</svg>' +
              'Remover' +
            '</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>'
  ).join('') + continuarComprandoBtn;

  const btnFinalizar = document.getElementById('btn-finalizar-compra');
  if (btnFinalizar) {
    btnFinalizar.disabled = carrinho.length === 0;
  }

  // Adiciona event listener para todos os botões Remover
  document.querySelectorAll('.btn-remover-carrinho').forEach(btn => {
    btn.addEventListener('click', function() {
      const id = this.getAttribute('data-id');
      const cor = decodeURIComponent(this.getAttribute('data-cor'));
      const tamanho = decodeURIComponent(this.getAttribute('data-tamanho'));
      window.removerItem(id, cor, tamanho);
    });
  });
}

// Funções globais para manipulação do carrinho
// Atualiza o valor total do carrinho exibido
function atualizarTotal() {
  api.getCarrinhoEnriquecido().then(carrinho => {
    const total = carrinho.reduce((soma, item) => soma + (item.valor * item.qtd), 0);
    const totalEl = document.getElementById('carrinhoTotal');
    const parcelasEl = document.getElementById('carrinhoParcelas');
    // Exibe o total
    if (totalEl) {
      totalEl.textContent = api.formatarMoeda(total);
    }
    // Descobre o menor número de parcelas entre os produtos do carrinho
    let minParcelas = null;
    carrinho.forEach(item => {
      if (item.parcelas && (!minParcelas || item.parcelas < minParcelas)) {
        minParcelas = item.parcelas;
      }
    });
    if (parcelasEl) {
      if (total > 0 && minParcelas && minParcelas > 1) {
        parcelasEl.textContent = api.formatarMoedaParcelas(total, minParcelas);
        parcelasEl.style.display = '';
      } else {
        parcelasEl.textContent = '';
        parcelasEl.style.display = 'none';
      }
    }
  });
}
window.removerItem = function(id, cor, tamanho) {
  api.removerDoCarrinho(id, cor, tamanho);
  window.renderCarrinho().then(() => {
    atualizarTotal();
    if (window.atualizarCarrinhoNavbar) window.atualizarCarrinhoNavbar();
  });
};

// Verificar se cliente está logado
function isClienteLogado() {
  const cliente = localStorage.getItem('cliente');
  return cliente && cliente !== 'null' && JSON.parse(cliente).id;
}

// Atualizar estado do login
function atualizarEstadoLogin() {
  const clienteInfo = document.getElementById('cliente-info');
  const loginForm = document.getElementById('login-form');
  const btnFinalizar = document.getElementById('btn-finalizar-compra');
  
  if (isClienteLogado()) {
    const cliente = JSON.parse(localStorage.getItem('cliente'));
    if (clienteInfo) {
      clienteInfo.innerHTML =
        '<div class="flex items-center justify-between p-4 glass rounded-xl">' +
          '<div>' +
            '<span class="font-bold text-primary">Olá, ' + (cliente.nome || '') + '!</span>' +
            '<div class="text-sm text-gray-600">' + (cliente.email || '') + '</div>' +
          '</div>' +
          '<button onclick="logout()" class="text-red-500 hover:text-red-700 font-medium">Sair</button>' +
        '</div>';
      clienteInfo.classList.remove('hidden');
    }
    if (loginForm) loginForm.classList.remove('hidden');
    if (btnFinalizar) {
      btnFinalizar.disabled = false;
      btnFinalizar.style.opacity = '1';
      btnFinalizar.style.cursor = 'pointer';
    }
  } else {
    // Cliente não está logado - mostrar mensagem
    mostrarMensagemLogin();
    
    if (clienteInfo) clienteInfo.classList.add('hidden');
    if (loginForm) loginForm.classList.remove('hidden');
    if (btnFinalizar) {
      btnFinalizar.disabled = true;
      btnFinalizar.style.opacity = '0.5';
      btnFinalizar.style.cursor = 'not-allowed';
    }
  }
}

// Mostrar mensagem pedindo para fazer login
function mostrarMensagemLogin() {
  // Verificar se já existe uma mensagem de login
  let mensagemExistente = document.getElementById('mensagem-login');
  if (mensagemExistente) {
    mensagemExistente.remove();
  }

  // Criar nova mensagem de login
  const mensagemLogin = document.createElement('div');
  mensagemLogin.id = 'mensagem-login';
  mensagemLogin.className = 'fixed top-4 right-4 z-50 max-w-sm animate-fade-in';
  mensagemLogin.innerHTML =
    '<div class="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6 rounded-2xl shadow-2xl border border-white/20">' +
      '<div class="flex items-start gap-3">' +
        '<div class="flex-shrink-0">' +
          '<svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">' +
            '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>' +
          '</svg>' +
        '</div>' +
        '<div class="flex-1">' +
          '<h3 class="font-bold text-lg mb-1">Login Necessário</h3>' +
          '<p class="text-sm text-blue-100 mb-3">Para finalizar sua compra, você precisa estar logado ou criar uma conta.</p>' +
          '<div class="flex gap-2">' +
            '<a href="/login.html" class="inline-flex items-center gap-2 bg-white text-blue-600 px-4 py-2 rounded-lg font-semibold hover:bg-blue-50 transition-colors text-sm">' +
              '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">' +
                '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"/>' +
              '</svg>Entrar' +
            '</a>' +
            '<a href="/cadastro.html" class="inline-flex items-center gap-2 bg-white/20 text-white px-4 py-2 rounded-lg font-semibold hover:bg-white/30 transition-colors text-sm">' +
              '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">' +
                '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"/>' +
              '</svg>Cadastrar' +
            '</a>' +
          '</div>' +
        '</div>' +
        '<button onclick="fecharMensagemLogin()" class="flex-shrink-0 text-white/80 hover:text-white transition-colors">' +
          '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">' +
            '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>' +
          '</svg>' +
        '</button>' +
      '</div>' +
    '</div>';

  document.body.appendChild(mensagemLogin);

  // Auto-remover após 8 segundos
  setTimeout(() => {
    if (mensagemLogin && mensagemLogin.parentNode) {
      mensagemLogin.remove();
    }
  }, 8000);
}

// Função global para fechar mensagem de login
window.fecharMensagemLogin = function() {
  const mensagem = document.getElementById('mensagem-login');
  if (mensagem) {
    mensagem.remove();
  }
};

// Logout
window.logout = function() {
  localStorage.removeItem('cliente');
  atualizarEstadoLogin();
};

// Mostrar mensagem
function showMessage(message, type = 'info') {
  const container = document.body;
  const messageElement = document.createElement('div');
  
  const bgColor = {
    'success': 'bg-green-500',
    'error': 'bg-red-500',
    'warning': 'bg-yellow-500',
    'info': 'bg-blue-500'
  }[type] || 'bg-blue-500';

  messageElement.className = 'fixed top-4 right-4 ' + bgColor + ' text-white px-6 py-4 rounded-lg shadow-lg z-50 animate-fade-in';
  messageElement.textContent = message;
  
  container.appendChild(messageElement);
  
  setTimeout(() => {
    messageElement.remove();
  }, 5000);
}

// Copiar código PIX
function copyPixCode() {
  const pixCode = document.getElementById('pix-code');
  const btn = document.getElementById('copiar-pix');
  
  navigator.clipboard.writeText(pixCode.value).then(() => {
    // Feedback visual de sucesso
    const originalHTML = btn.innerHTML;
    btn.innerHTML =
      '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">' +
        '<polyline points="20,6 9,17 4,12"></polyline>' +
      '</svg>' +
      ' Copiado!';
    btn.classList.remove('bg-secondary', 'hover:bg-accent');
    btn.classList.add('bg-green-500');
    
    setTimeout(() => {
      btn.innerHTML = originalHTML;
      btn.classList.remove('bg-green-500');
      btn.classList.add('bg-secondary', 'hover:bg-accent');
    }, 2000);
    
    showMessage('Código PIX copiado para a área de transferência!', 'success');
  }).catch(() => {
    // Fallback para navegadores sem suporte a Clipboard API
    try {
      pixCode.select();
      pixCode.setSelectionRange(0, 99999); // Para dispositivos móveis
      document.execCommand('copy');
      showMessage('Código PIX copiado!', 'success');
    } catch (err) {
      showMessage('Erro ao copiar código PIX. Copie manualmente.', 'error');
    }

  });
}

