/**
 * 📞 FOOTER DINÂMICO - DADOS DE CONTATO
 * 
 * Carrega automaticamente os dados de contato do painel admin
 * e atualiza os footers de todas as páginas do site
 */

class FooterDinamico {
    constructor() {
        this.config = {};
        this.debug = true; // Para facilitar debugging
        this.init();
    }

    log(message, data = null) {
        if (this.debug) {
            // ...existing code...
        }
    }

    async init() {
        this.log('🚀 Inicializando Footer Dinâmico...');
        await this.carregarConfiguracoes();
        this.atualizarFooter();
    }

    async carregarConfiguracoes() {
        try {
            this.log('📡 Carregando configurações da API...');
            const response = await fetch('/api/admin/config');
            const data = await response.json();
            
            if (data.success) {
                this.config = data.config;
                this.log('✅ Configurações carregadas com sucesso!', this.config);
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
            },
            contato: {
                telefone1: '(71) 99605-0525',
                telefone2: '',
                whatsapp: '(71) 99605-0525',
                email: 'moovycomercial@gmail.com',
                horario: 'Seg-Sex: 9h às 18h',
                instagram: '@moovy_oficial',
                facebook: 'moovy.oficial'
            }
        };
    }

    atualizarFooter() {
        const footer = document.querySelector('footer');
        if (!footer) {
            this.log('❌ Footer não encontrado na página');
            return;
        }

        this.log('🔄 Atualizando footer...');

        // Atualizar dados da loja
        this.atualizarDadosLoja();
        
        // Atualizar seção de contato
        this.atualizarSecaoContato();
        
        // Atualizar redes sociais se existirem
        this.atualizarRedesSociais();

        this.log('✅ Footer atualizado com sucesso!');
    }

    atualizarDadosLoja() {
        const loja = this.config.loja || {};
        this.log('📝 Atualizando dados da loja...', loja);
        
        // Atualizar nome da loja
        const nomeLoja = document.querySelector('footer h3');
        if (nomeLoja && loja.nome) {
            this.log(`📝 Atualizando nome: ${nomeLoja.textContent} → ${loja.nome}`);
            nomeLoja.textContent = loja.nome;
        }

        // Atualizar slogan - buscar o elemento p que vem depois do h3
        const sloganElement = document.querySelector('footer h3 + p');
        if (sloganElement && loja.slogan) {
            this.log(`📝 Atualizando slogan: ${sloganElement.textContent} → ${loja.slogan}`);
            sloganElement.textContent = loja.slogan;
        }
    }

    atualizarSecaoContato() {
        const contato = this.config.contato || {};
        this.log('📞 Atualizando dados de contato...', contato);
        
        // Atualizar WhatsApp
        this.atualizarCampoContato('WhatsApp', contato.whatsapp);

        // Atualizar Email  
        this.atualizarCampoContato('Email', contato.email);

        // Adicionar telefone adicional se existir e for diferente do WhatsApp
        if (contato.telefone1 && contato.telefone1 !== contato.whatsapp) {
            this.adicionarTelefoneAdicional(contato.telefone1);
        }

        // Adicionar horário se existir
        if (contato.horario) {
            this.adicionarHorarioAtendimento(contato.horario);
        }
    }

    atualizarCampoContato(label, valor) {
        if (!valor) return;

        const labelElement = this.encontrarElementoPorTexto(label);
        if (labelElement) {
            const container = labelElement.closest('li');
            if (container) {
                const valorElement = container.querySelector('.text-gray-400');
                if (valorElement) {
                    this.log(`📞 Atualizando ${label}: ${valorElement.textContent} → ${valor}`);
                    valorElement.textContent = valor;
                }
            }
        }
    }

    encontrarElementoPorTexto(texto) {
        const elementos = document.querySelectorAll('footer .font-semibold, footer .text-white');
        for (let elemento of elementos) {
            if (elemento.textContent && elemento.textContent.includes(texto)) {
                return elemento;
            }
        }
        return null;
    }

    adicionarTelefoneAdicional(telefone) {
        this.log(`📞 Adicionando telefone adicional: ${telefone}`);
        
        // Encontrar a seção de contato
        const secaoContato = this.encontrarSecaoContato();
        if (!secaoContato) {
            this.log('❌ Seção de contato não encontrada');
            return;
        }

        const lista = secaoContato.querySelector('ul');
        if (!lista) {
            this.log('❌ Lista de contatos não encontrada');
            return;
        }

        // Verificar se já existe
        const telefoneExistente = this.encontrarElementoPorTexto('Telefone');
        if (telefoneExistente) {
            this.log('⚠️ Telefone adicional já existe');
            return;
        }

        const telefoneHtml = `
            <li class="flex items-start gap-3 text-gray-300">
                <div class="bg-secondary/20 rounded-lg p-2 mt-1">
                    <svg class="w-5 h-5 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
                    </svg>
                </div>
                <div>
                    <div class="font-semibold text-white">Telefone</div>
                    <div class="text-sm text-gray-400">${telefone}</div>
                </div>
            </li>`;

        lista.insertAdjacentHTML('beforeend', telefoneHtml);
        this.log('✅ Telefone adicional adicionado com sucesso');
    }

    adicionarHorarioAtendimento(horario) {
        this.log(`🕒 Adicionando horário de atendimento: ${horario}`);
        
        const secaoContato = this.encontrarSecaoContato();
        if (!secaoContato) return;

        const lista = secaoContato.querySelector('ul');
        if (!lista) return;

        // Verificar se já existe
        const horarioExistente = this.encontrarElementoPorTexto('Horário');
        if (horarioExistente) {
            this.log('⚠️ Horário já existe');
            return;
        }

        const horarioHtml = `
            <li class="flex items-start gap-3 text-gray-300">
                <div class="bg-secondary/20 rounded-lg p-2 mt-1">
                    <svg class="w-5 h-5 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                </div>
                <div>
                    <div class="font-semibold text-white">Horário</div>
                    <div class="text-sm text-gray-400">${horario}</div>
                </div>
            </li>`;

        lista.insertAdjacentHTML('beforeend', horarioHtml);
        this.log('✅ Horário adicionado com sucesso');
    }

    encontrarSecaoContato() {
        // Buscar por h4 que contenha "Contato"
        const h4Elements = document.querySelectorAll('footer h4');
        for (let h4 of h4Elements) {
            if (h4.textContent && h4.textContent.includes('Contato')) {
                return h4.parentElement;
            }
        }
        return null;
    }

    atualizarRedesSociais() {
        const contato = this.config.contato || {};
        this.log('📱 Verificando redes sociais...', { instagram: contato.instagram, facebook: contato.facebook });
        
        // Verificar se já existe seção de redes sociais
        let redesSociais = document.querySelector('.redes-sociais');
        
        if (!redesSociais && (contato.instagram || contato.facebook)) {
            this.criarSecaoRedesSociais(contato);
        }
    }

    criarSecaoRedesSociais(contato) {
        this.log('📱 Criando seção de redes sociais...');
        
        const footer = document.querySelector('footer');
        if (!footer) return;

        const gridContainer = footer.querySelector('.grid');
        if (!gridContainer) return;

        // Verificar se é um grid de 3 colunas e expandir para 4
        if (gridContainer.classList.contains('lg:grid-cols-3')) {
            gridContainer.classList.remove('lg:grid-cols-3');
            gridContainer.classList.add('lg:grid-cols-4');
            this.log('📱 Grid expandido para 4 colunas');
        }

        let redesSociaisHtml = `
            <div class="redes-sociais">
                <h4 class="text-xl font-bold mb-6 text-white">Redes Sociais</h4>
                <ul class="space-y-4">`;

        if (contato.instagram) {
            const instagramUser = contato.instagram.replace('@', '');
            redesSociaisHtml += `
                <li>
                    <a href="https://instagram.com/${instagramUser}" target="_blank" 
                       class="text-gray-300 hover:text-secondary transition-colors duration-300 flex items-center gap-3 text-base group">
                        <div class="bg-secondary/20 rounded-lg p-2">
                            <svg class="w-5 h-5 text-secondary" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M12.017 0C8.396 0 7.989.013 7.041.048 6.094.082 5.52.204 5.021.43c-.513.235-.947.548-1.381.982C3.206 1.846 2.893 2.28 2.658 2.793c-.226.499-.348 1.073-.382 2.02C2.241 5.761 2.228 6.168 2.228 9.789v4.422c0 3.621.013 4.028.048 4.976.034.947.156 1.521.382 2.02.235.513.548.947.982 1.381.434.434.868.747 1.381.982.499.226 1.073.348 2.02.382.948.035 1.355.048 4.976.048h4.422c3.621 0 4.028-.013 4.976-.048.947-.034 1.521-.156 2.02-.382.513-.235.947-.548 1.381-.982.434-.434.747-.868.982-1.381.226-.499.348-1.073.382-2.02.035-.948.048-1.355.048-4.976V9.789c0-3.621-.013-4.028-.048-4.976-.034-.947-.156-1.521-.382-2.02-.235-.513-.548-.947-.982-1.381C19.154 1.893 18.72 1.58 18.207 1.345c-.499-.226-1.073-.348-2.02-.382C15.239.013 14.832 0 11.211 0h.806zm0 2.16c3.561 0 3.983.013 5.389.048.945.034 1.459.154 1.801.256.453.176.778.388 1.119.729.341.341.553.666.729 1.119.102.342.222.856.256 1.801.035 1.406.048 1.828.048 5.389s-.013 3.983-.048 5.389c-.034.945-.154 1.459-.256 1.801-.176.453-.388.778-.729 1.119-.341.341-.666.553-1.119.729-.342.102-.856.222-1.801.256-1.406.035-1.828.048-5.389.048s-3.983-.013-5.389-.048c-.945-.034-1.459-.154-1.801-.256-.453-.176-.778-.388-1.119-.729-.341-.341-.553-.666-.729-1.119-.102-.342-.222-.856-.256-1.801-.035-1.406-.048-1.828-.048-5.389s.013-3.983.048-5.389c.034-.945.154-1.459.256-1.801.176-.453.388-.778.729-1.119.341-.341.666-.553 1.119-.729.342-.102.856-.222 1.801-.256 1.406-.035 1.828-.048 5.389-.048z"/>
                                <path d="M12.017 5.838A6.162 6.162 0 1 0 18.179 12 6.162 6.162 0 0 0 12.017 5.838zm0 10.162A4.002 4.002 0 1 1 16.019 12 4.002 4.002 0 0 1 12.017 15.998z"/>
                                <circle cx="18.406" cy="5.594" r="1.44"/>
                            </svg>
                        </div>
                        <span>${contato.instagram}</span>
                    </a>
                </li>`;
        }

        if (contato.facebook) {
            redesSociaisHtml += `
                <li>
                    <a href="https://facebook.com/${contato.facebook}" target="_blank"
                       class="text-gray-300 hover:text-secondary transition-colors duration-300 flex items-center gap-3 text-base group">
                        <div class="bg-secondary/20 rounded-lg p-2">
                            <svg class="w-5 h-5 text-secondary" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                            </svg>
                        </div>
                        <span>Facebook</span>
                    </a>
                </li>`;
        }

        redesSociaisHtml += `
                </ul>
            </div>`;

        gridContainer.insertAdjacentHTML('beforeend', redesSociaisHtml);
        this.log('✅ Seção de redes sociais criada com sucesso');
    }
}

// Aguardar DOM e inicializar
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new FooterDinamico();
    });
} else {
    // DOM já carregado
    new FooterDinamico();
}

// Tornar disponível globalmente para debug
window.FooterDinamico = FooterDinamico;
