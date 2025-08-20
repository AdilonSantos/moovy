// admin.js - Integração frontend-backend para painel admin Moovy Oficial

// Função para formatar moeda brasileira
function formatarMoeda(valor) {
  return valor?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) || 'R$ 0,00';
}

// Verificar autenticação em todas as páginas admin
function verificarAutenticacao() {
  if (!sessionStorage.getItem('adminToken')) {
    window.location.href = '/admin/login.html';
    return false;
  }
  return true;
}

// Função de logout global
function logout() {
  // Limpar dados do sessionStorage
  sessionStorage.removeItem('adminToken');
  sessionStorage.removeItem('adminUser');
  
  // Mostrar mensagem de confirmação

  
  // Redirecionar para a página de login
  window.location.href = '/admin/login.html';
}

// Verificar autenticação ao carregar qualquer página admin
document.addEventListener('DOMContentLoaded', function() {
  // Só verifica se não estiver na página de login
  if (!window.location.pathname.includes('login.html')) {
    verificarAutenticacao();
  }
});

// Listar produtos
async function carregarProdutos() {
  const res = await fetch('/api/produtos');
  let produtos = await res.json();
  // Filtros
  const filtroNome = document.getElementById('filtroNome')?.value?.toLowerCase() || '';
  const filtroCategoria = document.getElementById('filtroCategoria')?.value?.toLowerCase() || '';
  const filtroGenero = document.getElementById('filtroGenero')?.value || '';
  const filtroEstoque = document.getElementById('filtroEstoque')?.value || '';
  if (filtroNome) {
    produtos = produtos.filter(p => p.nome && p.nome.toLowerCase().includes(filtroNome));
  }
  if (filtroCategoria) {
    produtos = produtos.filter(p => p.categoria && p.categoria.toLowerCase().includes(filtroCategoria));
  }
  if (filtroGenero) {
    produtos = produtos.filter(p => p.genero === filtroGenero);
  }
  
  // Filtro de estoque
  if (filtroEstoque && filtroEstoque !== '') {
    produtos = produtos.filter(p => {
      // Calcular quantidade total do produto
      let quantidadeTotal = 0;
      try {
        let arr = p.cores_tamanhos;
        
        // Se é string vazia ou null, sem estoque
        if (!arr || arr.trim() === '') {
          quantidadeTotal = 0;
        } else if (typeof arr === 'string') {
          // Tentar diferentes formatos de parsing
          if (arr.trim().startsWith('[')) {
            // Formato JSON
            arr = JSON.parse(arr);
            if (Array.isArray(arr) && arr.length > 0) {
              quantidadeTotal = arr.reduce((sum, v) => {
                let qtdNum = parseInt(v.qtd || v.quantidade || 0);
                return sum + (isNaN(qtdNum) ? 0 : qtdNum);
              }, 0);
            }
          } else if (arr.includes(' / ')) {
            // Formato separado por " / " (ex: "Azul P 2 / Amarelo M 1")
            const items = arr.split(' / ');
            quantidadeTotal = items.reduce((sum, item) => {
              const parts = item.trim().split(' ');
              if (parts.length >= 3) {
                const qtdNum = parseInt(parts[parts.length - 1]); // Último elemento é a quantidade
                return sum + (isNaN(qtdNum) ? 0 : qtdNum);
              }
              return sum;
            }, 0);
          } else {
            // Formato simples (ex: "Vermelho M 3")
            const parts = arr.trim().split(' ');
            if (parts.length >= 3) {
              const qtdNum = parseInt(parts[parts.length - 1]); // Último elemento é a quantidade
              quantidadeTotal = isNaN(qtdNum) ? 0 : qtdNum;
            }
          }
        } else if (Array.isArray(arr) && arr.length > 0) {
          // Se já é array
          quantidadeTotal = arr.reduce((sum, v) => {
            let qtdNum = parseInt(v.qtd || v.quantidade || 0);
            return sum + (isNaN(qtdNum) ? 0 : qtdNum);
          }, 0);
        }
      } catch (error) {

        quantidadeTotal = 0;
      }
      
      // Aplicar filtro baseado na seleção
      switch (filtroEstoque) {
        case 'normal':
          return quantidadeTotal >= 10;
        case 'baixo':
          return quantidadeTotal > 0 && quantidadeTotal <= 9;
        case 'sem':
          return quantidadeTotal === 0;
        default:
          return true;
      }
    });
  }
  const listaProdutos = document.getElementById('produtosLista');
  if (listaProdutos) {
    if (produtos.length === 0) {
      listaProdutos.innerHTML = `
        <div class="col-span-full text-center py-16">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-24 w-24 mx-auto text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
          <h3 class="text-xl font-semibold text-gray-500 mb-2">Nenhum produto encontrado</h3>
          <p class="text-gray-400">Tente ajustar os filtros ou adicione um novo produto</p>
        </div>
      `;
      return;
    }
    
    listaProdutos.innerHTML = produtos.map(produto => {
      const imgSrc = produto.imagem ? `/imagem/${produto.imagem}` : '/imagem/Logomarca.jpeg';
      
      // Exibir variações de cor/tamanho/quantidade assumindo sempre array
      let variacoes = '';
      let quantidadeTotal = 0;
      const arr = Array.isArray(produto.cores_tamanhos) ? produto.cores_tamanhos : [];
      if (arr.length > 0) {
        variacoes = arr.map(v => `${v.cor || v.color} ${v.tamanho || v.size} (${v.qtd || v.quantidade || 0})`).join(', ');
        quantidadeTotal = arr.reduce((sum, v) => {
          let qtdNum = parseInt(v.qtd || v.quantidade || 0);
          return sum + (isNaN(qtdNum) ? 0 : qtdNum);
        }, 0);
      } else {
        variacoes = 'Sem variações';
        quantidadeTotal = 0;
      }

      // Badge de destaque
      const destaqueHtml = produto.destaque ? 
        `<div class="badge bg-gradient-to-r from-yellow-500 to-amber-500 absolute top-3 right-3">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3 inline mr-1" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
          </svg>
          Destaque
        </div>` : '';

      // Badge de gênero
      const generoColor = produto.genero === 'Feminino' ? 'from-pink-500 to-rose-500' :
                         produto.genero === 'Masculino' ? 'from-blue-500 to-indigo-500' :
                         'from-purple-500 to-violet-500';

      // Status de estoque
      const estoqueStatus = quantidadeTotal >= 10 ? 
        { color: 'text-green-600', text: 'Em estoque', icon: 'M9 12l2 2 4-4' } :
        quantidadeTotal > 0 ?
        { color: 'text-yellow-600', text: 'Estoque baixo', icon: 'M12 9v2m0 4h.01' } :
        { color: 'text-red-600', text: 'Sem estoque', icon: 'M6 18L18 6M6 6l12 12' };

      return `
        <div class="product-card bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden relative group">
          ${destaqueHtml}
          
          <!-- Imagem do Produto -->
          <div class="aspect-square bg-gray-50 overflow-hidden relative">
            <img src="${imgSrc}" alt="${produto.nome}" 
                 class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
                 onerror="this.src='/imagem/Logomarca.jpeg'">
            <div class="absolute bottom-3 left-3">
              <div class="badge bg-gradient-to-r ${generoColor}">${produto.genero}</div>
            </div>
          </div>

          <!-- Conteúdo do Card -->
          <div class="p-6">
            <!-- Título e Categoria -->
            <div class="mb-4">
              <h3 class="font-bold text-lg text-gray-900 mb-1 line-clamp-2">${produto.nome}</h3>
              <p class="text-sm text-gray-500 uppercase tracking-wide font-semibold">${produto.categoria}</p>
            </div>

            <!-- Preços -->
            <div class="mb-4">
              <div class="flex items-center justify-between mb-2">
                <span class="text-2xl font-black text-primary">${formatarMoeda(produto.valor)}</span>
                ${produto.valorCompra ? 
                  `<span class="text-sm text-gray-500">Custo: ${formatarMoeda(Number(produto.valorCompra))}</span>` : 
                  ''}
              </div>
              ${produto.valorCompra ? 
                `<div class="text-xs text-green-600 font-semibold">
                  Margem: ${(((produto.valor - produto.valorCompra) / produto.valorCompra) * 100).toFixed(1)}%
                </div>` : 
                ''}
            </div>

            <!-- Status do Estoque -->
            <div class="mb-4">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 ${estoqueStatus.color}" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="${estoqueStatus.icon}" />
                  </svg>
                  <span class="text-sm font-medium ${estoqueStatus.color}">${estoqueStatus.text}</span>
                </div>
                <span class="text-sm font-bold text-gray-700">${quantidadeTotal} unidades</span>
              </div>
            </div>

            <!-- Variações -->
            <div class="mb-6">
              <p class="text-xs text-gray-600 mb-1 font-medium">Variações disponíveis:</p>
              <p class="text-xs text-gray-800 bg-gray-50 p-2 rounded-lg">${variacoes}</p>
            </div>

            <!-- Ações -->
            <div class="flex gap-3">
              <button class="editar-produto flex-1 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white py-2.5 px-4 rounded-xl font-semibold text-sm transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105" 
                      data-id="${produto.id}" title="Editar produto">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 inline mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Editar
              </button>
              
              <button class="excluir-produto bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white py-2.5 px-4 rounded-xl font-semibold text-sm transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105" 
                      data-id="${produto.id}" title="Excluir produto">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }
  
  // Reconfigurar event listeners após renderização
  configurarEventListeners();
}

// Função para configurar event listeners
function configurarEventListeners() {
  const lista = document.getElementById('produtosLista');
  if (lista) {
    // Botões de excluir
    lista.querySelectorAll('.excluir-produto').forEach(btn => {
      btn.onclick = async (e) => {
        e.preventDefault();
        if (confirm('Tem certeza que deseja excluir este produto?')) {
          const id = btn.getAttribute('data-id');
          const res = await fetch(`/api/produtos/${id}`, { method: 'DELETE' });
          const resp = await res.json();
          if (resp.success) {

            carregarProdutos();
          } else {

          }
        }
      };
    });
    
    // Botões de editar
    lista.querySelectorAll('.editar-produto').forEach(btn => {
      btn.onclick = (e) => {
        e.preventDefault();
        const id = btn.getAttribute('data-id');
        window.location.href = `/admin/novo-produto.html?id=${id}`;
      };
    });
  }
}

// Função para limpar filtros
function limparFiltros() {
  document.getElementById('filtroNome').value = '';
  document.getElementById('filtroCategoria').value = '';
  document.getElementById('filtroGenero').value = '';
  document.getElementById('filtroEstoque').value = '';
  carregarProdutos();
}

// Filtros dinâmicos para produtos
if (document.getElementById('filtroNome')) {
  // Text inputs usam 'input' event
  ['filtroNome', 'filtroCategoria'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', carregarProdutos);
  });
  
  // Select inputs usam 'change' event
  ['filtroGenero', 'filtroEstoque'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('change', carregarProdutos);
  });
  
  // Aplicar filtros baseados em parâmetros URL
  function aplicarFiltrosURL() {
    const urlParams = new URLSearchParams(window.location.search);
    const filtroParam = urlParams.get('filtro');
    
    if (filtroParam) {
      const filtroEstoque = document.getElementById('filtroEstoque');
      if (filtroEstoque && (filtroParam === 'baixo' || filtroParam === 'sem' || filtroParam === 'normal')) {
        filtroEstoque.value = filtroParam;
        carregarProdutos();
      }
    }
  }
  
  // Aplicar filtros URL quando a página carregar
  document.addEventListener('DOMContentLoaded', aplicarFiltrosURL);
}

// Listar pedidos
async function carregarPedidos() {
  const res = await fetch('/api/pedidos');
  let pedidos = await res.json();
  // Exibir apenas pedidos com status "pendente" (aguardando aprovação)
  // Não mostrar pedidos que já foram aprovados, em trânsito, entregues ou finalizados
}


window.aprovarPedido = async function(id) {
  if (confirm(`Aprovar o pedido (${id})?`)) {
    await fetch(`/api/pedidos/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'aprovado' })
    });
    carregarPedidos();
  }
}

// Função para finalizar pedido (status finalizado e data_finalizado)
window.finalizarPedido = async function(id) {
  await fetch(`/api/pedidos/${id}/status`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'finalizado', data_finalizado: new Date().toISOString() })
  });
  carregarPedidos();
}

// Excluir pedido ao cancelar
window.cancelarPedido = async function(id) {
  if (confirm('Tem certeza que deseja cancelar e excluir este pedido?')) {
    const res = await fetch(`/api/pedidos/${id}`, { method: 'DELETE' });
    const resp = await res.json();
    if (resp.success) {
      // ...existing code...
      carregarPedidos();
    } else {
      // ...existing code...
    }
  }
}

// Listar clientes
async function carregarClientes() {
  const res = await fetch('/api/clientes');
  const clientes = await res.json();
  // ...existing code...
  const lista = document.getElementById('clientesLista');
  // Filtros
  const filtroNome = document.getElementById('filtro-nome')?.value?.toLowerCase() || '';
  const filtroEmail = document.getElementById('filtro-email')?.value?.toLowerCase() || '';
  const filtroTelefone = document.getElementById('filtro-telefone')?.value?.toLowerCase() || '';
  let filtrados = clientes.filter(cliente => {
    const nome = (cliente.nome || '').toLowerCase();
    const email = (cliente.email || '').toLowerCase();
    const telefone = (cliente.telefone || '').toLowerCase();
    return (
      (!filtroNome || nome.includes(filtroNome)) &&
      (!filtroEmail || email.includes(filtroEmail)) &&
      (!filtroTelefone || telefone.includes(filtroTelefone))
    );
  });
  // ...existing code...
  if (lista) {
    // Atualizar contador de clientes
    const totalClientes = document.getElementById('totalClientes');
    if (totalClientes) {
      totalClientes.textContent = filtrados.length;
    }

    // Mostrar/esconder estado vazio
    const estadoVazio = document.getElementById('estadoVazio');
    if (filtrados.length === 0) {
      lista.innerHTML = '';
      if (estadoVazio) estadoVazio.classList.remove('hidden');
    } else {
      if (estadoVazio) estadoVazio.classList.add('hidden');
      
      lista.innerHTML = filtrados.map(cliente => {
      // Montar endereço completo usando todas as informações disponíveis
      let enderecoCompleto = '';
      
      // Primeiro tenta usar rua + numero (formato novo)
      const enderecoPrincipal = [cliente.rua, cliente.numero].filter(parte => parte && parte.toString().trim() !== '');
      
      // Outras partes do endereço
      const outrasPartes = [
        cliente.complemento,
        cliente.bairro, 
        cliente.cidade,
        cliente.estado || cliente.uf,
        cliente.cep
      ].filter(parte => parte && parte.toString().trim() !== '');
      
      // Se tem rua/numero, usa eles
      if (enderecoPrincipal.length > 0) {
        enderecoCompleto = [...enderecoPrincipal, ...outrasPartes].join(', ');
      }
      // Se não tem rua/numero mas tem a coluna endereco antiga
      else if (cliente.endereco && cliente.endereco.trim() !== '') {
        enderecoCompleto = [cliente.endereco, ...outrasPartes].join(', ');
      }
      // Se não tem rua/numero nem endereco, mas tem outras partes
      else if (outrasPartes.length > 0) {
        enderecoCompleto = outrasPartes.join(', ');
      }
      // Se não tem nada
      else {
        enderecoCompleto = 'Endereço não informado';
      }
      return `
        <tr class="client-row">
          <td class="py-4 px-6 border-b border-gray-200">
            <span class="badge badge-primary">#${cliente.id}</span>
          </td>
          <td class="py-4 px-6 border-b border-gray-200">
            <div class="flex items-center">
              <div class="bg-gradient-to-br from-secondary to-accent rounded-full w-10 h-10 flex items-center justify-center text-white font-bold text-sm mr-3">
                ${cliente.nome ? cliente.nome.charAt(0).toUpperCase() : '?'}
              </div>
              <div>
                <div class="font-semibold text-gray-900">${cliente.nome}</div>
              </div>
            </div>
          </td>
          <td class="py-4 px-6 border-b border-gray-200">
            <div class="text-gray-900">${cliente.email}</div>
          </td>
          <td class="py-4 px-6 border-b border-gray-200">
            <div class="text-gray-900">${cliente.telefone || '-'}</div>
          </td>
          <td class="py-4 px-6 border-b border-gray-200">
            <div class="text-gray-700 max-w-xs truncate" title="${enderecoCompleto}">
              ${enderecoCompleto}
            </div>
          </td>
          <td class="py-4 px-6 border-b border-gray-200 text-center">
            <button type="button" data-id="${cliente.id}" class="btn-deletar-cliente bg-red-100 hover:bg-red-200 text-red-600 hover:text-red-800 p-2 rounded-lg transition-all" title="Deletar cliente">
              <svg xmlns='http://www.w3.org/2000/svg' class='h-4 w-4' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
                <path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16'/>
              </svg>
            </button>
          </td>
        </tr>
      `;
    }).join('');
    
    // Delegação de evento para ícone deletar funcionar após renderização
    lista.querySelectorAll('.btn-deletar-cliente').forEach(btn => {
      btn.onclick = async function(e) {
        e.preventDefault();
        const id = btn.getAttribute('data-id');
        if (confirm('Tem certeza que deseja deletar este cliente?')) {
          const res = await fetch(`/api/clientes/${id}`, { method: 'DELETE' });
          const resp = await res.json();
          if (resp.success) {

            carregarClientes();
          } else {

          }
        }
      };
    });
    }
  }
  
  // Configurar filtros (apenas uma vez)
  if (!window.filtrosConfigurados) {
    const filtroNome = document.getElementById('filtro-nome');
    const filtroEmail = document.getElementById('filtro-email');
    const filtroTelefone = document.getElementById('filtro-telefone');
    const limparFiltros = document.getElementById('limpar-filtros');
    
    if (filtroNome) filtroNome.addEventListener('input', carregarClientes);
    if (filtroEmail) filtroEmail.addEventListener('input', carregarClientes);
    if (filtroTelefone) filtroTelefone.addEventListener('input', carregarClientes);
    if (limparFiltros) {
      limparFiltros.addEventListener('click', () => {
        if (filtroNome) filtroNome.value = '';
        if (filtroEmail) filtroEmail.value = '';
        if (filtroTelefone) filtroTelefone.value = '';
        carregarClientes();
      });
    }
    window.filtrosConfigurados = true;
  }
}

// Carregar dados ao abrir as páginas
window.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('produtosLista')) carregarProdutos();
  if (document.getElementById('pedidosLista')) carregarPedidos();
  if (document.getElementById('clientesLista')) carregarClientes();

  // Botão de atualizar parcelas
  const btnAtualizarParcelas = document.getElementById('atualizar-parcelas-btn');
  if (btnAtualizarParcelas) {
    btnAtualizarParcelas.addEventListener('click', async () => {
      btnAtualizarParcelas.disabled = true;
      btnAtualizarParcelas.innerHTML = `<svg class='animate-spin h-5 w-5 mr-2 text-white inline' xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24'><circle class='opacity-25' cx='12' cy='12' r='10' stroke='currentColor' stroke-width='4'></circle><path class='opacity-75' fill='currentColor' d='M4 12a8 8 0 018-8v8z'></path></svg> Atualizando...`;
      try {
        // Chame um endpoint backend que executa o script de atualização
        const res = await fetch('/api/atualizar-parcelas', { method: 'POST' });
        const data = await res.json();
        if (data.success) {
          // ...existing code...
          carregarProdutos();
        } else {
          // ...existing code...
        }
      } catch (err) {
  // ...existing code...
      }
      btnAtualizarParcelas.disabled = false;
      btnAtualizarParcelas.innerHTML = `<svg xmlns=\"http://www.w3.org/2000/svg\" class=\"h-5 w-5\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\"><path stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\" d=\"M4 4v5h.582a1 1 0 01.894.553l2.382 4.764A2 2 0 0010.618 16H19a1 1 0 100-2h-8.382l-2.382-4.764A2 2 0 006.382 8H4V4z\" /><path stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\" d=\"M20 20H4\" /></svg> Atualizar Parcelas`;
    });
  }
});
