// mobile-menu.js - Menu mobile responsivo para todas as páginas Moovy

// Estilos CSS para o menu mobile
const mobileMenuStyles = `
<style>
/* Menu mobile moderno */
.mobile-menu {
  position: fixed;
  top: 0;
  right: 0;
  width: 100%;
  height: 100vh;
  z-index: 9999;
  transform: translateX(100%);
  transition: transform 0.3s ease-in-out;
}

.mobile-menu.open {
  transform: translateX(0);
}

.mobile-menu-content {
  position: relative;
  width: 280px;
  height: 100%;
  background: white;
  box-shadow: -4px 0 20px rgba(0, 0, 0, 0.1);
  margin-left: auto;
  z-index: 10001;
  display: flex;
  flex-direction: column;
}

.mobile-menu-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  z-index: 10000;
}

.mobile-menu-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
}

.mobile-menu-nav {
  flex: 1;
  padding: 1rem 0;
  overflow-y: auto;
}

.mobile-menu-link {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem 1.5rem;
  color: #374151;
  font-weight: 500;
  text-decoration: none;
  transition: all 0.2s ease;
  border-left: 3px solid transparent;
}

.mobile-menu-link:hover {
  background: #f3f4f6;
  color: #e11d48;
  border-left-color: #e11d48;
}

.mobile-menu-link.active {
  background: #fef2f2;
  color: #e11d48;
  border-left-color: #e11d48;
  font-weight: 600;
}

/* Responsividade */
@media (min-width: 1024px) {
  .mobile-menu {
    display: none !important;
  }
}
</style>
`;

// HTML do menu mobile
const mobileMenuHTML = `
<div id="mobile-menu" class="mobile-menu lg:hidden">
  <div class="mobile-menu-content">
    <div class="mobile-menu-header">
      <div class="flex items-center gap-3">
        <img src="/imagem/Logomarca.jpeg" alt="Moovy Logo" class="w-8 h-8 rounded-lg">
        <span class="text-xl font-bold text-primary">Moovy</span>
      </div>
      <button id="close-menu" class="p-2 rounded-lg hover:bg-gray-100 transition-colors" title="Fechar menu">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
    <nav class="mobile-menu-nav">
      <a href="/" class="mobile-menu-link" data-page="home">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
        Home
      </a>
      <a href="/feminino.html" class="mobile-menu-link" data-page="feminino">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
        Feminino
      </a>
      <a href="/masculino.html" class="mobile-menu-link" data-page="masculino">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
        Masculino
      </a>
      <a href="/cadastro.html" class="mobile-menu-link" data-page="cadastro">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
        </svg>
        Cadastro
      </a>
      <a href="/login.html" class="mobile-menu-link" data-page="login">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
        </svg>
        Login
      </a>
      <a href="/carrinho.html" class="mobile-menu-link" data-page="carrinho">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5M7 13h.01M19 13h.01M7 21a2 2 0 100-4 2 2 0 000 4zM19 21a2 2 0 100-4 2 2 0 000 4z" />
        </svg>
        Carrinho
      </a>
    </nav>
  </div>
  <div class="mobile-menu-overlay"></div>
</div>
`;

// Função para detectar página atual e marcar como ativa
function setActivePage() {
  const currentPath = window.location.pathname;
  const links = document.querySelectorAll('.mobile-menu-link');
  
  links.forEach(link => {
    link.classList.remove('active');
    const page = link.getAttribute('data-page');
    
    if (
      (page === 'home' && (currentPath === '/' || currentPath === '/index.html')) ||
      (page === 'feminino' && currentPath.includes('/feminino.html')) ||
      (page === 'masculino' && currentPath.includes('/masculino.html')) ||
      (page === 'cadastro' && currentPath.includes('/cadastro.html')) ||
      (page === 'login' && currentPath.includes('/login.html')) ||
      (page === 'carrinho' && currentPath.includes('/carrinho.html'))
    ) {
      link.classList.add('active');
    }
  });
}

// Função para inicializar o menu mobile
function initMobileMenu() {
  // Adicionar estilos CSS
  if (!document.querySelector('#mobile-menu-styles')) {
    const styleElement = document.createElement('div');
    styleElement.id = 'mobile-menu-styles';
    styleElement.innerHTML = mobileMenuStyles;
    document.head.appendChild(styleElement);
  }
  
  // Adicionar HTML do menu se não existir
  if (!document.querySelector('#mobile-menu')) {
    const header = document.querySelector('header');
    if (header) {
      header.insertAdjacentHTML('afterend', mobileMenuHTML);
    }
  }
  
  // Configurar eventos
  const menuBtn = document.getElementById('menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const closeMenu = document.getElementById('close-menu');
  const mobileMenuOverlay = document.querySelector('.mobile-menu-overlay');
  
  function openMobileMenu() {
    if (mobileMenu) {
      mobileMenu.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
  }
  
  function closeMobileMenu() {
    if (mobileMenu) {
      mobileMenu.classList.remove('open');
      document.body.style.overflow = '';
    }
  }
  
  if (menuBtn) {
    menuBtn.addEventListener('click', openMobileMenu);
  }
  
  if (closeMenu) {
    closeMenu.addEventListener('click', closeMobileMenu);
  }
  
  if (mobileMenuOverlay) {
    mobileMenuOverlay.addEventListener('click', closeMobileMenu);
  }
  
  // Fechar menu ao pressionar ESC
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenu && mobileMenu.classList.contains('open')) {
      closeMobileMenu();
    }
  });
  
  // Definir página ativa
  setActivePage();
}

// Inicializar quando o DOM estiver carregado
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initMobileMenu);
} else {
  initMobileMenu();
}

// Exportar funções para uso global
window.MobileMenu = {
  init: initMobileMenu,
  open: () => document.getElementById('mobile-menu')?.classList.add('open'),
  close: () => document.getElementById('mobile-menu')?.classList.remove('open'),
  setActive: setActivePage
};
