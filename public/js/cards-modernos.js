// Cards modernos - substitui a função renderCard antiga

// Função para formatar moeda brasileira
function formatarMoeda(valor) {
  if (valor === null || valor === undefined || isNaN(valor)) {
    return 'R$ 0,00';
  }
  return `R$ ${valor.toFixed(2).replace('.', ',')}`;
}

function renderCardModerno(produto) {
  const esgotado = !produto.cores_tamanhos || produto.cores_tamanhos.trim() === '' || produto.estoque <= 0;
  return `
  <div class="card-home card-modern glass rounded-3xl shadow-xl border border-gray-200/50 p-6 flex flex-col items-center min-h-[26rem] group transition-all duration-500 relative overflow-hidden">
    <!-- Gradiente de topo decorativo -->
    <div class="gradient-top absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-secondary via-accent to-primary opacity-0 group-hover:opacity-100 transition-all duration-500"></div>
    
    <!-- Container da imagem com overlay -->
    <div class="image-container relative w-full flex items-center justify-center mb-4 min-h-[16rem] max-h-[18rem] overflow-hidden rounded-2xl bg-gradient-to-br from-gray-50 to-gray-100">
      <img src="/imagem/${produto.imagem || 'Logomarca.jpeg'}" 
           alt="${produto.nome}" 
           class="h-[16rem] w-full object-cover transition-all duration-500 group-hover:scale-110 group-hover:brightness-105 rounded-2xl">
      
      <!-- Overlay gradiente -->
      <div class="image-overlay absolute inset-0 bg-gradient-to-br from-transparent via-secondary/5 to-accent/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      
      <!-- Badge de categoria -->
      ${produto.categoria ? `
        <div class="badge badge-category absolute top-3 left-3 px-3 py-1 bg-white/90 backdrop-blur-sm text-primary text-xs font-bold rounded-full shadow-lg border border-gray-200/50">
          ${produto.categoria}
        </div>
      ` : ''}
      
      <!-- Badge de destaque -->
      ${produto.destaque ? `
        <div class="badge badge-highlight absolute top-3 right-3 px-3 py-1 bg-gradient-to-r from-secondary to-accent text-white text-xs font-bold rounded-full shadow-lg animate-pulse">
          Destaque
        </div>
      ` : ''}
      
      <!-- Indicador de esgotado -->
      ${esgotado ? `
        <div class="sold-out-overlay absolute inset-0 bg-black/60 rounded-2xl flex items-center justify-center backdrop-blur-sm">
          <div class="text-center">
            <div class="text-white font-bold text-lg mb-1">Esgotado</div>
            <div class="text-white/80 text-sm">Em breve</div>
          </div>
        </div>
      ` : ''}
    </div>
    
    <!-- Informações do produto -->
    <div class="product-info relative z-10 flex flex-col items-center w-full flex-grow">
      <h4 class="product-title text-lg font-bold mb-3 text-primary text-center line-clamp-2 group-hover:text-secondary transition-colors duration-300 leading-snug">
        ${produto.nome}
      </h4>
      
      <!-- Preço com destaque -->
      <div class="flex items-center gap-2 mb-4">
        <span class="product-price text-2xl font-black bg-gradient-to-r from-secondary via-accent to-primary bg-clip-text text-transparent">
          ${formatarMoeda(produto.valor)}
        </span>
        ${produto.valor > 100 ? '<span class="text-xs text-green-600 font-semibold bg-green-50 px-2 py-1 rounded-full">Frete grátis</span>' : ''}
      </div>
      
      <!-- Cores e tamanhos (simplificado) -->
      <div class="flex flex-col items-center w-full mb-4">
        <input type="hidden" class="input-cor-selecionada" data-produto="${produto.id}" value="">
        <input type="hidden" class="input-tamanho-selecionado" data-produto="${produto.id}" value="">
      </div>
      
      <!-- Botão de compra -->
      <button class="btn-buy relative w-full py-4 px-6 rounded-2xl font-bold text-white shadow-lg transition-all duration-300 flex items-center justify-center gap-3 text-sm group/button mt-auto btn-comprar overflow-hidden ${esgotado ? 'opacity-50 cursor-not-allowed bg-gray-400' : 'bg-gradient-to-r from-primary via-slate-600 to-slate-700 hover:from-secondary hover:to-accent hover:scale-105'}" 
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

// Sobrescrever a função renderCard do main.js
window.addEventListener('DOMContentLoaded', () => {
  // Aguardar um pouco para garantir que o main.js foi carregado
  setTimeout(() => {
    if (window.renderProdutosGenero) {
      // Se a função existe, vamos redefinir a renderCard

    }
  }, 100);
});
