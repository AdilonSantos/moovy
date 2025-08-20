// pedido.js - Fluxo completo de pagamento e geração de pedido Moovy
import * as api from './api.js';

// Utilitário para gerar número de pedido fake
function gerarNumeroPedido() {
  return 'PED' + Date.now().toString().slice(-6) + Math.floor(Math.random()*1000);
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

  // Salva o pedido no backend (estoque será atualizado apenas após pagamento aprovado)
  try {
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
    throw e;
  }

  // Limpa o carrinho
  api.limparCarrinho();
  // Atualiza produtos na tela principal, se função global existir
  if (typeof window !== 'undefined' && typeof window.renderProdutosGenero === 'function') {
    setTimeout(() => window.renderProdutosGenero(), 500);
  }
  return pedido;
}
