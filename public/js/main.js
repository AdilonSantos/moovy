// --- MENU MOBILE PRODUTO ---
document.addEventListener('DOMContentLoaded', () => {
  const menuBtnProduto = document.getElementById('menu-btn-produto');
  const mobileMenu = document.getElementById('mobile-menu');
  if (menuBtnProduto && mobileMenu) {
    menuBtnProduto.addEventListener('click', () => {
      mobileMenu.classList.add('open');
      document.body.style.overflow = 'hidden';
    });
    // Fecha ao clicar fora ou no X
    const closeMenu = document.getElementById('close-menu');
    const mobileMenuOverlay = document.querySelector('.mobile-menu-overlay');
    function closeMobileMenu() {
      mobileMenu.classList.remove('open');
      document.body.style.overflow = '';
    }
    if (closeMenu) closeMenu.addEventListener('click', closeMobileMenu);
    if (mobileMenuOverlay) mobileMenuOverlay.addEventListener('click', closeMobileMenu);
  }
});


// Exibe nome do cliente logado na navbar
function atualizarNavbarCliente() {
  const nav = document.getElementById('nav');
  if (!nav) return;
  let cliente = null;
  try {
    cliente = JSON.parse(localStorage.getItem('cliente'));
  } catch {}
// ...existing code...
  const loginLink = nav.querySelector('a[href="/login.html"]');
  const cadastroLink = nav.querySelector('a[href="/cadastro.html"]');
  let clienteDiv = nav.querySelector('.cliente-logado');
  if (cliente && cliente.nome) {
    if (!clienteDiv) {
      clienteDiv = document.createElement('div');
      clienteDiv.className = 'cliente-logado flex items-center gap-2';
      nav.appendChild(clienteDiv);
    }
    clienteDiv.innerHTML = `<span class="text-primary font-bold text-sm">Olá, ${cliente.nome.split(' ')[0]}</span> <button id="logoutCliente" class="text-xs bg-secondary text-white rounded px-2 py-1 ml-2 hover:bg-accent transition">Sair</button>`;
    if (loginLink) loginLink.style.display = 'none';
    if (cadastroLink) cadastroLink.style.display = 'none';
    // Logout handler
    document.getElementById('logoutCliente').onclick = () => {
      localStorage.removeItem('cliente');
      window.location.reload();
    };
  } else {
    if (clienteDiv) clienteDiv.remove();
    if (loginLink) loginLink.style.display = '';
    if (cadastroLink) cadastroLink.style.display = '';
  }
}
function atualizarCarrinhoNavbar() {
  const nav = document.getElementById('nav');
  if (!nav) return;
  const linkCarrinho = nav.querySelector('a[href="/carrinho.html"]');
  if (!linkCarrinho) return;
  let total = 0;
  try {
    const carrinho = JSON.parse(localStorage.getItem('carrinho') || '[]');
    total = carrinho.reduce((sum, item) => sum + (item.qtd || 1), 0);
  } catch {}
  let badge = linkCarrinho.querySelector('.carrinho-badge');
  if (!badge) {
    badge = document.createElement('span');
    badge.className = 'carrinho-badge inline-block ml-1 bg-secondary text-white text-xs rounded-full px-2 py-0.5 align-middle';
    linkCarrinho.appendChild(badge);
  }
  badge.textContent = total > 0 ? total : '';
  badge.style.display = total > 0 ? '' : 'none';
}

document.addEventListener('DOMContentLoaded', () => {
  // Adiciona CSS global para garantir o fundo preto 90% opacidade nos botões femininos
  // Aplica fundo preto padrão e hover laranja nos botões Comprar dos cards (home, feminino, masculino)
  if (
    document.getElementById('produtos-feminino') ||
    document.getElementById('produtos-masculino') ||
    document.getElementById('produtosDestaque')
  ) {
    const style = document.createElement('style');
    style.innerHTML = `
      #produtos-feminino .btn-comprar,
      #produtos-masculino .btn-comprar,
      #produtosDestaque .btn-comprar {
        background: rgba(0,0,0,0.9) !important;
        opacity: 1 !important;
        transition: background 0.2s, opacity 0.2s;
      }
      #produtos-feminino .btn-comprar:hover,
      #produtos-masculino .btn-comprar:hover,
      #produtosDestaque .btn-comprar:hover {
        background: #f59e42 !important;
        opacity: 1 !important;
      }
    `;
    document.head.appendChild(style);
  }
  atualizarNavbarCliente();
  atualizarCarrinhoNavbar();
  window.atualizarNavbarCliente = atualizarNavbarCliente;
  window.atualizarCarrinhoNavbar = atualizarCarrinhoNavbar;
  window.addEventListener('storage', atualizarCarrinhoNavbar);
});

// Banner rotativo dinâmico - carrega apenas produtos da categoria "destaque"
if (document.getElementById('banner-carousel')) {
  fetch('/api/produtos')
    .then(res => res.json())
    .then(produtos => {
      const banners = (produtos || []).filter(p => (p.categoria || '').toLowerCase() === 'destaque');
      if (!banners.length) return;
      const bannerCarousel = document.getElementById('banner-carousel');
      const bannerDots = document.getElementById('banner-dots');
      bannerCarousel.innerHTML = banners.map((produto, i) => `
        <div class="banner-slide absolute inset-0 w-full h-full opacity-0 transition-opacity duration-700 z-0 flex items-center justify-center" style="opacity:0;z-index:0;">
          <img src="/imagem/${produto.imagem || 'Logomarca.jpeg'}" alt="Banner ${i+1}" class="w-full h-full object-cover scale-105 md:scale-110 transition-transform duration-700 rounded-3xl shadow-2xl">
          <div class="absolute inset-0 flex flex-col items-center justify-center z-20 pointer-events-none">
            <div class="bg-black/30 text-white text-xl md:text-3xl font-bold rounded-2xl px-8 py-5 text-center shadow-2xl pointer-events-auto mb-4 max-w-3xl" style="backdrop-filter: blur(2px); opacity:0.9;">
              ${produto.destaque ? produto.destaque : ''}
            </div>
            <div class='flex gap-4 pointer-events-auto mt-8'>
              <a href="/feminino.html" class="px-4 py-1.5 rounded-full bg-gradient-to-r from-accent to-secondary text-white font-bold text-base shadow-lg border-2 border-accent/80 hover:from-secondary hover:to-accent hover:text-white hover:scale-105 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-accent/40">Moda Feminina</a>
              <a href="/masculino.html" class="px-4 py-1.5 rounded-full bg-gradient-to-r from-secondary to-accent text-white font-bold text-base shadow-lg border-2 border-secondary/80 hover:from-accent hover:to-secondary hover:text-white hover:scale-105 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-secondary/40">Moda Masculina</a>
            </div>
          </div>
        </div>
      `).join('');
      bannerDots.innerHTML = banners.map((_, i) => `
        <button class="w-3 h-3 rounded-full ${i === 0 ? 'bg-secondary opacity-80' : 'bg-gray-400 opacity-60'} banner-dot" aria-label="Banner ${i+1}"></button>
      `).join('');
      const slides = bannerCarousel.querySelectorAll('.banner-slide');
      const dots = bannerDots.querySelectorAll('.banner-dot');
      let idx = 0;
      function showSlide(i) {
        slides.forEach((s, j) => {
          s.style.opacity = (i === j) ? '1' : '0';
          s.style.zIndex = (i === j) ? '10' : '0';
        });
        dots.forEach((d, j) => {
          d.classList.toggle('bg-secondary', i === j);
          d.classList.toggle('bg-gray-400', i !== j);
        });
        idx = i;
      }
      showSlide(0);
      dots.forEach((d, i) => {
        d.onclick = () => showSlide(i);
      });
      // Setas de navegação
      const prevBtn = document.getElementById('banner-prev');
      const nextBtn = document.getElementById('banner-next');
      if (prevBtn && nextBtn) {
        prevBtn.onclick = () => showSlide((idx - 1 + banners.length) % banners.length);
        nextBtn.onclick = () => showSlide((idx + 1) % banners.length);
      }
      setInterval(() => {
        showSlide((idx + 1) % banners.length);
      }, 5000);
    });
}

// Carrossel de produtos
if (document.getElementById('carrossel-produtos')) {
  api.listarProdutos().then(produtos => {
    const carrossel = document.getElementById('carrossel-produtos');
    carrossel.innerHTML = produtos.slice(0, 10).map(produto => `
      <div class="min-w-[160px] max-w-[160px] bg-white rounded-xl shadow-lg p-4 flex flex-col items-center snap-center hover:scale-105 transition">
        <img src="/imagem/${produto.imagem || 'Logomarca.jpeg'}" alt="${produto.nome}" class="h-14 w-14 mb-2 rounded-lg shadow object-contain">
        <h3 class="text-base font-bold mb-1 text-primary">${produto.nome}</h3>
        <div class="flex flex-col items-center mb-2">
          <span class="text-secondary font-bold text-lg">${api.formatarMoeda(produto.valor)}</span>
          ${produto.parcelas && Number(produto.parcelas) > 1 ? 
            `<span class="text-black text-xs">ou ${api.formatarMoedaParcelas(produto.valor, produto.parcelas)}</span>` 
            : ''
          }
        </div>
        <button class="btn-comprar bg-black/90 text-white px-3 py-1 rounded-full font-semibold shadow transition w-full" style="opacity:0.95;" data-id="${produto.id}" data-action="comprar">Comprar</button>
      </div>
    `).join('');
  });
  const carrossel = document.getElementById('carrossel-produtos');
  document.getElementById('carrossel-prev').onclick = () => carrossel.scrollBy({ left: -240, behavior: 'smooth' });
  document.getElementById('carrossel-next').onclick = () => carrossel.scrollBy({ left: 240, behavior: 'smooth' });
}
// Produtos em destaque na home
if (document.getElementById('produtosDestaque')) {
  api.listarProdutos().then(produtos => {
    // Exibe até 4 produtos aleatórios ou os 4 primeiros
    const destaques = produtos.slice(0, 4);

    const lista = document.getElementById('produtosDestaque');
    lista.innerHTML = destaques.map(produto => `
      <div class="bg-white rounded-xl shadow-lg p-4 flex flex-col items-center hover:scale-105 transition">
        <img src="/imagem/${produto.imagem || 'Logomarca.jpeg'}" alt="${produto.nome}" class="h-16 w-16 mb-2 rounded-lg shadow object-contain">
        <h3 class="text-lg font-bold mb-1 text-primary">${produto.nome}</h3>
        <p class="text-gray-600 text-sm mb-2 text-center line-clamp-2">${produto.descricao}</p>
        <div class="flex flex-col items-center mb-2">
          <span class="text-secondary font-bold text-lg">${api.formatarMoeda(produto.valor)}</span>
          ${(() => {

            return produto.parcelas && Number(produto.parcelas) > 1 ? 
              `<span class="text-black text-xs">ou ${api.formatarMoedaParcelas(produto.valor, produto.parcelas)}</span>` 
              : '';
          })()}
        </div>
        <button class="btn-comprar bg-black/90 text-white px-4 py-2 rounded-full font-semibold shadow transition w-full" style="opacity:0.95;" data-id="${produto.id}" data-action="comprar">Comprar</button>
      </div>
    `).join('');
  });
}
import * as api from './api.js';
document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('produtos-por-genero')) {
    // Função para renderizar produtos por gênero
    async function renderProdutosGenero() {
      const produtos = await api.listarProdutos();


      let feminino = produtos.filter(p => (p.genero || '').toLowerCase() === 'feminino');
      let masculino = produtos.filter(p => (p.genero || '').toLowerCase() === 'masculino');
      const renderCard = (produto) => `
      <div class="card-home${(produto.genero||'').toLowerCase()==='feminino' ? ' card-feminino' : ''} bg-white rounded-2xl shadow-[0_4px_16px_0_rgba(225,29,72,0.10)] border border-gray-300 border p-3 flex flex-col items-center min-h-[17rem] group transition-all duration-300 hover:-translate-y-1 relative overflow-hidden">
          <div class="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-accent to-secondary opacity-0 group-hover:opacity-80 transition-all duration-300"></div>
          <div class="w-full flex items-center justify-center mb-2 min-h-[22rem] max-h-[28rem]">
            <img src="/imagem/${produto.imagem || 'Logomarca.jpeg'}" alt="${produto.nome}" class="h-[22rem] w-full mx-auto rounded-xl shadow object-cover transition-transform duration-300 group-hover:scale-110 group-hover:shadow-2xl">
          </div>
          <!-- Categoria removida do card -->
          <h4 class="text-base font-normal mb-0.5 text-primary text-center tracking-wide line-clamp-2">${produto.nome}</h4>
          <div class="flex flex-col items-center mb-2">
            <span class="inline-block bg-gradient-to-r from-accent to-secondary text-white font-normal text-sm px-3 py-1 rounded-full shadow">${api.formatarMoeda(produto.valor)}</span>
            ${(() => {

              return produto.parcelas && Number(produto.parcelas) > 1 ? 
                `<span class="text-black text-xs mt-1">ou ${api.formatarMoedaParcelas(produto.valor, produto.parcelas)}</span>` 
                : '';
            })()}
          </div>
          <div class="flex flex-col items-center w-full mb-0.5">
            <div class="flex flex-wrap gap-2 justify-center mb-0.5">
              ${(() => {
                if (!produto.cores_tamanhos || produto.estoque <= 0) return '';
                const variacoes = produto.cores_tamanhos.split(' / ');
                // Função para mapear nomes de cor para valores CSS
                const corMap = {
                  'Preto': '#222',
                  'Branco': '#fff',
                  'Cinza': '#888',
                  'Vermelho': '#e11d48',
                  'Rosa': '#f472b6',
                  'Azul': '#2563eb',
                  'Verde': '#22c55e',
                  'Amarelo': '#fde047',
                  'Laranja': '#f59e42',
                  'Marrom': '#a0522d',
                  'Bege': '#f5f5dc',
                  'Lilás': '#a78bfa',
                  'Roxo': '#7c3aed',
                  'Offwhite': '#f8fafc',
                  'Off-white': '#f8fafc',
                  'Nude': '#f3e5ab',
                  'Prata': '#d1d5db',
                  'Dourado': '#facc15',
                  'Azul Marinho': '#1e293b',
                  'Verde Militar': '#4b5320',
                  'Laranja Neon': '#ff9100',
                  'Pink': '#ec4899',
                  'Turquesa': '#06b6d4',
                  'Bordô': '#800020',
                  'Caramelo': '#c68642',
                  'Chumbo': '#36454f',
                  'Jeans': '#3b82f6',
                  'Mostarda': '#eab308',
                  'Salmão': '#fb7185',
                  'Verde Água': '#5eead4',
                  'Verde Limão': '#bef264',
                  'Vinho': '#581c1c',
                  'Areia': '#f5deb3',
                  'Preta': '#222',
                  'Branca': '#fff',
                  'Cinza Mescla': '#bdbdbd',
                  'Azul Claro': '#60a5fa',
                  'Azul Escuro': '#1e293b',
                  'Rosa Claro': '#fbcfe8',
                  'Rosa Bebê': '#f9a8d4',
                  'Rosa Pink': '#ec4899',
                  'Rosa Neon': '#f472b6',
                  'Verde Claro': '#bbf7d0',
                  'Verde Escuro': '#166534',
                  'Laranja Claro': '#fdba74',
                  'Laranja Escuro': '#ea580c',
                  'Amarelo Claro': '#fef9c3',
                  'Amarelo Ouro': '#facc15',
                  'Marrom Claro': '#d2b48c',
                  'Marrom Escuro': '#654321',
                  'Bege Claro': '#f5f5dc',
                  'Bege Escuro': '#e4c590',
                  'Roxo Claro': '#ddd6fe',
                  'Roxo Escuro': '#4b006e',
                  'Lilás Claro': '#e9d5ff',
                  'Lilás Escuro': '#7c3aed',
                  'Off': '#f8fafc',
                };
                // Renderiza chips de cor+tamanho disponíveis
                return '';
              })()}
            </div>
            <input type="hidden" class="input-cor-selecionada" data-produto="${produto.id}" value="">
            <input type="hidden" class="input-tamanho-selecionado" data-produto="${produto.id}" value="">
          </div>
      <button class="bg-black/90 text-white px-7 py-2.5 rounded-2xl font-semibold shadow hover:bg-black/90 transition w-full flex items-center justify-center gap-2 text-xs focus:outline-none focus:ring-2 focus:ring-secondary focus:ring-offset-2 group/button mt-auto btn-comprar ${( !produto.cores_tamanhos || produto.cores_tamanhos.trim() === '' || produto.estoque <= 0 ) ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105 hover:bg-secondary/90 hover:text-white hover:shadow-2xl transition-all duration-200'}" style="background:rgba(0,0,0,0.9);opacity:1;" data-id="${produto.id}" data-action="comprar" type="button" ${( !produto.cores_tamanhos || produto.cores_tamanhos.trim() === '' || produto.estoque <= 0 ) ? 'disabled' : ''}>
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13l-1.35 2.7A1 1 0 007 17h10a1 1 0 00.95-.68L21 13M7 13V6a1 1 0 011-1h5a1 1 0 011 1v7" /></svg>
        ${( !produto.cores_tamanhos || produto.cores_tamanhos.trim() === '' || produto.estoque <= 0 ) ? 'Esgotado' : 'Comprar'}
      </button>
        </div>
      `;
// Estilo extra para efeito de zoom suave e brilho nos cards
if (document.getElementById('produtos-por-genero')) {
  const style = document.createElement('style');
  style.innerHTML = `
    #produtos-feminino img, #produtos-masculino img {
      transition: transform 0.3s cubic-bezier(.4,0,.2,1), box-shadow 0.3s;
    }
    #produtos-feminino .group:hover img, #produtos-masculino .group:hover img {
      transform: scale(1.14);
      box-shadow: 0 12px 40px 0 rgba(225,29,72,0.16);
      z-index: 2;
    }
    #produtos-feminino .group:hover, #produtos-masculino .group:hover {
      box-shadow: 0 16px 48px 0 rgba(225,29,72,0.22);
      border-color: #e11d48;
      background: #fff;
    }
    #produtos-feminino .group/button:active, #produtos-masculino .group/button:active {
      filter: brightness(0.95);
    }
  `;
  document.head.appendChild(style);
}
      const secaoFeminino = document.getElementById('produtos-feminino');
      const secaoMasculino = document.getElementById('produtos-masculino');
      // Função para filtrar e renderizar
      function filtrarRenderizar(genero, secao, nomeId, precoId, categoriaId) {
        let lista = genero === 'feminino' ? feminino : masculino;
        const nomeFiltro = nomeId ? (document.getElementById(nomeId)?.value.toLowerCase() || '') : '';
        const precoFiltro = parseFloat(document.getElementById(precoId).value);
        const categoriaFiltro = categoriaId ? document.getElementById(categoriaId).value : '';
        let filtrados = lista.filter(p => {
          const nomeOk = !nomeFiltro || p.nome.toLowerCase().includes(nomeFiltro);
          const precoOk = isNaN(precoFiltro) || p.valor <= precoFiltro;
          const categoriaOk = !categoriaFiltro || (p.categoria || '') === categoriaFiltro;
          return nomeOk && precoOk && categoriaOk;
        });
        secao.innerHTML = filtrados.length ? filtrados.map(renderCard).join('') : `<p class='text-gray-400'>Nenhum produto encontrado.</p>`;
      }
      // Eventos filtros feminino
      document.getElementById('filtro-feminino-preco').addEventListener('input', () => filtrarRenderizar('feminino', secaoFeminino, null, 'filtro-feminino-preco', 'filtro-feminino-categoria'));
      document.getElementById('filtro-feminino-categoria').addEventListener('change', () => filtrarRenderizar('feminino', secaoFeminino, null, 'filtro-feminino-preco', 'filtro-feminino-categoria'));
      // Eventos filtros masculino
      document.getElementById('filtro-masculino-preco').addEventListener('input', () => filtrarRenderizar('masculino', secaoMasculino, null, 'filtro-masculino-preco', 'filtro-masculino-categoria'));
      document.getElementById('filtro-masculino-categoria').addEventListener('change', () => filtrarRenderizar('masculino', secaoMasculino, null, 'filtro-masculino-preco', 'filtro-masculino-categoria'));
      // Render inicial
      filtrarRenderizar('feminino', secaoFeminino, null, 'filtro-feminino-preco', 'filtro-feminino-categoria');
      filtrarRenderizar('masculino', secaoMasculino, null, 'filtro-masculino-preco', 'filtro-masculino-categoria');
      // Garante que a seção masculino fique abaixo da feminino
      const pai = secaoFeminino.parentElement;
      if (pai && pai.contains(secaoMasculino) && pai.children[0] !== secaoFeminino) {
        pai.insertBefore(secaoMasculino, secaoFeminino.nextSibling);
      }
    }
    // Chama a função para renderizar inicialmente
    renderProdutosGenero();
    // Torna disponível globalmente para recarregar após compra
    window.renderProdutosGenero = renderProdutosGenero;
  }
});
// Carrinho: adicionar produto
function adicionarAoCarrinho(produto) {
  // produto.tamanhoSelecionado deve estar presente
  let carrinho = api.getCarrinho();
  // Verifica se já existe o mesmo produto com o mesmo tamanho
  const idx = carrinho.findIndex(item => Number(item.id) === Number(produto.id) && item.tamanhoSelecionado === produto.tamanhoSelecionado);
  if (idx >= 0) {
    carrinho[idx].qtd += 1;
  } else {
    carrinho.push({ ...produto, qtd: 1 });
  }
  api.setCarrinho(carrinho);
  setTimeout(() => {
    // ...existing code...
    if (window.atualizarCarrinhoNavbar) window.atualizarCarrinhoNavbar();
  }, 0);
}

// Delegar clique nos botões de cor, tamanho e "Adicionar ao Carrinho"
// Captura clique em botões desabilitados (mousedown)

// Clique no botão bloqueado visualmente (sem disabled)
document.addEventListener('click', function(e) {
  const btn = e.target.closest('.btn-comprar');
        if (btn && btn.classList.contains('cursor-not-allowed')) {
            e.preventDefault();
            const id = btn.getAttribute('data-id');
            // Destaca os chips
            const chips = document.querySelectorAll(`.btn-cor-tam[data-produto="${id}"]`);
            chips.forEach(b => {
                b.classList.add('ring-2', 'ring-secondary');
                setTimeout(() => b.classList.remove('ring-2', 'ring-secondary'), 1200);
            });
            // ...existing code...
            if (!window._alertOpen) {
                window._alertOpen = true;
                // ...existing code...
                window._alertOpen = false;
            }
            return false;
        }
});

document.addEventListener('click', async (e) => {
  // Seleção de cor+tamanho (chip)
  if (e.target.classList.contains('btn-cor-tam') || (e.target.closest && e.target.closest('.btn-cor-tam'))) {
    const btn = e.target.classList.contains('btn-cor-tam') ? e.target : e.target.closest('.btn-cor-tam');
    const produtoId = btn.getAttribute('data-produto');
    // Desmarca todos os chips desse produto
    document.querySelectorAll(`.btn-cor-tam[data-produto="${produtoId}"]`).forEach(b => {
      b.classList.remove('border-black');
      b.style.borderWidth = '';
      const check = b.querySelector('.icone-check');
      if (check) check.classList.add('hidden');
    });
    // Marca o chip selecionado
    btn.classList.add('border-black');
    btn.style.borderWidth = '2.5px';
    const check = btn.querySelector('.icone-check');
    if (check) check.classList.remove('hidden');
    // Seta valor nos inputs hidden
    const inputCor = document.querySelector(`.input-cor-selecionada[data-produto="${produtoId}"]`);
    const inputTam = document.querySelector(`.input-tamanho-selecionado[data-produto="${produtoId}"]`);
    if (inputCor) inputCor.value = btn.getAttribute('data-cor');
    if (inputTam) inputTam.value = btn.getAttribute('data-tamanho');
            // Habilita/desabilita botão comprar via classes
            const btnComprar = document.querySelector(`.btn-comprar[data-id="${produtoId}"]`);
            if (btnComprar) {
                if (inputCor && inputCor.value && inputTam && inputTam.value) {
                    btnComprar.classList.remove('opacity-50', 'cursor-not-allowed');
                } else {
                    // btnComprar.classList.add('opacity-50', 'cursor-not-allowed');
                }
            }
    return;
  }
  // Clique no botão comprar
  if (e.target.matches('button[data-action="comprar"][data-id]')) {
    e.preventDefault();
    const btn = e.target;
    const id = btn.getAttribute('data-id');
    window.location.href = `/produto.html?id=${id}`;
    return;
  }
});
