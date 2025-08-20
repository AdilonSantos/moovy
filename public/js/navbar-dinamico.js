/**
 * 🏪 NAVBAR DINÂMICO - NOME DA LOJA
 * 
 * Carrega automaticamente o nome e slogan da loja do painel admin
 * e atualiza os navbars de todas as páginas do site e admin
 */

class NavbarDinamico {
    constructor() {
        this.config = {};
        this.debug = true;
        this.init();
    }

    log(message, data = null) {
        if (this.debug) {
            // ...existing code...
        }
    }

    async init() {
        this.log('🚀 Inicializando Navbar Dinâmico...');
        await this.carregarConfiguracoes();
        this.atualizarNavbar();
        this.atualizarTituloPagina();
    }

    async carregarConfiguracoes() {
        try {
            this.log('📡 Carregando configurações da API...');
            const response = await fetch('/api/admin/config');
            const data = await response.json();
            
            if (data.success) {
                this.config = data.config;
                this.log('✅ Configurações carregadas com sucesso!', this.config.loja);
            } else {
                this.log('⚠️ Erro na resposta da API:', data.error);
                this.usarDadosPadrao();
            }
        } catch (error) {
            this.log('❌ Erro de conexão, usando dados padrão:', error.message);
            this.usarDadosPadrao();
        }
    }

    usarDadosPadrao() {
        this.log('🔄 Usando dados padrão...');
        this.config = {
            loja: {
                nome: 'Moovy',
                slogan: 'Oficial'
            }
        };
    }

    atualizarNavbar() {
        this.log('🔄 Atualizando navbar...');
        
        const loja = this.config.loja || {};
        const nomeLoja = loja.nome || 'Moovy';
        const sloganLoja = loja.slogan || 'Oficial';

        // Atualizar navbar principal (desktop)
        this.atualizarNavbarDesktop(nomeLoja, sloganLoja);
        
        // Atualizar navbar mobile
        this.atualizarNavbarMobile(nomeLoja);
        
        // Atualizar navbar admin (se for página admin)
        this.atualizarNavbarAdmin(nomeLoja);

        this.log('✅ Navbar atualizado com sucesso!');
    }

    atualizarNavbarDesktop(nome, slogan) {
        // Encontrar o elemento do nome da loja no navbar desktop
        const nomeElements = document.querySelectorAll('header span.text-2xl, header span.text-3xl');
        
        nomeElements.forEach(element => {
            if (element.textContent.includes('Moovy') || element.classList.contains('loja-nome')) {
                this.log(`📝 Atualizando nome desktop: ${element.textContent} → ${nome}`);
                element.textContent = nome;
                element.classList.add('loja-nome'); // Marcar para futuras atualizações
            }
        });

        // Encontrar o elemento do slogan
        const sloganElements = document.querySelectorAll('header span.text-sm');
        
        sloganElements.forEach(element => {
            if (element.textContent.includes('Oficial') || element.classList.contains('loja-slogan')) {
                this.log(`📝 Atualizando slogan desktop: ${element.textContent} → ${slogan}`);
                element.textContent = slogan;
                element.classList.add('loja-slogan'); // Marcar para futuras atualizações
            }
        });
    }

    atualizarNavbarMobile(nome) {
        // Encontrar o elemento do nome da loja no navbar mobile
        const mobileNameElements = document.querySelectorAll('#mobile-menu span.text-xl, .mobile-menu-header span');
        
        mobileNameElements.forEach(element => {
            if (element.textContent.includes('Moovy') || element.classList.contains('loja-nome-mobile')) {
                this.log(`📱 Atualizando nome mobile: ${element.textContent} → ${nome}`);
                element.textContent = nome;
                element.classList.add('loja-nome-mobile'); // Marcar para futuras atualizações
            }
        });
    }

    atualizarNavbarAdmin(nome) {
        // Verificar se é uma página admin
        if (!this.isPaginaAdmin()) return;

        this.log('🔧 Atualizando navbar admin...');

        // Atualizar título da página admin no header
        const adminHeaders = document.querySelectorAll('header h1, .header h1');
        adminHeaders.forEach(h1 => {
            const originalText = h1.textContent;
            if (originalText.includes('Moovy') || originalText.includes('Admin')) {
                // Preservar ícones se existirem
                const icon = h1.querySelector('i');
                if (icon) {
                    const iconClass = icon.className;
                    const textPart = originalText.replace(/Admin\s*\w*|Moovy\s*\w*/gi, `Admin ${nome}`);
                    h1.innerHTML = `<i class="${iconClass}"></i> ${textPart.replace(/Admin\s+Admin/gi, 'Admin')}`;
                } else {
                    h1.textContent = originalText.replace(/Admin\s*\w*|Moovy\s*\w*/gi, `Admin ${nome}`);
                }
                this.log(`🔧 Header admin atualizado: ${h1.textContent}`);
            }
        });

        // Atualizar footer das páginas admin
        const adminFooters = document.querySelectorAll('footer .font-semibold, footer span');
        adminFooters.forEach(element => {
            if (element.textContent.includes('Moovy')) {
                const newText = element.textContent.replace(/Moovy/g, nome);
                element.textContent = newText;
                this.log(`🔧 Footer admin atualizado: ${newText}`);
            }
        });

        // Atualizar título da página (se mencionou Moovy)
        const title = document.querySelector('title');
        if (title && title.textContent.includes('Moovy')) {
            const newTitle = title.textContent.replace(/Moovy/g, nome);
            title.textContent = newTitle;
            this.log(`🔧 Title admin atualizado: ${newTitle}`);
        }

        // Atualizar breadcrumbs ou navegação
        const navElements = document.querySelectorAll('.breadcrumb, .nav-brand, .brand-name, nav a');
        navElements.forEach(element => {
            if (element.textContent.includes('Moovy')) {
                const newText = element.textContent.replace(/Moovy/g, nome);
                element.textContent = newText;
                this.log(`🔧 Nav element atualizado: ${newText}`);
            }
        });
    }

    atualizarTituloPagina() {
        const loja = this.config.loja || {};
        const nomeLoja = loja.nome || 'Moovy';
        
        // Atualizar título da página (tag title)
        const titleElement = document.querySelector('title');
        if (titleElement && titleElement.textContent.includes('Moovy')) {
            const novoTitulo = titleElement.textContent.replace(/Moovy/g, nomeLoja);
            titleElement.textContent = novoTitulo;
            this.log(`📄 Título da página atualizado: ${novoTitulo}`);
        }
    }

    isPaginaAdmin() {
        // Verificar múltiplos indicadores de página admin
        const isAdminPath = window.location.pathname.includes('/admin/');
        const isAdminHost = window.location.hostname.includes('admin');
        const hasAdminClass = document.querySelector('body[class*="admin"]') !== null;
        const hasAdminTitle = document.title.includes('Admin');
        const hasAdminElements = document.querySelector('[class*="admin"], #admin, .admin-panel') !== null;
        
        const isAdmin = isAdminPath || isAdminHost || hasAdminClass || hasAdminTitle || hasAdminElements;
        
        this.log(`🔍 Verificação admin: path=${isAdminPath}, host=${isAdminHost}, class=${hasAdminClass}, title=${hasAdminTitle}, elements=${hasAdminElements} → ${isAdmin}`);
        
        return isAdmin;
    }

    // Método para atualização manual
    async atualizarManualmente() {
        this.log('🔄 Atualização manual solicitada...');
        await this.carregarConfiguracoes();
        this.atualizarNavbar();
        this.atualizarTituloPagina();
    }
}

// Aguardar DOM e inicializar
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.navbarDinamico = new NavbarDinamico();
    });
} else {
    // DOM já carregado
    window.navbarDinamico = new NavbarDinamico();
}

// Escutar mudanças na API (se houver sistema de notificações)
window.addEventListener('lojaConfigUpdated', () => {
    if (window.navbarDinamico) {
        window.navbarDinamico.atualizarManualmente();
    }
});

// Tornar disponível globalmente
window.NavbarDinamico = NavbarDinamico;
