// aprovados.js - Página de pedidos aprovados (gestão única, pedidos pendentes removidos)

// Função para formatar moeda brasileira
function formatarMoeda(valor) {
  return valor?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) || 'R$ 0,00';
}

document.addEventListener('DOMContentLoaded', () => {
  window.filtrosAprovados = { nome: '', email: '', status: '' };
  carregarAprovados();
  // Filtros
  document.getElementById('filtro-nome').addEventListener('input', e => {
    window.filtrosAprovados.nome = e.target.value.toLowerCase();
    carregarAprovados();
  });
  document.getElementById('filtro-email').addEventListener('input', e => {
    window.filtrosAprovados.email = e.target.value.toLowerCase();
    carregarAprovados();
  });
  document.getElementById('filtro-status').addEventListener('change', e => {
    window.filtrosAprovados.status = e.target.value.toLowerCase();
    carregarAprovados();
  });
  document.getElementById('limpar-filtros').addEventListener('click', () => {
    window.filtrosAprovados = { nome: '', email: '', status: '' };
    document.getElementById('filtro-nome').value = '';
    document.getElementById('filtro-email').value = '';
    document.getElementById('filtro-status').value = '';
    carregarAprovados();
  });
});

window.deletarPedido = async function deletarPedido(id) {
  if (!id) return;
  if (!confirm('Tem certeza que deseja deletar este pedido?')) return;
  try {
    const res = await fetch(`/api/pedidos/${id}`, { method: 'DELETE' });
    if (res.ok) {
      carregarAprovados();
      if (window.feedbackMsg) {
        window.feedbackMsg.textContent = 'Pedido deletado com sucesso!';
        window.feedbackMsg.className = 'text-green-600 font-bold py-2';
        setTimeout(() => { window.feedbackMsg.textContent = ''; }, 2500);
      }
    } else {

    }
  } catch (e) {

  }
}

async function carregarAprovados() {
  const res = await fetch('/api/pedidos');
  let pedidos = await res.json();
  
  // Mostrar pedidos aprovados, em trânsito, entregues, e também pendentes que estão na gestão de aprovados
  pedidos = pedidos.filter(p => {
    const status = (p.status || '').toLowerCase();
    return status === 'aprovado' || status === 'em transito' || status === 'entregue' || status === 'pendente';
  });
  
  // Remover pedidos finalizados
  pedidos = pedidos.filter(p => (p.status || '').toLowerCase() !== 'finalizado');
  
  // Aplicar filtros
  const { nome, email, status } = window.filtrosAprovados || {};
  if (nome) pedidos = pedidos.filter(p => (p.cliente_nome || '').toLowerCase().includes(nome));
  if (email) pedidos = pedidos.filter(p => (p.cliente_email || '').toLowerCase().includes(email));
  if (status) pedidos = pedidos.filter(p => (p.status || '').toLowerCase() === status);
  
  // Atualizar estatísticas
  atualizarEstatisticas(pedidos);
  
  const lista = document.getElementById('aprovadosLista');
  const estadoVazio = document.getElementById('estadoVazio');
  
  if (!pedidos.length) {
    if (lista) lista.innerHTML = '';
    if (estadoVazio) estadoVazio.classList.remove('hidden');
    return;
  }
  
  if (estadoVazio) estadoVazio.classList.add('hidden');
  
  if (lista) {
    lista.innerHTML = pedidos.map(pedido => {
      let produtos = [];
      try {
        produtos = JSON.parse(pedido.produtos);
      } catch {}
      
      const produtosHtml = Array.isArray(produtos) && produtos.length > 0
        ? `<div class="product-list">` + produtos.map(prod => {
            const imgSrc = prod.imagem ? `/imagem/${prod.imagem}` : '/imagem/Logomarca.jpeg';
            return `
              <div class="product-item flex gap-2 items-center mb-2" style="font-size:1rem; color:#222;">
                <img src="${imgSrc}" alt="${prod.nome}" class="w-8 h-8 object-cover rounded shadow border border-gray-200" onerror="this.src='/imagem/Logomarca.jpeg'">
                <div class="flex-1 min-w-0">
                  <div class="font-semibold text-gray-900" style="font-size:1rem; color:#222; white-space:normal;">${prod.nome || '-'}</div>
                  <div style="font-size:1rem; color:#222; white-space:normal;">
                    Cor: ${prod.corSelecionada || prod.cor || '-'}<br>
                    Tamanho: ${prod.tamanhoSelecionado || prod.tamanho || '-'}<br>
                    Qtd: ${prod.qtd || prod.quantidade || 1}<br>
                    Valor: ${formatarMoeda(prod.valor)}<br>
                  </div>
                </div>
              </div>
            `;
          }).join('') + `</div>`
        : `<span class='text-gray-400' style="font-size:1rem;">Sem produtos</span>`;
      
      // Cliente
      const clienteHtml = `
        <div class="flex flex-col gap-1">
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 bg-gradient-to-br from-secondary to-accent rounded-full flex items-center justify-center text-white font-bold text-sm">
              ${(pedido.cliente_nome || 'A')[0].toUpperCase()}
            </div>
            <div class="flex-1 min-w-0">
              <div class="font-semibold text-gray-900 text-sm truncate">${pedido.cliente_nome || '-'}</div>
              <div class="text-xs text-gray-500 truncate">${pedido.cliente_email || '-'}</div>
            </div>
          </div>
          ${pedido.cliente_telefone ? `<div class="text-xs text-gray-600">${pedido.cliente_telefone}</div>` : ''}
        </div>
      `;
      
      // Endereço
      let enderecoTexto = '';
      if (pedido.endereco_entrega) {
        try {
          const enderecoEntrega = typeof pedido.endereco_entrega === 'string' ? JSON.parse(pedido.endereco_entrega) : pedido.endereco_entrega;
          enderecoTexto = `<b>Rua:</b> ${enderecoEntrega.rua || '-'}<br>
            <b>Número:</b> ${enderecoEntrega.numero || '-'}<br>
            <b>Complemento:</b> ${enderecoEntrega.complemento || '-'}<br>
            <b>Bairro:</b> ${enderecoEntrega.bairro || '-'}<br>
            <b>Cidade:</b> ${enderecoEntrega.cidade || '-'}<br>
            <b>UF:</b> ${enderecoEntrega.uf || enderecoEntrega.estado || '-'}<br>
            <b>CEP:</b> ${enderecoEntrega.cep || '-'}<br>`;
        } catch {
          enderecoTexto = pedido.endereco_entrega;
        }
      } else {
        enderecoTexto = pedido.cliente_endereco || '-';
      }
      
      // Endereço
      const enderecoHtml = `
        <div class="text-sm text-gray-700">
          <div class="font-medium text-gray-900 mb-1">Endereço de Entrega</div>
          <div class="text-xs text-gray-600 leading-relaxed">${enderecoTexto}</div>
        </div>
      `;
      
      // Quantidade total
      let quantidadeTotal = 0;
      if (Array.isArray(produtos)) {
        quantidadeTotal = produtos.reduce((sum, prod) => {
          let qtdNum = parseInt(prod.qtd);
          return sum + (isNaN(qtdNum) ? 0 : qtdNum);
        }, 0);
      }
      
      // Data de compra
      let dataCompra = '-';
      if (pedido.data) {
        const dataObj = new Date(pedido.data);
        dataCompra = dataObj.toLocaleDateString('pt-BR', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric'
        });
      }
      
      // Status badge
      const statusClass = (pedido.status || '').toLowerCase().replace(/\s+/g, '-');
      let statusIcon = '';
      switch (statusClass) {
        case 'aprovado':
          statusIcon = '<svg class="inline-block mr-1 -ml-1" width="18" height="18" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#10b981"/><path d="M8 12.5l2.5 2.5 5-5" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
          break;
        case 'pendente':
          statusIcon = '<svg class="inline-block mr-1 -ml-1" width="18" height="18" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#f59e0b"/><path d="M12 8v4l2 2" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
          break;
        case 'em-transito':
          statusIcon = '<svg class="inline-block mr-1 -ml-1" width="18" height="18" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#3b82f6"/><path d="M8 12h8M12 8l4 4-4 4" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
          break;
        case 'entregue':
          statusIcon = '<svg class="inline-block mr-1 -ml-1" width="18" height="18" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#22c55e"/><path d="M8 12.5l2.5 2.5 5-5" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
          break;
        case 'aguardando-pagamento':
          statusIcon = '<svg class="inline-block mr-1 -ml-1" width="18" height="18" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#f59e0b"/><path d="M12 8v4l2 2" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
          break;
        default:
          statusIcon = '';
      }
      const statusBadge = `<span class="badge badge-status ${statusClass}">${statusIcon}${pedido.status}</span>`;
      
      // Ações baseadas no status
      let acoesHtml = '';
      const currentStatus = (pedido.status || '').toLowerCase();
      
      if (currentStatus === 'aprovado') {
        acoesHtml = `
          <div class="action-buttons">
            <button class="btn-action btn-transit" onclick="atualizarStatus(${pedido.id}, 'em transito')" title="Marcar como Em Trânsito">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Em Trânsito
            </button>
          </div>
        `;
      } else if (currentStatus === 'pendente') {
        acoesHtml = `
          <div class="action-buttons">
            <button class="btn-action btn-transit btn-disabled" disabled title="Aguardando aprovação do pedido">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Em Trânsito
            </button>
          </div>
        `;
      } else if (currentStatus === 'em transito') {
        acoesHtml = `
          <div class="action-buttons">
            <button class="btn-action btn-delivered" onclick="finalizarPedidoDirecto(${pedido.id})" title="Marcar como Finalizado">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
              </svg>
              Finalizar
            </button>
          </div>
        `;
      } else if (currentStatus === 'entregue') {
        acoesHtml = `
          <div class="text-center text-gray-400 text-sm">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mx-auto mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
            </svg>
            Entregue
          </div>
        `;
      } else {
        acoesHtml = `
          <div class="text-center text-gray-400 text-sm">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mx-auto mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
            </svg>
            Concluído
          </div>
        `;
      }
      
      return `
        <tr class="order-row">
          <td class="py-3 px-4 border-b border-gray-200">
            <div class="flex items-center gap-2">
              <span class="badge badge-primary">#${pedido.id}</span>
            </div>
          </td>
          <td class="py-3 px-4 border-b border-gray-200">${clienteHtml}</td>
          <td class="py-3 px-4 border-b border-gray-200 td-endereco">${enderecoHtml}</td>
          <td class="py-3 px-4 border-b border-gray-200 td-produtos">${produtosHtml}</td>
          <td class="py-3 px-4 border-b border-gray-200">
            <div class="text-center">
              <span class="inline-flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 text-gray-800 font-bold text-sm">
                ${quantidadeTotal}
              </span>
            </div>
          </td>
          <td class="py-3 px-4 border-b border-gray-200">
            <div style="font-size:0.85rem; font-weight:500; color:#111;">${pedido.valor_total && !isNaN(pedido.valor_total) ? formatarMoeda(Number(pedido.valor_total)) : '-'}</div>
          </td>
          <td class="py-3 px-4 border-b border-gray-200">
            <div class="text-xs text-gray-900">${dataCompra}</div>
          </td>
          <td class="py-3 px-4 border-b border-gray-200">${statusBadge}</td>
          <td class="py-3 px-4 border-b border-gray-200">${acoesHtml}</td>
        </tr>
      `;
    }).join('');
  }
}

// Função para atualizar estatísticas
function atualizarEstatisticas(pedidos) {
  // Função para normalizar status removendo acentos e espaços extras
  function normalizarStatus(str) {
    return (str || '')
      .toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }
  const totalAprovados = pedidos.filter(p => normalizarStatus(p.status) === 'aprovado').length;
  const emTransito = pedidos.filter(p => normalizarStatus(p.status) === 'em transito').length;
  // Atualizar contadores na interface
  const contadorAprovados = document.getElementById('contadorAprovados');
  const contadorEmTransito = document.getElementById('contadorEmTransito');
  if (contadorAprovados) contadorAprovados.textContent = totalAprovados;
  if (contadorEmTransito) contadorEmTransito.textContent = emTransito;
  const entregues = pedidos.filter(p => normalizarStatus(p.status) === 'entregue').length;
  let valorTotal = 0;
  pedidos.forEach(pedido => {
    if (pedido.valor_total && !isNaN(pedido.valor_total)) {
      valorTotal += Number(pedido.valor_total);
    }
  });
  const valorTotalEl = document.getElementById('valorTotalAprovados');
  if (valorTotalEl) valorTotalEl.textContent = formatarMoeda(valorTotal);
}

window.atualizarStatus = async function(id, status) {
  const feedback = document.getElementById('feedbackMsg');
  if (feedback) {
    feedback.classList.remove('hidden', 'text-green-600', 'text-red-600');
    feedback.textContent = 'Atualizando status...';
    feedback.classList.add('text-gray-600');
  }
  try {
    const resp = await fetch(`/api/pedidos/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    if (resp.ok) {
      if (feedback) {
        feedback.textContent = 'Status atualizado com sucesso!';
        feedback.classList.remove('text-gray-600', 'text-red-600');
        feedback.classList.add('text-green-600');
        setTimeout(() => feedback.classList.add('hidden'), 2000);
      }
      carregarAprovados();
    } else {
      throw new Error('Erro ao atualizar status');
    }
  } catch (e) {
    if (feedback) {
      feedback.textContent = 'Erro ao atualizar status.';
      feedback.classList.remove('text-gray-600', 'text-green-600');
      feedback.classList.add('text-red-600');
    }
  }
}

window.finalizarPedidoDirecto = async function(id) {
  if (!window.confirm('Tem certeza que deseja finalizar este pedido?')) {
    return;
  }
  const feedback = document.getElementById('feedbackMsg');
  if (feedback) {
    feedback.classList.remove('hidden', 'text-green-600', 'text-red-600');
    feedback.textContent = 'Finalizando pedido...';
    feedback.classList.add('text-gray-600');
  }
  try {
    const data_finalizado = new Date().toISOString();
    const resp = await fetch(`/api/pedidos/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'finalizado', data_finalizado })
    });
    if (resp.ok) {
      if (feedback) {
        feedback.textContent = 'Pedido finalizado com sucesso!';
        feedback.classList.remove('text-gray-600', 'text-red-600');
        feedback.classList.add('text-green-600');
        setTimeout(() => feedback.classList.add('hidden'), 2000);
      }
      carregarAprovados();
    } else {
      throw new Error('Erro ao finalizar pedido');
    }
  } catch (e) {
    if (feedback) {
      feedback.textContent = 'Erro ao finalizar pedido.';
      feedback.classList.remove('text-gray-600', 'text-green-600');
      feedback.classList.add('text-red-600');
    }
  }
}

window.restaurarPedidoParaPendente = async function(id) {
  if (!confirm('Tem certeza que deseja restaurar este pedido para "Aguardando Pagamento"?')) return;
  
  const feedback = document.getElementById('feedbackMsg');
  if (feedback) {
    feedback.classList.remove('hidden', 'text-green-600', 'text-red-600');
    feedback.textContent = 'Restaurando pedido...';
    feedback.classList.add('text-gray-600');
  }
  try {
    const resp = await fetch(`/api/pedidos/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'pendente', data_finalizado: null })
    });
    if (resp.ok) {
      if (feedback) {
        feedback.textContent = 'Pedido restaurado para aguardando pagamento com sucesso!';
        feedback.classList.remove('text-gray-600', 'text-red-600');
        feedback.classList.add('text-green-600');
        setTimeout(() => feedback.classList.add('hidden'), 3000);
      }
      carregarAprovados();
    } else {
      throw new Error('Erro ao restaurar pedido');
    }
  } catch (e) {
    if (feedback) {
      feedback.textContent = 'Erro ao restaurar pedido.';
      feedback.classList.remove('text-gray-600', 'text-green-600');
      feedback.classList.add('text-red-600');
    }
  }
}
