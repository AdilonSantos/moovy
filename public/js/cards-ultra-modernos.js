// Cards Ultra Modernos Override - Moovy 2025
(function() {
    'use strict';
    

    
    // Função para formatar moeda brasileira
    function formatarMoeda(valor) {
        if (valor === null || valor === undefined || isNaN(valor)) {
            return 'R$ 0,00';
        }
        return `R$ ${valor.toFixed(2).replace('.', ',')}`;
    }
    
    // Aguarda o DOM estar pronto
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initModernCards);
    } else {
        initModernCards();
    }
    
    function initModernCards() {
        // Intercepta e melhora a função renderCard original
        if (window.api) {

            enhanceExistingCards();
            observeNewCards();
        } else {
            // Aguarda a API estar disponível
            setTimeout(initModernCards, 500);
        }
    }
    
    // Função para criar template de card ultra moderno
    function createModernCardTemplate(produto) {
                // Lógica e visual do card da página feminino
                let esgotado = true;
                if (produto.cores_tamanhos && Array.isArray(produto.cores_tamanhos)) {
                    esgotado = produto.cores_tamanhos.length === 0 || 
                                         produto.cores_tamanhos.every(item => !item.qtd || item.qtd <= 0);
                } else {
                    esgotado = true;
                }
                return `
                <div class="group glass rounded-3xl overflow-hidden hover-lift card-shine transition-all duration-300">
                    <div class="aspect-w-1 aspect-h-1 bg-gray-200 rounded-t-3xl overflow-hidden relative">
                        ${produto.imagem ? 
                            `<img src="/imagem/${produto.imagem}" alt="${produto.nome}" class="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300">` :
                            `<div class="w-full h-64 bg-gradient-to-br from-pink-100 to-purple-100 flex items-center justify-center">
                                <span class="text-4xl">👕</span>
                            </div>`
                        }
                        ${esgotado ? '<div class="absolute top-4 right-4 bg-red-500 text-white px-3 py-1 rounded-full text-xs font-bold">Esgotado</div>' : ''}
                        ${produto.destaque === 'sim' ? 
                            `<div class="absolute top-3 left-3 px-3 py-1 bg-gradient-to-r from-secondary to-accent text-white text-xs font-bold rounded-full">
                                DESTAQUE
                            </div>` : ''
                        }
                    </div>
                    <div class="p-6">
                        <h3 class="text-lg font-bold text-primary mb-2 group-hover:text-secondary transition-colors duration-300">${produto.nome}</h3>
                        <div class="mb-4">
                            <p class="text-xl font-black text-neutral-800">${formatarMoeda(parseFloat(produto.valor))}</p>
                            ${(typeof produto.valor === 'number' && produto.parcelas && Number(produto.parcelas) > 1) ? 
                                `<p class=\"text-sm text-neutral-800\">ou ${produto.parcelas}x de ${formatarMoeda(produto.valor / produto.parcelas)}</p>` 
                                : ''
                            }
                        </div>
                        <button class="w-full px-4 py-3 bg-gradient-to-r from-secondary to-accent text-white font-semibold rounded-xl hover:shadow-glow transition-all duration-300 hover-lift disabled:opacity-50 disabled:cursor-not-allowed" onclick="window.location.href='https://localhost/produto.html?id=${produto.id}'" ${esgotado ? 'disabled' : ''}>
                            <span class="flex items-center justify-center gap-2">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5M7 13h.01M19 13h.01M7 21a2 2 0 100-4 2 2 0 000 4zM19 21a2 2 0 100-4 2 2 0 000 4z"/>
                                </svg>
                                ${esgotado ? 'Indisponível' : 'Comprar'}
                            </span>
                        </button>
                    </div>
                </div>
                `;
    }
    
    // Função para renderizar cores modernas
    function renderCoresModernas(produto) {
        if (!produto.cores_tamanhos || produto.estoque <= 0) return '';
        
        const variacoes = produto.cores_tamanhos.split(' / ');
        const corMap = {
            'Preto': '#1a1a1a', 'Branco': '#ffffff', 'Cinza': '#6b7280',
            'Vermelho': '#e11d48', 'Rosa': '#f472b6', 'Azul': '#2563eb',
            'Verde': '#22c55e', 'Amarelo': '#fbbf24', 'Laranja': '#f59e42',
            'Marrom': '#a0522d', 'Bege': '#f5f5dc', 'Lilás': '#a78bfa',
            'Roxo': '#7c3aed', 'Offwhite': '#f8fafc', 'Off-white': '#f8fafc',
            'Nude': '#f3e5ab', 'Prata': '#d1d5db', 'Dourado': '#facc15',
            'Azul Marinho': '#1e293b', 'Verde Militar': '#4b5320'
        };
        
        const coresHtml = variacoes.slice(0, 6).map(cor => {
            const corCSS = corMap[cor.trim()] || '#e5e7eb';
            return `<div class="w-6 h-6 rounded-full border-2 border-white shadow-md hover:scale-125 transition-all duration-300 cursor-pointer" 
                         style="background-color: ${corCSS}" 
                         title="${cor.trim()}"
                         ${corCSS === '#ffffff' ? 'style="background-color: #ffffff; border-color: #d1d5db"' : ''}></div>`;
        }).join('');
        
        return `
        <div class="flex flex-wrap justify-center gap-2 mb-3">
            ${coresHtml}
            ${variacoes.length > 6 ? `<span class="text-xs text-gray-500 self-center">+${variacoes.length - 6} cores</span>` : ''}
        </div>`;
    }
    
    // Verifica se é produto novo (últimos 30 dias)
    function isNewProduct(produto) {
        if (!produto.data_criacao) return Math.random() > 0.8; // Fallback aleatório
        const created = new Date(produto.data_criacao);
        const now = new Date();
        const diffTime = Math.abs(now - created);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays <= 30;
    }
    
    // Melhora cards existentes no DOM
    function enhanceExistingCards() {
        const existingCards = document.querySelectorAll('.card-home');
        existingCards.forEach((card, index) => {
            // Adiciona delay de animação escalonado
            card.style.animationDelay = `${index * 0.1}s`;
            
            // Adiciona classe de animação
            card.classList.add('animate-on-scroll');
            
            // Melhora interações
            enhanceCardInteractions(card);
        });
        
        // Inicia animação de entrada
        setTimeout(() => {
            existingCards.forEach(card => {
                card.classList.add('visible');
            });
        }, 100);
    }
    
    // Observa novos cards sendo adicionados
    function observeNewCards() {
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                mutation.addedNodes.forEach((node) => {
                    if (node.nodeType === 1 && node.classList.contains('card-home')) {
                        enhanceCardInteractions(node);
                    }
                });
            });
        });
        
        const container = document.getElementById('produtos-feminino');
        if (container) {
            observer.observe(container, { childList: true });
        }
    }
    
    // Adiciona interações avançadas aos cards
    function enhanceCardInteractions(card) {
        // Efeito parallax sutil no hover
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateX = (y - centerY) / 20;
            const rotateY = (centerX - x) / 20;
            
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-10px) scale(1.02)`;
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
        
        // Efeito de clique
        card.addEventListener('click', (e) => {
            if (e.target.tagName !== 'BUTTON') {
                card.style.animation = 'none';
                card.offsetHeight; // Trigger reflow
                card.style.animation = 'cardClick 0.3s ease-out';
            }
        });
    }
    
    // Adiciona animações CSS dinâmicas
    function addDynamicStyles() {
        if (document.getElementById('modern-cards-styles')) return;
        
        const styles = `
        <style id="modern-cards-styles">
        @keyframes cardClick {
            0% { transform: scale(1); }
            50% { transform: scale(0.98); }
            100% { transform: scale(1); }
        }
        
        .animate-on-scroll {
            opacity: 0;
            transform: translateY(50px);
            transition: all 0.8s cubic-bezier(0.165, 0.84, 0.44, 1);
        }
        
        .animate-on-scroll.visible {
            opacity: 1;
            transform: translateY(0);
        }
        
        .card-home .btn-buy:hover {
            background: linear-gradient(135deg, #f59e42 0%, #e11d48 100%) !important;
        }
        
        .card-home:hover .image-container img {
            filter: brightness(1.1) contrast(1.05) saturate(1.1);
        }
        
        /* Melhorias responsivas */
        @media (max-width: 768px) {
            .card-home {
                min-height: 24rem !important;
            }
            
            .card-home .image-container {
                min-height: 16rem !important;
                max-height: 16rem !important;
            }
        }
        </style>`;
        
        document.head.insertAdjacentHTML('beforeend', styles);
    }
    
    // Intersection Observer para animações
    function setupScrollAnimations() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });
        
        // Observa cards existentes e futuros
        const observeCards = () => {
            document.querySelectorAll('.card-home.animate-on-scroll').forEach((card) => {
                observer.observe(card);
            });
        };
        
        observeCards();
        
        // Re-observa quando novos cards são adicionados
        setInterval(observeCards, 2000);
    }
    
    // Inicialização
    addDynamicStyles();
    setupScrollAnimations();
    

})();
