// produto.js - Renderização dinâmica da página de detalhes do produto
// Controle global para timeout do aviso
let avisoCorTamTimeout = null;

// Importar funções de formatação
import * as api from './api.js';

// Utilitário para buscar parâmetros da URL
function getQueryParam(name) {
  const url = new URL(window.location.href);
  return url.searchParams.get(name);
}

async function carregarProduto() {
  const id = getQueryParam('id');
  if (!id) {
    document.getElementById('produto-container').innerHTML = '<div class="text-red-600 font-bold text-lg">Produto não encontrado.</div>';
    return;
  }
  // Buscar produto da API
  let produto;
  try {
    const res = await fetch(`/api/produtos/${id}`);
    if (!res.ok) throw new Error('Produto não encontrado');
    produto = await res.json();
  } catch {
    document.getElementById('produto-container').innerHTML = '<div class="text-red-600 font-bold text-lg">Produto não encontrado.</div>';
    return;
  }
  // Se produto.cores_tamanhos vier como string, tenta converter
  if (typeof produto.cores_tamanhos === 'string') {
    let arr = produto.cores_tamanhos;
    try {
      if (arr.trim().startsWith('[')) {
        arr = JSON.parse(arr);
      } else if (arr.includes(' ')) {
        // Exemplo: "Azul P 2 / Azul M 2"
        arr = arr.split(' / ').map(item => {
          const [cor, tamanho, qtd] = item.trim().split(' ');
          return { cor, tamanho, qtd: qtd ? Number(qtd) : 1 };
        });
      } else {
        arr = [];
      }
    } catch { arr = []; }
    produto.cores_tamanhos = arr;
  }
  // Renderizar detalhes do produto
  const imgSrc = produto.imagem ? `/imagem/${produto.imagem}` : '/imagem/Logomarca.jpeg';
  const preco = api.formatarMoeda(produto.valor);
  const precoParcelado = api.formatarMoedaParcelas(produto.valor, produto.parcelas);
  const categorias = produto.categoria || '-';
  const descricao = produto.descricao || '';

  let botoes = '';
  if (produto.cores_tamanhos && Array.isArray(produto.cores_tamanhos) && produto.cores_tamanhos.length > 0) {
    // Agrupar por cor
    const corHexMap = { Azul: '#2563eb', Preto: '#222', Branco: '#fff', Rosa: '#e11d48', Verde: '#22c55e', Amarelo: '#facc15', Vermelho: '#ef4444', Roxo: '#a21caf', Laranja: '#f59e42', Cinza: '#6b7280' };
    // Normalizar para [{cor, corHex, tamanhos: ["P", ...]}]
    let coresAgrupadas = {};
    produto.cores_tamanhos.forEach(corObj => {
      let cor = corObj.cor;
      let corHex = corObj.corHex || corHexMap[cor] || '#e5e7eb';
      if (!coresAgrupadas[cor]) {
        coresAgrupadas[cor] = { cor, corHex, tamanhos: [] };
      }
      // Se for array de tamanhos, cada tam pode ter qtd diferente (ex: [{cor, tamanhos: [{tamanho, qtd}]}])
      if (Array.isArray(corObj.tamanhos) && corObj.tamanhos.length > 0) {
        corObj.tamanhos.forEach(tamObj => {
          // Suporta tanto string quanto objeto {tamanho, qtd}
          if (typeof tamObj === 'object' && tamObj.qtd !== undefined) {
            if (Number(tamObj.qtd) > 0) coresAgrupadas[cor].tamanhos.push(tamObj.tamanho);
          } else if (typeof tamObj === 'string') {
            // Se não tem qtd, assume disponível
            coresAgrupadas[cor].tamanhos.push(tamObj);
          }
        });
      } else if (corObj.tamanho) {
        // Só adiciona se qtd > 0
        if (corObj.qtd === undefined || Number(corObj.qtd) > 0) {
          coresAgrupadas[cor].tamanhos.push(corObj.tamanho);
        }
      }
    });
    // Renderizar cada cor em uma linha
    Object.values(coresAgrupadas).forEach(({ cor, corHex, tamanhos }) => {
      if (tamanhos.length > 0) {
        botoes += `<div class="flex flex-row flex-wrap gap-1 lg:gap-2 mb-1 items-center justify-center">`;
        botoes += `<span class="block w-5 h-5 rounded-full border-2 border-gray-300 mr-2" style="background:${corHex};" title="${cor}"></span>`;
        tamanhos.forEach(tamanho => {
          botoes += `<button type="button" class="btn-cor-tam flex items-center gap-2" data-cor="${cor}" data-tamanho="${tamanho}" data-produto="${produto.id}" title="${cor} ${tamanho}">
            <span class="font-semibold">${tamanho}</span>
            <span class="icone-check hidden">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M4 8l3 3 5-5" stroke="#22c55e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </span>
          </button>`;
        });
        botoes += `</div>`;
      }
    });
  } else {
    botoes = '<span class="text-xs text-gray-400">Produto sem variações de cor ou tamanho disponíveis.</span>';
  }
  // Renderizar carrossel de imagens
  let imagens = Array.isArray(produto.imagens) && produto.imagens.length > 0 ? produto.imagens : (produto.imagem ? [produto.imagem] : []);
  if (imagens.length === 0) imagens = ['/imagem/Logomarca.jpeg'];
  let carrossel = `
    <div class="relative w-full flex flex-col items-center justify-center">
      <div id="carousel-imagens" class="w-full overflow-hidden rounded-2xl shadow-lg relative">
        ${imagens.map((img, idx) => `
          <img src="/imagem/${img}" alt="${produto.nome}" class="carousel-img w-full h-[440px] min-h-[440px] min-w-[180px] object-cover transition-all duration-500 ${idx === 0 ? '' : 'hidden'}" data-idx="${idx}" onerror="this.src='/imagem/Logomarca.jpeg'">
        `).join('')}
        <button type="button" id="carousel-prev" class="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-secondary/80 text-primary hover:text-white rounded-full p-2 shadow-md z-10 transition-all duration-200"><svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" /></svg></button>
        <button type="button" id="carousel-next" class="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-secondary/80 text-primary hover:text-white rounded-full p-2 shadow-md z-10 transition-all duration-200"><svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" /></svg></button>
      </div>
      <div class="flex gap-2 justify-center mt-2">
        ${imagens.map((_, idx) => `<button type="button" class="carousel-indicator w-3 h-3 rounded-full ${idx === 0 ? 'bg-secondary' : 'bg-gray-300'}" data-idx="${idx}"></button>`).join('')}
      </div>
    </div>
  `;
  document.getElementById('produto-container').innerHTML = `
  <div class="flex flex-col h-full w-full">
      <!-- Mensagem de erro -->
      <div id="msg-erro-cor-tam" class="hidden mb-2 p-2 bg-red-100 border border-red-400 text-red-700 rounded-lg shadow-lg animate-pulse"></div>
      <!-- Conteúdo principal -->
      <div class="flex flex-col lg:flex-row flex-1 overflow-hidden">
        <!-- Seção da Imagem Ultra-moderna -->
        <div class="produto-img flex-1 flex flex-col items-center justify-center p-4 lg:p-6 min-h-[320px] min-w-[220px]">
          <div class="relative group w-full h-full flex flex-col items-center justify-center">
            ${carrossel}
          </div>
        </div>

        <!-- Seção de Informações Ultra-moderna -->
        <div class="produto-info flex-1 p-4 lg:p-6">
          <div class="h-full flex flex-col">
            <!-- Cabeçalho do produto -->

            <div class="mb-4 lg:mb-5">
              <h1 class="text-2xl lg:text-3xl xl:text-4xl font-black text-primary mb-3 leading-tight text-center">${produto.nome}</h1>
              <p class="text-base lg:text-lg text-gray-600 leading-relaxed">${descricao}</p>
            </div>

            <!-- Formulário de seleção -->
            <form id="form-add-carrinho" class="space-y-3 lg:space-y-4 flex-1 flex flex-col justify-between">
              <div class="space-y-2 lg:space-y-3">
                <div id="aviso-cor-tam" style="display:none" class="mb-2 text-center text-sm text-accent font-semibold bg-accent/10 border border-accent/30 rounded-lg px-3 py-2 flex items-center justify-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-white bg-gradient-to-br from-accent to-secondary rounded-full p-1 shadow-md mr-2 animate-bounce-slow" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M12 20a8 8 0 100-16 8 8 0 000 16z" /></svg>
                  <span class="font-bold text-xs text-secondary drop-shadow-sm">Escolha a cor e o tamanho antes de adicionar ao carrinho</span>
                </div>
                ${botoes !== '<span class="text-xs text-gray-400">Produto sem variações de cor ou tamanho disponíveis.</span>' ? `
                <div>
                  <label class="block text-base lg:text-lg font-bold text-primary mb-2 lg:mb-3 flex flex-col items-center justify-center w-full text-center" style="align-items: center; text-align: center;">
                    
                    Selecione a Cor & Tamanho
                  </label>
                  <div class="flex flex-row flex-wrap gap-1 lg:gap-2 mb-2 lg:mb-3 bg-white/80 p-0.5 rounded-xl border border-transparent shadow-sm transition-all duration-200 items-center justify-center max-w-full">
                    ${botoes.replace(/class="([^"]*)"/g, 'class="$1 rounded-full border-2 border-gray-300 px-2 py-0.5 text-xs font-semibold shadow-md focus:outline-none focus:ring-2 focus:ring-accent/40 transition-all duration-200 active:scale-95 bg-gradient-to-r from-white via-gray-50 to-gray-100 text-primary select-none cursor-pointer hover:shadow-lg hover:border-accent/60 hover:bg-gradient-to-r hover:from-accent/10 hover:to-white"')}
                  </div>
                  <input type="hidden" class="input-cor-selecionada" data-produto="${produto.id}" value="">
                  <input type="hidden" class="input-tamanho-selecionado" data-produto="${produto.id}" value="">
                </div>` : `
                <div class="glass rounded-xl p-4 text-center">
                  <span class="text-gray-500">Este produto não possui variações de cor ou tamanho</span>
                </div>`}
                
                <!-- Controle de quantidade -->
                <div>
                  <label class="block text-base lg:text-lg font-bold text-primary mb-2 lg:mb-3 flex flex-col items-center justify-center w-full text-center">
                    
                    <span>Quantidade</span>
                  </label>
                  <div class="flex flex-row items-center gap-2 mb-1 lg:mb-2 justify-center w-full">
                    <button type="button" id="btn-qtd-menos" class="qty-control flex items-center justify-center w-9 h-9 rounded-full bg-gradient-to-br from-gray-100 via-white to-gray-200 shadow border border-gray-200 text-xl font-black text-secondary hover:scale-105 hover:shadow-lg hover:border-secondary/60 active:scale-95 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-secondary/30">
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M20 12H4" />
                      </svg>
                    </button>
                    <span id="qtd-valor" class="text-lg lg:text-xl font-bold text-primary min-w-[2.5rem] text-center select-none bg-white/90 rounded-lg px-3 py-1 shadow border border-gray-200">1</span>
                    <button type="button" id="btn-qtd-mais" class="qty-control flex items-center justify-center w-9 h-9 rounded-full bg-gradient-to-br from-secondary/90 via-accent/90 to-secondary/70 shadow border border-secondary/30 text-xl font-black text-white hover:scale-105 hover:shadow-lg hover:border-accent/80 active:scale-95 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-accent/30">
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                      </svg>
                    </button>
                  </div>
                  <div class="flex w-full mt-8">
                    <button type="submit" id="btn-add-carrinho" class="flex items-center justify-center gap-2 text-sm lg:text-base py-1.5 lg:py-2 px-4 lg:px-6 rounded-full font-bold bg-gradient-to-r from-accent to-secondary shadow-md hover:from-secondary hover:to-accent hover:scale-105 transition-all duration-200 text-white ring-2 ring-accent/30 focus:outline-none focus:ring-4 focus:ring-secondary/30 active:scale-95 min-w-[140px] border-2 border-white/70 hover:border-accent/60 mx-auto" disabled>
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5M7 13h.01M19 13h.01M7 21a2 2 0 100-4 2 2 0 000 4zM19 21a2 2 0 100-4 2 2 0 000 4z" />
                      </svg>
                      <span>Adicionar ao Carrinho</span>
                    </button>
                  </div>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  `;
  // Garante que o botão comece desabilitado até selecionar cor/tamanho
  setTimeout(() => {
    atualizarEstadoBotao();
    // Lógica do seletor de quantidade
    let qtd = 1;
    const btnMais = document.getElementById('btn-qtd-mais');
    const btnMenos = document.getElementById('btn-qtd-menos');
    const qtdValor = document.getElementById('qtd-valor');
    async function getEstoqueAtual() {
      let estoque = 99;
      let cor = document.querySelector('.input-cor-selecionada[data-produto="'+produto.id+'"]')?.value || '';
  let tamanho = document.querySelector('.input-tamanho-selecionado[data-produto="'+produto.id+'"]')?.value || '';
      if (produto.cores_tamanhos && Array.isArray(produto.cores_tamanhos)) {
        let encontrado = null;
        produto.cores_tamanhos.forEach(v => {
          if (Array.isArray(v.tamanhos)) {
            v.tamanhos.forEach(tam => {
              if (v.cor === cor && tam === tamanho) {
                encontrado = v.qtd || 1;
              }
            });
          } else if (v.tamanho) {
            if (v.cor === cor && v.tamanho === tamanho) {
              encontrado = v.qtd || 1;
            }
          }
        });
        estoque = encontrado !== null ? encontrado : 99;
      }
      return estoque;
    }
    btnMais && btnMais.addEventListener('click', async () => {
      const estoque = await getEstoqueAtual();
      if (qtd < estoque) {
        qtd++;
        qtdValor.textContent = qtd;
      }
    });
    btnMenos && btnMenos.addEventListener('click', () => {
      if (qtd > 1) {
        qtd--;
        qtdValor.textContent = qtd;
      }
    });
    // Atualiza estoque ao trocar cor/tamanho
    document.querySelectorAll('.btn-cor-tam').forEach(btn => {
      btn.addEventListener('click', function() {
        // Reset quantidade
        qtd = 1;
        qtdValor.textContent = qtd;
        const produtoId = btn.getAttribute('data-produto');
        const cor = btn.getAttribute('data-cor');
        const tamanho = btn.getAttribute('data-tamanho');
        // Desmarca todos
        document.querySelectorAll(`.btn-cor-tam[data-produto="${produtoId}"]`).forEach(b => {
          b.classList.remove('border-black');
          const check = b.querySelector('.icone-check');
          if (check) check.classList.add('hidden');
        });
        // Marca o selecionado
        btn.classList.add('border-black');
        const check = btn.querySelector('.icone-check');
        if (check) check.classList.remove('hidden');
        // Atualiza inputs hidden
        const inputCor = document.querySelector(`.input-cor-selecionada[data-produto="${produtoId}"]`);
  const inputTam = document.querySelector(`.input-tamanho-selecionado[data-produto="${produtoId}"]`);
        if (inputCor) inputCor.value = cor;
        if (inputTam) inputTam.value = tamanho;
        // Sempre chama atualizarEstadoBotao após atualizar os inputs
        atualizarEstadoBotao();
        // Esconde aviso amarelo e mensagem de erro vermelha ao selecionar cor e tamanho
        if (inputCor && inputTam && inputCor.value && inputTam.value) {
          const aviso = document.getElementById('aviso-cor-tam');
          if (aviso) {
            if (avisoCorTamTimeout) clearTimeout(avisoCorTamTimeout);
            aviso.style.display = 'none';
          }
          const msgErro = document.getElementById('msg-erro-cor-tam');
          if (msgErro) {
            msgErro.classList.add('hidden');
            msgErro.classList.remove('animate-pulse');
            msgErro.style.display = '';
            msgErro.style.visibility = '';
            msgErro.style.opacity = '';
          }
        }
      });
    });
    // Exibe mensagem ao clicar no botão desabilitado
    const btnAddCarrinho = document.getElementById('btn-add-carrinho');
    btnAddCarrinho && btnAddCarrinho.addEventListener('click', function(e) {
      const cor = document.querySelector('.input-cor-selecionada[data-produto="'+produto.id+'"]')?.value.trim() || '';
  const tamanho = document.querySelector('.input-tamanho-selecionado[data-produto="'+produto.id+'"]')?.value.trim() || '';
      const temVariacoes = document.querySelector('.btn-cor-tam');
      const aviso = document.getElementById('aviso-cor-tam');
      if (btnAddCarrinho.disabled && temVariacoes && (!cor || !tamanho)) {
        e.preventDefault();
        if (aviso) {
          if (avisoCorTamTimeout) clearTimeout(avisoCorTamTimeout);
          aviso.style.display = 'flex';
          aviso.classList.add('animate-pulse');
          aviso.scrollIntoView({ behavior: 'smooth', block: 'center' });
          avisoCorTamTimeout = setTimeout(() => {
            aviso.style.display = 'none';
            aviso.classList.remove('animate-pulse');
          }, 2000);
        }
      }
    });
  }, 0);
  // Função para habilitar/desabilitar o botão de adicionar ao carrinho
  function atualizarEstadoBotao() {
    const cor = document.querySelector('.input-cor-selecionada[data-produto="'+produto.id+'"]')?.value.trim() || '';
  const tamanho = document.querySelector('.input-tamanho-selecionado[data-produto="'+produto.id+'"]')?.value.trim() || '';
    const temVariacoes = document.querySelector('.btn-cor-tam');
    const btnAddCarrinho = document.getElementById('btn-add-carrinho');
    if (btnAddCarrinho) {
      const aviso = document.getElementById('aviso-cor-tam');
      if (temVariacoes && (!cor || !tamanho)) {
        btnAddCarrinho.disabled = true;
        btnAddCarrinho.classList.add('opacity-60', 'cursor-not-allowed');
        // Não exibe o aviso automaticamente, só pelo clique
      } else {
        btnAddCarrinho.disabled = false;
        btnAddCarrinho.classList.remove('opacity-60', 'cursor-not-allowed');
        if (aviso) {
          if (avisoCorTamTimeout) clearTimeout(avisoCorTamTimeout);
          aviso.style.display = 'none';
        }
      }
    }
  }
  // Após renderizar o HTML do produto
  // Função para atualizar o estado do botão
  function atualizarEstadoBotao() {
    const btnAdd = document.getElementById('btn-add-carrinho');
    if (!btnAdd) return;
    let corOk = true, tamOk = true;
    const corInput = document.querySelector('.input-cor-selecionada[data-produto="'+produto.id+'"]');
    const tamInput = document.querySelector('.input-tamanho-selecionado[data-produto="'+produto.id+'"]');
    if (corInput) corOk = !!corInput.value;
    if (tamInput) tamOk = !!tamInput.value;
    if (corInput && tamInput) {
      btnAdd.disabled = !(corOk && tamOk);
      btnAdd.classList.toggle('opacity-50', !(corOk && tamOk));
      btnAdd.classList.toggle('cursor-not-allowed', !(corOk && tamOk));
    }
  }
  // Adiciona id ao botão de adicionar ao carrinho
  setTimeout(() => {
    const btnAdd = document.querySelector('#form-add-carrinho button[type="submit"]');
    if (btnAdd) btnAdd.id = 'btn-add-carrinho';
    atualizarEstadoBotao();
    // Atualiza ao clicar em cor/tamanho
    document.querySelectorAll('.btn-cor-tam').forEach(btn => {
      btn.addEventListener('click', atualizarEstadoBotao);
    });
  }, 100);

  // Lógica para adicionar ao carrinho
  document.getElementById('form-add-carrinho').addEventListener('submit', function(e) {
    e.preventDefault();
    const cor = document.querySelector('.input-cor-selecionada[data-produto="'+produto.id+'"]')?.value.trim() || '';
  const tamanho = document.querySelector('.input-tamanho-selecionado[data-produto="'+produto.id+'"]')?.value.trim() || '';
    // Verifica se o produto tem variações
    const temVariacoes = document.querySelector('.btn-cor-tam');
    // Se tem variações mas não selecionou cor/tamanho, bloqueia
    if (temVariacoes && (!cor || !tamanho)) {
      const msg = document.getElementById('msg-erro-cor-tam');
      if (msg) {
        msg.textContent = 'Selecione a cor e o tamanho antes de adicionar ao carrinho.';
        msg.classList.remove('hidden');
        msg.classList.remove('invisible');
        msg.classList.remove('opacity-0');
        msg.style.display = 'block';
        msg.style.visibility = 'visible';
        msg.style.opacity = '1';
        msg.classList.add('animate-pulse');
        msg.scrollIntoView({ behavior: 'smooth', block: 'center' });
        // Sempre some após 3 segundos
        setTimeout(() => {
          msg.classList.add('hidden');
          msg.classList.remove('animate-pulse');
          msg.style.display = '';
          msg.style.visibility = '';
          msg.style.opacity = '';
        }, 3000);
      }
      return;
    }
    // Adicionar ao carrinho (localStorage ou API)
    let carrinho = JSON.parse(localStorage.getItem('carrinho') || '[]');
    // Pega a quantidade selecionada
    const qtdSelecionada = parseInt(document.getElementById('qtd-valor')?.textContent || '1', 10);
    // Verifica se já existe o mesmo produto com mesma cor e tamanho
    const corKey = cor || 'Única';
    const tamKey = tamanho || 'Único';
    const itemExistente = carrinho.find(item => 
      item.id === produto.id && 
      item.corSelecionada === corKey && 
      item.tamanhoSelecionado === tamKey
    );
    // Buscar estoque disponível para essa cor/tamanho
    let estoque = 99;
    if (produto.cores_tamanhos && Array.isArray(produto.cores_tamanhos)) {
      let encontrado = null;
      produto.cores_tamanhos.forEach(v => {
        if (Array.isArray(v.tamanhos)) {
          v.tamanhos.forEach(tam => {
            if (v.cor === cor && tam === tamanho) {
              encontrado = v.qtd || 1;
            }
          });
        } else if (v.tamanho) {
          if (v.cor === cor && v.tamanho === tamanho) {
            encontrado = v.qtd || 1;
          }
        }
      });
      estoque = encontrado !== null ? encontrado : 99;
    }
    // Soma o que já tem no carrinho
    const qtdNoCarrinho = itemExistente ? itemExistente.qtd : 0;
    if (qtdSelecionada + qtdNoCarrinho > estoque) {
      const msg = document.getElementById('msg-erro-cor-tam');
      if (msg) {
        const disponivel = estoque - qtdNoCarrinho > 0 ? estoque - qtdNoCarrinho : 0;
        msg.textContent = disponivel === 0
          ? 'Ops! Todo o estoque disponível para essa variação já está no seu carrinho.'
          : `Ops! Você está tentando adicionar mais unidades do que temos em estoque para essa variação. Disponível para adicionar: ${disponivel} unidade${disponivel > 1 ? 's' : ''}.`;
        msg.classList.remove('hidden');
        msg.classList.remove('invisible');
        msg.classList.remove('opacity-0');
        msg.style.display = 'block';
        msg.style.visibility = 'visible';
        msg.style.opacity = '1';
        msg.classList.add('animate-pulse');
        msg.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => {
          msg.classList.add('hidden');
          msg.classList.remove('animate-pulse');
          msg.style.display = '';
          msg.style.visibility = '';
          msg.style.opacity = '';
        }, 3000);
      }
      return;
    }
    if (itemExistente) {
      itemExistente.qtd += qtdSelecionada;
    } else {
      carrinho.push({
        id: produto.id,
        nome: produto.nome,
        imagem: produto.imagem,
        valor: produto.valor,
        parcelas: produto.parcelas,
        corSelecionada: corKey,
        tamanhoSelecionado: tamKey,
        categoria: produto.categoria || '',
        descricao: produto.descricao || '',
        qtd: qtdSelecionada
      });
    }
    localStorage.setItem('carrinho', JSON.stringify(carrinho));
    window.location.href = '/carrinho.html';

  });
  // Carrossel JS (deve ficar aqui, dentro de carregarProduto)
  if (imagens.length > 1) {
    let idxAtual = 0;
    const imgs = document.querySelectorAll('.carousel-img');
    const indicators = document.querySelectorAll('.carousel-indicator');
    function showImg(idx) {
      imgs.forEach((img, i) => img.classList.toggle('hidden', i !== idx));
      indicators.forEach((el, i) => el.classList.toggle('bg-secondary', i === idx));
      indicators.forEach((el, i) => el.classList.toggle('bg-gray-300', i !== idx));
      idxAtual = idx;
    }
    document.getElementById('carousel-prev').onclick = () => showImg((idxAtual - 1 + imagens.length) % imagens.length);
    document.getElementById('carousel-next').onclick = () => showImg((idxAtual + 1) % imagens.length);
    indicators.forEach((el, i) => el.onclick = () => showImg(i));
  }
}

carregarProduto();


