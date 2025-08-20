// finalizados.js - Página de pedidos finalizados

// Função para formatar moeda brasileira
function formatarMoeda(valor) {
  return valor?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) || 'R$ 0,00';
}

document.addEventListener('DOMContentLoaded', () => {
  // Verificação de autenticação
  
  // Verificar se está autenticado
  const adminToken = document.cookie.split(';').find(cookie => cookie.trim().startsWith('admin_token='));
  // Token verificado
  
  carregarFinalizados();
});

async function carregarFinalizados() {
  try {
    // Requisição à API
    
    const res = await fetch('/api/pedidos?status=finalizado', {
      credentials: 'include'
    });
    
    // Verificação de status
    
    if (res.status === 401) {
      // Redirecionamento por falta de autenticação
      // Mostrar mensagem de erro antes de redirecionar
      const feedbackMsg = document.getElementById('feedbackMsg');
      if (feedbackMsg) {
        feedbackMsg.classList.remove('hidden');
        feedbackMsg.textContent = 'Você precisa fazer login como administrador. Redirecionando...';
        feedbackMsg.classList.add('text-red-600', 'bg-red-50');
      }
      setTimeout(() => {
        window.location.href = '/admin/login.html';
      }, 2000);
      return;
    }
    
    let pedidos = await res.json();
    
    // Pedidos carregados
    
    // Filtrar apenas pedidos finalizados
    pedidos = pedidos.filter(p => p.status === 'finalizado');
    
    // Pedidos finalizados processados
    
    const lista = document.getElementById('finalizadosLista');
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
          produtos = JSON.parse(pedido.produtos || '[]'); 
        } catch (e) {
          console.error('Erro ao parsear produtos:', e);
        }
        
        const produtosHtml = Array.isArray(produtos) && produtos.length > 0
          ? `<div class="product-list">` + produtos.map(prod => {
              const imgSrc = prod.imagem ? `/imagem/${prod.imagem}` : '/imagem/Logomarca.jpeg';
              return `
                <div class="product-item">
                  <img src="${imgSrc}" alt="${prod.nome || 'Produto'}" class="w-8 h-8 object-cover rounded shadow border border-gray-200" onerror="this.src='/imagem/Logomarca.jpeg'">
                  <div class="flex-1 min-w-0">
                    <div class="font-semibold text-gray-900 text-sm truncate">${prod.nome || 'Produto'}</div>
                    <div class="text-xs text-gray-500">
                      ${prod.corSelecionada || '-'} • ${prod.tamanhoSelecionado || '-'} • Qtd: ${prod.qtd || 0}
                    </div>
                    <div class="text-xs font-semibold text-green-600">${formatarMoeda(prod.valor || 0)}</div>
                  </div>
                </div>
              `;
            }).join('') + `</div>`
          : `<span class='text-gray-400 text-sm'>Sem produtos</span>`;
        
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
            const enderecoEntrega = JSON.parse(pedido.endereco_entrega);
            const partes = [
              enderecoEntrega.rua,
              enderecoEntrega.numero,
              enderecoEntrega.complemento,
              enderecoEntrega.bairro,
              enderecoEntrega.cidade,
              enderecoEntrega.uf,
              enderecoEntrega.cep
            ].filter(parte => parte && parte.toString().trim() !== '');
            enderecoTexto = partes.join(', ');
          } catch {
            enderecoTexto = pedido.endereco_entrega;
          }
        } else {
          enderecoTexto = pedido.cliente_endereco || '-';
        }
        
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
            let qtdNum = parseInt(prod.qtd) || 0;
            return sum + qtdNum;
          }, 0);
        }
        
        // Data de finalização
        let dataFinalizacao = '-';
        if (pedido.data_finalizado) {
          const dataObj = new Date(pedido.data_finalizado);
          dataFinalizacao = dataObj.toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
          });
        }
        
        // Status badge
        const statusBadge = `<span class="badge badge-finalizado">Finalizado</span>`;
        
        // Valor total calculado
        let valorTotal = 0;
        if (Array.isArray(produtos)) {
          valorTotal = produtos.reduce((sum, prod) => {
            let qtdNum = parseInt(prod.qtd) || 0;
            let valorNum = parseFloat(prod.valor) || 0;
            return sum + (qtdNum * valorNum);
          }, 0);
        }
        
        return `
          <tr class="order-row">
            <td class="py-3 px-4 border-b border-gray-200">
              <span class="badge badge-primary">#${pedido.id}</span>
            </td>
            <td class="py-3 px-4 border-b border-gray-200">${clienteHtml}</td>
            <td class="py-3 px-4 border-b border-gray-200">${enderecoHtml}</td>
            <td class="py-3 px-4 border-b border-gray-200">${produtosHtml}</td>
            <td class="py-3 px-4 border-b border-gray-200">
              <div class="text-center">
                <span class="inline-flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 text-gray-800 font-bold text-sm">
                  ${quantidadeTotal}
                </span>
              </div>
            </td>
            <td class="py-3 px-4 border-b border-gray-200">
              <div class="text-lg font-bold text-green-600">${formatarMoeda(valorTotal)}</div>
            </td>
            <td class="py-3 px-4 border-b border-gray-200">
              <div class="text-sm text-gray-900">${dataFinalizacao}</div>
            </td>
            <td class="py-3 px-4 border-b border-gray-200">${statusBadge}</td>
            <td class="py-3 px-4 border-b border-gray-200">
              <div class="action-buttons">
                <button onclick="restaurarPedido(${pedido.id})" class="btn-restore" title="Restaurar pedido para aprovados">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </button>
                <button onclick="deletarPedido(${pedido.id})" class="btn-delete" title="Deletar pedido">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </td>
          </tr>
        `;
      }).join('');
    }
  } catch (error) {
    console.error('Erro ao carregar pedidos finalizados:', error);
    const feedbackMsg = document.getElementById('feedbackMsg');
    if (feedbackMsg) {
      feedbackMsg.classList.remove('hidden');
      feedbackMsg.textContent = 'Erro ao carregar pedidos finalizados.';
      feedbackMsg.classList.add('text-red-600', 'bg-red-50');
    }
  }
}

// Função para restaurar pedido
window.restaurarPedido = async function restaurarPedido(id) {
  if (!confirm('Tem certeza que deseja restaurar este pedido para a lista de aprovados?')) {
    return;
  }
  
  const feedback = document.getElementById('feedbackMsg');
  if (feedback) {
    feedback.classList.remove('hidden', 'text-green-600', 'text-red-600');
    feedback.textContent = 'Restaurando pedido...';
    feedback.classList.add('text-blue-600', 'bg-blue-50');
  }
  
  try {
    const response = await fetch(`/api/pedidos/${id}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      credentials: 'include',
      body: JSON.stringify({ 
        status: 'aprovado',
        data_finalizado: null 
      })
    });
    
    if (response.ok) {
      if (feedback) {
        feedback.textContent = 'Pedido restaurado com sucesso!';
        feedback.classList.remove('text-blue-600', 'bg-blue-50');
        feedback.classList.add('text-green-600', 'bg-green-50');
        setTimeout(() => feedback.classList.add('hidden'), 3000);
      }
      carregarFinalizados();
    } else {
      throw new Error('Erro ao restaurar pedido');
    }
  } catch (error) {
    console.error('Erro ao restaurar pedido:', error);
    if (feedback) {
      feedback.textContent = 'Erro ao restaurar pedido.';
      feedback.classList.remove('text-blue-600', 'bg-blue-50');
      feedback.classList.add('text-red-600', 'bg-red-50');
    }
  }
}

// Função para deletar pedido
window.deletarPedido = async function deletarPedido(id) {
  if (!confirm('Tem certeza que deseja deletar este pedido? Esta ação não pode ser desfeita.')) {
    return;
  }
  
  const feedback = document.getElementById('feedbackMsg');
  if (feedback) {
    feedback.classList.remove('hidden', 'text-green-600', 'text-red-600');
    feedback.textContent = 'Deletando pedido...';
    feedback.classList.add('text-blue-600', 'bg-blue-50');
  }
  
  try {
    const response = await fetch(`/api/pedidos/${id}`, {
      method: 'DELETE',
      credentials: 'include'
    });
    
    if (response.ok) {
      if (feedback) {
        feedback.textContent = 'Pedido deletado com sucesso!';
        feedback.classList.remove('text-blue-600', 'bg-blue-50');
        feedback.classList.add('text-green-600', 'bg-green-50');
        setTimeout(() => feedback.classList.add('hidden'), 3000);
      }
      carregarFinalizados();
    } else {
      throw new Error('Erro ao deletar pedido');
    }
  } catch (error) {
    console.error('Erro ao deletar pedido:', error);
    if (feedback) {
      feedback.textContent = 'Erro ao deletar pedido.';
      feedback.classList.remove('text-blue-600', 'bg-blue-50');
      feedback.classList.add('text-red-600', 'bg-red-50');
    }
  }
}
