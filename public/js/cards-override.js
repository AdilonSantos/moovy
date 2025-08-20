// Override para cards modernos - aplicar após main.js carregar
document.addEventListener('DOMContentLoaded', function() {
  // Função para formatar moeda brasileira
  function formatarMoeda(valor) {
    if (valor === null || valor === undefined || isNaN(valor)) {
      return 'R$ 0,00';
    }
    return `R$ ${valor.toFixed(2).replace('.', ',')}`;
  }
  
  // Aguardar main.js carregar completamente
  setTimeout(() => {
    // Função moderna para renderizar cards
    function renderCardModerno(produto) {
      const esgotado = !produto.cores_tamanhos || produto.cores_tamanhos.trim() === '' || produto.estoque <= 0;
      return `
      <div class="card-home bg-white/95 backdrop-blur-xl rounded-3xl shadow-[0_8px_32px_0_rgba(225,29,72,0.12)] border border-gray-200/50 p-6 flex flex-col items-center min-h-[26rem] group transition-all duration-500 hover:scale-102 hover:-translate-y-3 hover:shadow-[0_25px_50px_rgba(0,0,0,0.15)] relative overflow-hidden">
        <!-- Gradiente de topo -->
        <div class="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-secondary via-accent to-primary opacity-0 group-hover:opacity-100 transition-all duration-500"></div>
        
        <!-- Container da imagem -->
        <div class="relative w-full flex items-center justify-center mb-4 min-h-[16rem] max-h-[18rem] overflow-hidden rounded-2xl bg-gradient-to-br from-gray-50 to-gray-100">
          <img src="/imagem/${produto.imagem || 'Logomarca.jpeg'}" 
               alt="${produto.nome}" 
               class="h-[16rem] w-full object-cover transition-all duration-500 group-hover:scale-110 group-hover:brightness-105 rounded-2xl">
          
          ${produto.categoria ? `
            <div class="absolute top-3 left-3 px-3 py-1 bg-white/90 backdrop-blur-sm text-primary text-xs font-bold rounded-full shadow-lg border border-gray-200/50">
              ${produto.categoria}
            </div>
          ` : ''}
          
          ${esgotado ? `
            <div class="absolute inset-0 bg-black/60 rounded-2xl flex items-center justify-center backdrop-blur-sm">
              <div class="text-center">
                <div class="text-white font-bold text-lg mb-1">Esgotado</div>
                <div class="text-white/80 text-sm">Em breve</div>
              </div>
            </div>
          ` : ''}
        </div>
        
        <!-- Informações do produto -->
        <div class="relative z-10 flex flex-col items-center w-full flex-grow">
          <h4 class="text-lg font-bold mb-3 text-primary text-center leading-snug group-hover:text-secondary transition-colors duration-300" style="display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">
            ${produto.nome}
          </h4>
          
          <div class="flex items-center gap-2 mb-4">
            <span class="text-2xl font-black bg-gradient-to-r from-secondary via-accent to-primary bg-clip-text text-transparent">
              ${formatarMoeda(produto.valor)}
            </span>
            ${produto.valor > 100 ? '<span class="text-xs text-green-600 font-semibold bg-green-50 px-2 py-1 rounded-full">Frete grátis</span>' : ''}
          </div>
          
          <div class="flex flex-col items-center w-full mb-4">
            <input type="hidden" class="input-cor-selecionada" data-produto="${produto.id}" value="">
            <input type="hidden" class="input-tamanho-selecionado" data-produto="${produto.id}" value="">
          </div>
          
          <button class="relative w-full py-4 px-6 rounded-2xl font-bold text-white shadow-lg transition-all duration-300 flex items-center justify-center gap-3 text-sm group/button mt-auto btn-comprar overflow-hidden ${esgotado ? 'opacity-50 cursor-not-allowed bg-gray-400' : 'bg-gradient-to-r from-slate-700 to-slate-900 hover:from-secondary hover:to-accent hover:scale-105 hover:shadow-[0_8px_25px_rgba(225,29,72,0.4)]'}" 
                  data-id="${produto.id}" 
                  data-action="comprar" 
                  type="button" 
                  ${esgotado ? 'disabled' : ''}>
            <div class="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 -translate-x-full group-hover/button:translate-x-full transition-transform duration-700"></div>
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 transition-transform duration-300 group-hover/button:scale-110" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13l-1.35 2.7A1 1 0 007 17h10a1 1 0 00.95-.68L21 13M7 13V6a1 1 0 011-1h5a1 1 0 011 1v7" />
            </svg>
            <span class="relative z-10">${esgotado ? 'Esgotado' : 'Comprar'}</span>
          </button>
        </div>
      </div>
      `;
    }

    // Carregar produtos com renderização moderna
    async function carregarProdutosModernos() {
      try {
        // Usar a API do main.js
        const response = await fetch('/api/produtos');
        const produtos = await response.json();
        const produtosFemininos = produtos.filter(p => (p.genero || '').toLowerCase() === 'feminino');
        
        const container = document.getElementById('produtos-feminino');
        if (container && produtosFemininos.length > 0) {
          container.innerHTML = produtosFemininos.slice(0, 8).map((produto, index) => {
            // Adicionar delay de animação escalonada
            setTimeout(() => {
              const card = container.children[index];
              if (card) {
                card.style.animationDelay = `${index * 0.1}s`;
                card.classList.add('animate-fade-in');
              }
            }, 50);
            return renderCardModerno(produto);
          }).join('');
          

        }
      } catch (error) {

      }
    }

    // Executar após um pequeno delay para garantir que o DOM está pronto
    carregarProdutosModernos();
  }, 500);
});
