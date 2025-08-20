// financeiro.js - Dashboard financeiro Moovy Profissional
// Este script busca dados da API e preenche os cards do painel financeiro com métricas avançadas

async function fetchFinanceiro() {
  // Adapta para aceitar filtro de mês
  const mes = document.getElementById('filtro-mes')?.value;
  let url = '/api/financeiro';
  if (mes) url += `?mes=${mes}`;
  const res = await fetch(url);
  if (!res.ok) return null;
  return await res.json();
}

function formatBRL(valor) {
  return valor?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) || 'R$ 0,00';
}

function formatPercentual(valor) {
  return `${(valor || 0).toFixed(1)}%`;
}

async function preencherPainel() {
  const data = await fetchFinanceiro();
  if (!data) return;
  
  // Preencher opções do filtro de mês
  if (data.faturamentoMeses && document.getElementById('filtro-mes')) {
    const select = document.getElementById('filtro-mes');
    const meses = Object.keys(data.faturamentoMeses).sort().reverse();
    select.innerHTML = '<option value="">Todos os meses</option>' + meses.map(m => `<option value="${m}">${m}</option>`).join('');
    // Mantém seleção se já havia
    if (window.__mesSelecionado) select.value = window.__mesSelecionado;
  }

  // Métricas principais de receita
  document.getElementById('faturamento-total').textContent = formatBRL(data.faturamentoTotal);
  document.getElementById('pedidos-total').textContent = data.pedidosTotal || 0;
  document.getElementById('ticket-medio').textContent = formatBRL(data.ticketMedio);
  
  // Métricas com taxas PagBank (novas)
  // Detectar gateway dominante
  let gateway = 'Pagamento';
  if (data.vendasPorPagamento) {
    const tipos = Object.keys(data.vendasPorPagamento).map(t => t.toLowerCase());
    if (tipos.some(t => t.includes('mercado'))) gateway = 'Mercado Pago';
    else if (tipos.some(t => t.includes('pagbank'))) gateway = 'PagBank';
    else if (tipos.some(t => t.includes('pix'))) gateway = 'PIX';
    else if (tipos.some(t => t.includes('cartao') || t.includes('cartão'))) gateway = 'Cartão';
  }

  // Atualizar cards com nome do gateway
  if (document.getElementById('faturamento-liquido')) {
    document.getElementById('faturamento-liquido').textContent = formatBRL(data.faturamentoLiquido);
    const el = document.getElementById('faturamento-liquido').parentElement.querySelector('.text-xs');
    if (el) el.textContent = `Após taxas ${gateway}`;
  }
  if (document.getElementById('taxas-pagamento')) {
    document.getElementById('taxas-pagamento').textContent = formatBRL(data.taxasPagBank);
    const el = document.getElementById('taxas-pagamento').parentElement.querySelector('.text-xs');
    if (el) el.textContent = `Total de taxas ${gateway}`;
  }
  if (document.getElementById('ticket-medio-liquido')) {
    document.getElementById('ticket-medio-liquido').textContent = formatBRL(data.ticketMedioLiquido);
  }
  // Percentual de impacto das taxas
  if (document.getElementById('percentual-taxas')) {
    const percentualTaxas = data.faturamentoTotal > 0 ? (data.taxasPagBank / data.faturamentoTotal) * 100 : 0;
    document.getElementById('percentual-taxas').textContent = formatPercentual(percentualTaxas);
  }
  
  // Calcular taxa de conversão (simulada - você pode ajustar a lógica)
  const taxaConversao = data.pedidosTotal > 0 ? (data.pedidosFinalizados / data.pedidosTotal) * 100 : 0;
  document.getElementById('taxa-finalizacao').textContent = formatPercentual(taxaConversao);

  // Status dos pedidos
  document.getElementById('pedidos-finalizados').textContent = data.pedidosFinalizados || 0;
  document.getElementById('pedidos-pendentes').textContent = data.pedidosPendentes || 0;
  document.getElementById('pedidos-aguardando').textContent = data.pedidosAguardando || 0;
  
  // Taxa de finalização
  const taxaFinalizacao = data.pedidosTotal > 0 ? (data.pedidosFinalizados / data.pedidosTotal) * 100 : 0;
  document.getElementById('taxa-finalizacao').textContent = formatPercentual(taxaFinalizacao);

  // Análise financeira
  document.getElementById('lucro-bruto').textContent = formatBRL(data.lucroBruto);
  document.getElementById('lucro-liquido').textContent = formatBRL(data.lucroLiquido);
  
  // Lucro líquido real (após taxas PagBank)
  if (document.getElementById('lucro-liquido-real')) {
    document.getElementById('lucro-liquido-real').textContent = formatBRL(data.lucroLiquidoReal);
  }
  
  // Margem de lucro (baseada no faturamento bruto)
  const margemLucro = data.faturamentoTotal > 0 ? (data.lucroLiquido / data.faturamentoTotal) * 100 : 0;
  document.getElementById('margem-lucro').textContent = formatPercentual(margemLucro);
  
  // Margem de lucro real (após taxas)
  if (document.getElementById('margem-lucro-real')) {
    const margemLucroReal = data.faturamentoLiquido > 0 ? (data.lucroLiquidoReal / data.faturamentoLiquido) * 100 : 0;
    document.getElementById('margem-lucro-real').textContent = formatPercentual(margemLucroReal);
  }

  // Métricas de clientes
  document.getElementById('clientes-total').textContent = data.clientesTotal || 0;
  document.getElementById('clientes-ativos').textContent = data.clientesAtivos || 0;
  document.getElementById('novos-clientes').textContent = data.novosClientes || 0;
  
  // Valor médio por cliente (LTV estimado)
  const valorMedioCliente = data.clientesTotal > 0 ? data.faturamentoTotal / data.clientesTotal : 0;
  document.getElementById('valor-medio-cliente').textContent = formatBRL(valorMedioCliente);

  // Vendas por forma de pagamento com visual melhorado
  const vendasPagamento = document.getElementById('vendas-pagamento');
  if (vendasPagamento && data.vendasPorPagamento) {
    const totalVendas = Object.values(data.vendasPorPagamento).reduce((sum, valor) => sum + valor, 0);
    vendasPagamento.innerHTML = Object.entries(data.vendasPorPagamento).map(([tipo, valor]) => {
      const percentual = totalVendas > 0 ? (valor / totalVendas) * 100 : 0;
      return `
        <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
          <div class="flex items-center gap-3">
            <div class="w-4 h-4 rounded-full ${getCorPagamento(tipo)}"></div>
            <span class="font-semibold text-gray-700">${tipo}</span>
          </div>
          <div class="text-right">
            <div class="font-bold text-gray-900">${formatBRL(valor)}</div>
            <div class="text-xs text-gray-500">${percentual.toFixed(1)}%</div>
          </div>
        </div>
      `;
    }).join('');
  }

  // Vendas por gênero com visual melhorado
  const vendasGenero = document.getElementById('vendas-genero');
  if (vendasGenero && data.vendasPorGenero) {
    vendasGenero.innerHTML = Object.entries(data.vendasPorGenero).map(([genero, obj]) => {
      if (typeof obj === 'object' && obj !== null && 'valor' in obj && 'qtd' in obj) {
        return `
          <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div class="flex items-center gap-3">
              <div class="w-4 h-4 rounded-full ${getCorGenero(genero)}"></div>
              <span class="font-semibold text-gray-700">${genero}</span>
            </div>
            <div class="text-right">
              <div class="font-bold text-gray-900">${formatBRL(obj.valor)}</div>
              <div class="text-xs text-gray-500">${obj.qtd} vendas</div>
            </div>
          </div>
        `;
      } else {
        // Suporte legado caso backend ainda retorne só valor
        return `
          <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div class="flex items-center gap-3">
              <div class="w-4 h-4 rounded-full ${getCorGenero(genero)}"></div>
              <span class="font-semibold text-gray-700">${genero}</span>
            </div>
            <div class="text-right">
              <div class="font-bold text-gray-900">${formatBRL(obj)}</div>
            </div>
          </div>
        `;
      }
    }).join('');
  }

  // Atualizar indicadores de tendência (simulado)
  atualizarIndicadoresTendencia(data);
}

function getCorPagamento(tipo) {
  const cores = {
    'Pix': 'bg-green-500',
    'Cartão': 'bg-blue-500',
    'PagBank': 'bg-purple-500',
    'Dinheiro': 'bg-yellow-500'
  };
  return cores[tipo] || 'bg-gray-500';
}

function getCorGenero(genero) {
  const cores = {
    'Feminino': 'bg-pink-500',
    'Masculino': 'bg-blue-500',
    'Unissex': 'bg-purple-500',
    'Acessórios': 'bg-orange-500'
  };
  return cores[genero] || 'bg-gray-500';
}

function atualizarIndicadoresTendencia(data) {
  // Simulação de indicadores de tendência
  // Em um sistema real, você compararia com dados do período anterior
  
  const indicadores = [
    { id: 'faturamento-change', valor: 12.5, tipo: 'up' },
    { id: 'pedidos-change', valor: 8.3, tipo: 'up' },
    { id: 'ticket-change', valor: -2.1, tipo: 'down' },
    { id: 'conversao-change', valor: 5.7, tipo: 'up' }
  ];

  indicadores.forEach(indicador => {
    const elemento = document.getElementById(indicador.id);
    if (elemento) {
      const classe = indicador.tipo === 'up' ? 'trend-up' : indicador.tipo === 'down' ? 'trend-down' : 'trend-neutral';
      const icone = indicador.tipo === 'up' ? 
        '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />' :
        indicador.tipo === 'down' ?
        '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />' :
        '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4" />';
      
      elemento.className = `metric-change ${classe}`;
      elemento.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          ${icone}
        </svg>
        ${Math.abs(indicador.valor)}%
      `;
    }
  });
}

// Função para carregar dados de estoque com métricas avançadas
async function carregarDadosEstoque() {
  try {
    const response = await fetch('/api/produtos');
    if (!response.ok) {
      throw new Error('Erro ao carregar produtos');
    }
    const produtos = await response.json();
    
    let totalProdutos = 0;
    let estoqueNormal = 0;
    let estoqueBaixo = 0;
    let semEstoque = 0;
    let valorTotalEstoque = 0;
    
    produtos.forEach(produto => {
      totalProdutos++;
      
      // Calcular quantidade total do produto
      let quantidadeTotal = 0;
      try {
        let arr = produto.cores_tamanhos;
        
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
  // ...existing code...
        quantidadeTotal = 0;
      }
      
      // Classificar por categoria de estoque
      if (quantidadeTotal >= 10) {
        estoqueNormal++;
      } else if (quantidadeTotal > 0) {
        estoqueBaixo++;
      } else {
        semEstoque++;
      }
      
      // Calcular valor total em estoque
      const valorProduto = parseFloat(produto.valor) || 0;
      valorTotalEstoque += valorProduto * quantidadeTotal;
    });
    
    // Atualizar os cards
    document.getElementById('total-produtos').textContent = totalProdutos;
    document.getElementById('estoque-normal').textContent = estoqueNormal;
    document.getElementById('estoque-baixo').textContent = estoqueBaixo;
    document.getElementById('sem-estoque').textContent = semEstoque;
    document.getElementById('valor-estoque').textContent = formatBRL(valorTotalEstoque);
    
  } catch (error) {
    console.error('Erro ao carregar dados de estoque:', error);
    // Em caso de erro, mostrar zeros
    document.getElementById('total-produtos').textContent = '0';
    document.getElementById('estoque-normal').textContent = '0';
    document.getElementById('estoque-baixo').textContent = '0';
    document.getElementById('sem-estoque').textContent = '0';
    document.getElementById('valor-estoque').textContent = 'R$ 0,00';
  }
}

// Função para atualizar informações do período
function atualizarInfoPeriodo() {
  const select = document.getElementById('filtro-mes');
  const infoContainer = document.getElementById('periodo-info');
  
  if (select && infoContainer) {
    const mesSeleccionado = select.value;
    if (mesSeleccionado) {
      infoContainer.textContent = `Dados de ${mesSeleccionado}`;
      infoContainer.className = 'text-sm text-blue-600 px-3 py-2 bg-blue-100 rounded-lg';
    } else {
      infoContainer.textContent = 'Dados de todos os períodos';
      infoContainer.className = 'text-sm text-gray-500 px-3 py-2 bg-gray-100 rounded-lg';
    }
  }
}

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
  preencherPainel();
  carregarDadosEstoque();
  atualizarInfoPeriodo();
});

// Atualiza painel ao trocar o mês
document.addEventListener('DOMContentLoaded', () => {
  const select = document.getElementById('filtro-mes');
  if (select) {
    select.addEventListener('change', () => {
      window.__mesSelecionado = select.value;
      preencherPainel();
      atualizarInfoPeriodo();
      // Não recarregar estoque pois não depende do filtro de mês
      
      // Mostrar feedback visual
      const button = document.querySelector('button[onclick="window.location.reload()"]');
      if (button) {
        button.innerHTML = '<svg class="animate-spin h-4 w-4 mr-2" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>Atualizando...';
        setTimeout(() => {
          button.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>Atualizar Dados';
        }, 1000);
      }
    });
  }
});

// Função para exportar dados (futura implementação)
function exportarDados() {
  // Implementar exportação de relatórios em PDF/Excel
  // ...existing code...
}

// Função para comparar períodos (futura implementação)
function compararPeriodos() {
  // Implementar comparação entre períodos
  // ...existing code...
}
