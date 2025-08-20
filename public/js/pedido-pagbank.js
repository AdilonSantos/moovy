// pedido-pagbank.js - Fluxo completo de pagamento integrado com PagBank
import * as api from './api.js';

// Utilitário para gerar número de pedido fake
function gerarNumeroPedido() {
  return `MV${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 100).toString().padStart(2, '0')}`;
}

export async function processarPedido({ cliente, carrinho, pagamento }) {
  // Buscar valorCompra de cada produto do carrinho
  const produtosComCompra = await Promise.all(carrinho.map(async item => {
    if (item.valorCompra !== undefined) return item;
    try {
      const res = await fetch(`/api/produtos/${item.id}`);
      if (res.ok) {
        const prod = await res.json();
        return { ...item, valorCompra: prod.valorCompra !== undefined ? Number(prod.valorCompra) : 0 };
      }
    } catch {}
    return { ...item, valorCompra: 0 };
  }));
  
  // Verificar se existe endereço de entrega temporário
  let enderecoEntrega = null;
  const enderecoTemp = localStorage.getItem('endereco-entrega-temp');
  if (enderecoTemp) {
    enderecoEntrega = JSON.parse(enderecoTemp);
  } else if (cliente) {
    // Usar endereço do cliente
    enderecoEntrega = {
      rua: cliente.rua,
      numero: cliente.numero,
      complemento: cliente.complemento,
      bairro: cliente.bairro,
      cidade: cliente.cidade,
      uf: cliente.uf || cliente.estado,
      cep: cliente.cep
    };
  }
  
  // Monta o payload do pedido
  const pedido = {
    cliente_id: cliente && cliente.id ? cliente.id : null,
    produtos: JSON.stringify(produtosComCompra),
    valor_total: produtosComCompra.reduce((sum, item) => sum + item.valor * item.qtd, 0),
    status: 'Aguardando pagamento',
    data: new Date().toISOString(),
    tipo_pagamento: pagamento && pagamento.tipo ? pagamento.tipo : null,
    endereco_entrega: enderecoEntrega ? JSON.stringify(enderecoEntrega) : null,
  };

  // Simula delay de processamento
  await new Promise(r => setTimeout(r, 1200));

  try {
    // Salva o pedido no backend (SEM atualizar estoque)
    const respPedido = await fetch('/api/pedidos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(pedido)
    });
    
    if (!respPedido.ok) {

      throw new Error('Erro ao salvar pedido.');
    }
    
    const dataPedido = await respPedido.json();
    pedido.id = dataPedido.id || null;
    
  } catch (e) {
    // Se falhar, exibe alerta

    throw e;
  }

  // Limpa o carrinho apenas se o pedido foi salvo com sucesso
  api.limparCarrinho();
  
  // Atualiza produtos na tela principal, se função global existir
  if (typeof window !== 'undefined' && typeof window.renderProdutosGenero === 'function') {
    setTimeout(() => window.renderProdutosGenero(), 500);
  }
  
  return pedido;
}

// Processar pagamento com PagBank (sem atualizar estoque imediatamente)
export async function processarPagamentoPagBank({ cliente, carrinho, dadosPagamento, metodoPagamento }) {
  try {
    // Preparar dados do pedido
    const pedidoData = {
      id: Date.now(), // ID temporário
      total: carrinho.reduce((sum, item) => sum + (item.valor * item.qtd), 0),
      customer: {
        name: dadosPagamento.nome,
        email: dadosPagamento.email,
        tax_id: dadosPagamento.cpf.replace(/\D/g, ''),
        phone_area: dadosPagamento.telefone.replace(/\D/g, '').substring(0, 2),
        phone_number: dadosPagamento.telefone.replace(/\D/g, '').substring(2)
      },
      items: carrinho.map(item => ({
        id: item.id,
        name: item.nome,
        quantity: item.qtd,
        price: item.valor
      }))
    };

    let resultado;

    if (metodoPagamento === 'pix') {
      // Processar PIX
      const response = await fetch('/api/pagbank/pix-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pedidoData)
      });

      resultado = await response.json();

    } else if (metodoPagamento === 'cartao') {
      // Processar cartão de crédito
      const paymentData = {
        ...pedidoData,
        card: dadosPagamento.dadosCartao
      };

      const response = await fetch('/api/pagbank/credit-card-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(paymentData)
      });

      resultado = await response.json();
    }

    if (resultado.success) {
      // Se o pagamento foi iniciado com sucesso, limpar carrinho
      // O estoque será atualizado apenas quando o webhook confirmar o pagamento
      api.limparCarrinho();
      
      return {
        success: true,
        order_id: resultado.order_id,
        status: resultado.status,
        qr_code: resultado.qr_code,
        qr_code_text: resultado.qr_code_text,
        expiration_date: resultado.expiration_date
      };
    } else {
      throw new Error(resultado.error || 'Erro no processamento do pagamento');
    }

  } catch (error) {

    throw error;
  }
}
