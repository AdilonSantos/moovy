// perfil.js - JavaScript para gerenciar perfil do site

// Dados em memória (em produção, viriam do backend)
let configSite = {
    loja: {
        nome: 'Moovy',
        slogan: 'Moda Moderna e Estilosa',
        logo: 'https://i.imgur.com/1Q9Z1Zm.png',
        cnpj: '',
        ie: '',
        endereco: ''
    },
    mercadopago: {
        accessToken: '',
        publicKey: '',
        webhook: ''
    },
    email: {
        provider: 'gmail',
        remetente: 'adilonalmeidasantos@gmail.com',
        senha: 'ajox spac ydpi siks',
        nome: 'Moovy',
        admin: 'adilonalmeidasantos@gmail.com'
    },
    contato: {
        telefone1: '',
        telefone2: '',
        whatsapp: '',
        email: '',
        horario: '',
        instagram: '',
        facebook: ''
    }
};

let usuarios = [
    {
        id: 1,
        usuario: 'admin',
        nivel: 'admin',
        ultimoAcesso: '2025-01-15 10:30',
        status: 'ativo'
    }
];

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    carregarConfiguracoes();
    carregarUsuarios();
    configurarEventos();
    configurarMascaras();
});

// Função para abrir tabs
function openTab(evt, tabName) {
    // Esconder todos os conteúdos
    const tabContents = document.getElementsByClassName('tab-content');
    for (let i = 0; i < tabContents.length; i++) {
        tabContents[i].classList.remove('active');
    }

    // Remover classe active de todos os botões
    const tabButtons = document.getElementsByClassName('tab-button');
    for (let i = 0; i < tabButtons.length; i++) {
        tabButtons[i].classList.remove('active');
    }

    // Mostrar conteúdo selecionado e marcar botão como ativo
    document.getElementById(tabName).classList.add('active');
    evt.currentTarget.classList.add('active');
}

// Carregar configurações nos formulários
function carregarConfiguracoes() {
    // Buscar configurações do backend
    fetch('/api/admin/config')
        .then(response => response.json())
        .then(data => {
            if (data.success && data.config) {
                configSite = data.config;
                preencherFormularios();
            } else {
                // Usar dados padrão se não conseguir carregar
                preencherFormularios();
            }
        })
        .catch(error => {
            console.error('Erro ao carregar configurações:', error);
            // Usar dados padrão em caso de erro
            preencherFormularios();
        });
}

// Preencher formulários com os dados carregados
function preencherFormularios() {
    // Configurações da Loja
    if (configSite.loja) {
        document.getElementById('nomeLoja').value = configSite.loja.nome || 'Moovy';
        document.getElementById('sloganLoja').value = configSite.loja.slogan || 'Moda Moderna e Estilosa';
        document.getElementById('logoLoja').value = configSite.loja.logo || 'https://i.imgur.com/1Q9Z1Zm.png';
        document.getElementById('cnpjLoja').value = configSite.loja.cnpj || '';
        document.getElementById('ieLoja').value = configSite.loja.ie || '';
        document.getElementById('enderecoLoja').value = configSite.loja.endereco || '';
    }

    // Configurações Mercado Pago
    if (configSite.mercadopago) {
        document.getElementById('mpAccessToken').value = configSite.mercadopago.accessToken || '';
        document.getElementById('mpPublicKey').value = configSite.mercadopago.publicKey || '';
        document.getElementById('mpWebhook').value = configSite.mercadopago.webhook || '';
    }

    // Configurações Email
    if (configSite.email) {
        document.getElementById('emailProvider').value = configSite.email.provider || 'gmail';
        document.getElementById('emailRemetente').value = configSite.email.remetente || 'adilonalmeidasantos@gmail.com';
        document.getElementById('emailSenha').value = configSite.email.senha || 'ajox spac ydpi siks';
        document.getElementById('emailNome').value = configSite.email.nome || 'Moovy';
        document.getElementById('emailAdmin').value = configSite.email.admin || 'adilonalmeidasantos@gmail.com';
    }

    // Configurações Contato
    if (configSite.contato) {
        document.getElementById('telefone1').value = configSite.contato.telefone1 || '';
        document.getElementById('telefone2').value = configSite.contato.telefone2 || '';
        document.getElementById('whatsapp').value = configSite.contato.whatsapp || '';
        document.getElementById('emailContato').value = configSite.contato.email || '';
        document.getElementById('horarioFuncionamento').value = configSite.contato.horario || '';
        document.getElementById('instagram').value = configSite.contato.instagram || '';
        document.getElementById('facebook').value = configSite.contato.facebook || '';
    }
}

// Carregar usuários na tabela
function carregarUsuarios() {
    fetch('/api/admin/usuarios')
        .then(response => response.json())
        .then(data => {
            if (data.success && data.usuarios) {
                usuarios = data.usuarios;
                renderizarUsuarios();
            } else {
                console.error('Erro ao carregar usuários:', data.error);
                // Usar dados padrão
                renderizarUsuarios();
            }
        })
        .catch(error => {
            console.error('Erro ao carregar usuários:', error);
            // Usar dados padrão
            renderizarUsuarios();
        });
}

// Renderizar tabela de usuários
function renderizarUsuarios() {
    const tbody = document.getElementById('listaUsuarios');
    tbody.innerHTML = '';

    usuarios.forEach(usuario => {
        const tr = document.createElement('tr');
        tr.className = 'border-b border-gray-200 hover:bg-gray-50';
        
        tr.innerHTML = `
            <td class="px-4 py-3 text-sm font-medium text-gray-900">${usuario.usuario}</td>
            <td class="px-4 py-3 text-sm">
                <span class="px-2 py-1 text-xs font-semibold rounded-full ${getNivelColor(usuario.nivel)}">${getNivelText(usuario.nivel)}</span>
            </td>
            <td class="px-4 py-3 text-sm text-gray-500">${usuario.ultimo_acesso || 'Nunca'}</td>
            <td class="px-4 py-3 text-sm">
                <span class="px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(usuario.status)}">${getStatusText(usuario.status)}</span>
            </td>
            <td class="px-4 py-3 text-sm">
                <div class="flex space-x-2">
                    <button onclick="editarUsuario(${usuario.id})" class="text-blue-600 hover:text-blue-900" title="Editar">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button onclick="alterarStatus(${usuario.id})" class="text-yellow-600 hover:text-yellow-900" title="Alterar Status">
                        <i class="fas fa-toggle-on"></i>
                    </button>
                    <button onclick="excluirUsuario(${usuario.id})" class="text-red-600 hover:text-red-900" title="Excluir">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        
        tbody.appendChild(tr);
    });
}

// Configurar eventos dos formulários
function configurarEventos() {
    // Formulário da Loja
    document.getElementById('lojaForm').addEventListener('submit', function(e) {
        e.preventDefault();
        salvarConfiguracoesLoja();
    });

    // Formulário Mercado Pago
    document.getElementById('mercadopagoForm').addEventListener('submit', function(e) {
        e.preventDefault();
        salvarConfiguracoesMercadoPago();
    });

    // Formulário Email
    document.getElementById('emailForm').addEventListener('submit', function(e) {
        e.preventDefault();
        salvarConfiguracoesEmail();
    });

    // Formulário Usuários
    document.getElementById('novoUsuarioForm').addEventListener('submit', function(e) {
        e.preventDefault();
        adicionarUsuario();
    });

    // Formulário Contato
    document.getElementById('contatoForm').addEventListener('submit', function(e) {
        e.preventDefault();
        salvarConfiguracoesContato();
    });
}

// Salvar configurações da loja
async function salvarConfiguracoesLoja() {
    const dados = {
        nome: document.getElementById('nomeLoja').value,
        slogan: document.getElementById('sloganLoja').value,
        logo: document.getElementById('logoLoja').value,
        cnpj: document.getElementById('cnpjLoja').value,
        ie: document.getElementById('ieLoja').value,
        endereco: document.getElementById('enderecoLoja').value
    };

    try {
        const response = await fetch('/api/admin/config/loja', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dados)
        });

        const result = await response.json();
        
        if (result.success) {
            configSite.loja = dados;
            mostrarNotificacao('Configurações da loja salvas com sucesso!', 'success');
            
            // Disparar evento para atualizar navbar dinamicamente
            if (window.navbarDinamico) {
                await window.navbarDinamico.atualizarManualmente();
            }
            
            // Disparar evento customizado para outras partes do sistema
            window.dispatchEvent(new CustomEvent('lojaConfigUpdated', { 
                detail: dados 
            }));
        } else {
            mostrarNotificacao('Erro ao salvar configurações da loja!', 'error');
        }
    } catch (error) {
        mostrarNotificacao('Erro ao salvar configurações da loja!', 'error');
    }
}

// Salvar configurações Mercado Pago
async function salvarConfiguracoesMercadoPago() {
    const dados = {
        accessToken: document.getElementById('mpAccessToken').value,
        publicKey: document.getElementById('mpPublicKey').value,
        webhook: document.getElementById('mpWebhook').value
    };

    try {
        const response = await fetch('/api/admin/config/mercadopago', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dados)
        });

        const result = await response.json();
        
        if (result.success) {
            configSite.mercadopago = dados;
            mostrarNotificacao('Credenciais Mercado Pago salvas com sucesso!', 'success');
        } else {
            mostrarNotificacao('Erro ao salvar credenciais Mercado Pago!', 'error');
        }
    } catch (error) {
        mostrarNotificacao('Erro ao salvar credenciais Mercado Pago!', 'error');
    }
}

// Testar conexão Mercado Pago
window.testarMercadoPago = async function() {
    const accessToken = document.getElementById('mpAccessToken').value;
    if (!accessToken) {
        mostrarNotificacao('Informe o Access Token para testar.', 'error');
        return;
    }
    try {
    const resp = await fetch('/api/admin/config/mercadopago/test', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ accessToken })
        });
        const result = await resp.json();
        if (result.success) {
            const data = result.data;
            mostrarNotificacao('Conexão Mercado Pago OK! Usuário: ' + (data.nickname || data.email), 'success');
        } else {
            mostrarNotificacao(result.error || 'Credencial inválida ou erro de conexão Mercado Pago.', 'error');
        }
    } catch (e) {
        mostrarNotificacao('Erro ao testar conexão Mercado Pago.', 'error');
    }
}

// Salvar configurações de email
async function salvarConfiguracoesEmail() {
    const dados = {
        provider: document.getElementById('emailProvider').value,
        remetente: document.getElementById('emailRemetente').value,
        senha: document.getElementById('emailSenha').value,
        nome: document.getElementById('emailNome').value,
        admin: document.getElementById('emailAdmin').value
    };

    // Validações
    if (!validarEmail(dados.remetente)) {
        mostrarNotificacao('Email remetente inválido!', 'error');
        return;
    }
    
    if (!validarEmail(dados.admin)) {
        mostrarNotificacao('Email admin inválido!', 'error');
        return;
    }

    try {
        const response = await fetch('/api/admin/config/email', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dados)
        });

        const result = await response.json();
        
        if (result.success) {
            configSite.email = dados;
            mostrarNotificacao('Configurações de email salvas com sucesso!', 'success');
        } else {
            mostrarNotificacao(result.error || 'Erro ao salvar configurações de email!', 'error');
        }
    } catch (error) {
        console.error('Erro ao salvar email:', error);
        mostrarNotificacao('Erro ao salvar configurações de email!', 'error');
    }
}

// Salvar configurações de contato
async function salvarConfiguracoesContato() {
    const dados = {
        telefone1: document.getElementById('telefone1').value,
        telefone2: document.getElementById('telefone2').value,
        whatsapp: document.getElementById('whatsapp').value,
        email: document.getElementById('emailContato').value,
        horario: document.getElementById('horarioFuncionamento').value,
        instagram: document.getElementById('instagram').value,
        facebook: document.getElementById('facebook').value
    };

    // Validações
    if (dados.telefone1 && !validarTelefone(dados.telefone1)) {
        mostrarNotificacao('Telefone principal inválido!', 'error');
        return;
    }
    
    if (dados.telefone2 && !validarTelefone(dados.telefone2)) {
        mostrarNotificacao('Telefone secundário inválido!', 'error');
        return;
    }
    
    if (dados.whatsapp && !validarTelefone(dados.whatsapp)) {
        mostrarNotificacao('WhatsApp inválido!', 'error');
        return;
    }
    
    if (dados.email && !validarEmail(dados.email)) {
        mostrarNotificacao('Email de contato inválido!', 'error');
        return;
    }

    try {
        const response = await fetch('/api/admin/config/contato', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dados)
        });

        const result = await response.json();
        
        if (result.success) {
            configSite.contato = dados;
            mostrarNotificacao('Informações de contato salvas com sucesso!', 'success');
        } else {
            mostrarNotificacao('Erro ao salvar informações de contato!', 'error');
        }
    } catch (error) {
        mostrarNotificacao('Erro ao salvar informações de contato!', 'error');
    }
}

// Adicionar novo usuário
async function adicionarUsuario() {
    const usuario = document.getElementById('novoUsuario').value;
    const senha = document.getElementById('novaSenha').value;
    const nivel = document.getElementById('nivelAcesso').value;

    if (!usuario || !senha) {
        mostrarNotificacao('Preencha todos os campos obrigatórios!', 'error');
        return;
    }

    try {
        const response = await fetch('/api/admin/usuarios', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ usuario, senha, nivel })
        });

        const result = await response.json();
        
        if (result.success) {
            carregarUsuarios(); // Recarregar lista
            document.getElementById('novoUsuarioForm').reset();
            mostrarNotificacao('Usuário adicionado com sucesso!', 'success');
        } else {
            mostrarNotificacao(result.error || 'Erro ao adicionar usuário!', 'error');
        }
    } catch (error) {
        console.error('Erro ao adicionar usuário:', error);
        mostrarNotificacao('Erro ao adicionar usuário!', 'error');
    }
}

// Testar conexão PagBank
async function testarPagBank() {
    mostrarNotificacao('Testando conexão com PagBank...', 'info');
    
    try {
        const response = await fetch('/api/admin/test/pagbank', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });

        const result = await response.json();
        
        if (result.success) {
            mostrarNotificacao('Conexão com PagBank testada com sucesso!', 'success');
        } else {
            mostrarNotificacao('Erro ao testar conexão com PagBank!', 'error');
        }
    } catch (error) {
        mostrarNotificacao('Erro ao testar conexão com PagBank!', 'error');
    }
}

// Testar email
async function testarEmail() {
    mostrarNotificacao('Enviando email de teste...', 'info');
    
    try {
        const response = await fetch('/api/admin/test/email', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });

        const result = await response.json();
        
        if (result.success) {
            mostrarNotificacao('Email de teste enviado com sucesso!', 'success');
        } else {
            mostrarNotificacao('Erro ao enviar email de teste: ' + (result.error || 'Erro desconhecido'), 'error');
        }
    } catch (error) {
        mostrarNotificacao('Erro ao enviar email de teste!', 'error');
    }
}

// Funções auxiliares para usuários
function getNivelColor(nivel) {
    switch (nivel) {
        case 'admin': return 'bg-red-100 text-red-800';
        case 'moderador': return 'bg-yellow-100 text-yellow-800';
        default: return 'bg-gray-100 text-gray-800';
    }
}

function getNivelText(nivel) {
    switch (nivel) {
        case 'admin': return 'Administrador';
        case 'moderador': return 'Moderador';
        default: return nivel;
    }
}

function getStatusColor(status) {
    switch (status) {
        case 'ativo': return 'bg-green-100 text-green-800';
        case 'inativo': return 'bg-red-100 text-red-800';
        case 'suspenso': return 'bg-yellow-100 text-yellow-800';
        default: return 'bg-gray-100 text-gray-800';
    }
}

function getStatusText(status) {
    switch (status) {
        case 'ativo': return 'Ativo';
        case 'inativo': return 'Inativo';
        case 'suspenso': return 'Suspenso';
        default: return status;
    }
}

// Gerenciar usuários
function editarUsuario(id) {
    const usuario = usuarios.find(u => u.id === id);
    if (usuario) {
        // Implementar modal de edição
        mostrarNotificacao('Funcionalidade de edição em desenvolvimento!', 'info');
    }
}

async function alterarStatus(id) {
    const usuario = usuarios.find(u => u.id === id);
    if (usuario) {
        const novoStatus = usuario.status === 'ativo' ? 'inativo' : 'ativo';
        
        try {
            const response = await fetch(`/api/admin/usuarios/${id}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: novoStatus })
            });

            const result = await response.json();
            
            if (result.success) {
                usuario.status = novoStatus;
                renderizarUsuarios();
                mostrarNotificacao(`Status do usuário alterado para ${novoStatus}!`, 'success');
            } else {
                mostrarNotificacao(result.error || 'Erro ao alterar status!', 'error');
            }
        } catch (error) {
            console.error('Erro ao alterar status:', error);
            mostrarNotificacao('Erro ao alterar status!', 'error');
        }
    }
}

async function excluirUsuario(id) {
    const usuario = usuarios.find(u => u.id === id);
    if (usuario && usuario.usuario === 'admin') {
        mostrarNotificacao('Não é possível excluir o usuário administrador principal!', 'error');
        return;
    }
    
    confirmarAcao(
        `Tem certeza que deseja excluir o usuário "${usuario.usuario}"?`,
        async () => {
            try {
                const response = await fetch(`/api/admin/usuarios/${id}`, {
                    method: 'DELETE'
                });

                const result = await response.json();
                
                if (result.success) {
                    usuarios = usuarios.filter(u => u.id !== id);
                    renderizarUsuarios();
                    mostrarNotificacao('Usuário excluído com sucesso!', 'success');
                } else {
                    mostrarNotificacao(result.error || 'Erro ao excluir usuário!', 'error');
                }
            } catch (error) {
                console.error('Erro ao excluir usuário:', error);
                mostrarNotificacao('Erro ao excluir usuário!', 'error');
            }
        }
    );
}

// Modal de confirmação
function confirmarAcao(mensagem, callback) {
    document.getElementById('confirmMessage').textContent = mensagem;
    document.getElementById('confirmModal').classList.remove('hidden');
    document.getElementById('confirmModal').classList.add('flex');
    
    document.getElementById('confirmBtn').onclick = () => {
        callback();
        closeModal();
    };
}

function closeModal() {
    document.getElementById('confirmModal').classList.add('hidden');
    document.getElementById('confirmModal').classList.remove('flex');
}

// Toggle password visibility
function togglePassword(fieldId) {
    const field = document.getElementById(fieldId);
    const icon = field.nextElementSibling.querySelector('i');
    
    if (field.type === 'password') {
        field.type = 'text';
        icon.className = 'fas fa-eye-slash';
    } else {
        field.type = 'password';
        icon.className = 'fas fa-eye';
    }
}

// Mostrar notificações
function mostrarNotificacao(mensagem, tipo = 'info') {
    // Criar elemento de notificação
    const notificacao = document.createElement('div');
    notificacao.className = `fixed top-4 right-4 p-4 rounded-lg shadow-lg z-50 ${getNotificationColor(tipo)}`;
    notificacao.innerHTML = `
        <div class="flex items-center">
            <i class="fas ${getNotificationIcon(tipo)} mr-2"></i>
            <span>${mensagem}</span>
            <button onclick="this.parentElement.parentElement.remove()" class="ml-4 text-white hover:text-gray-200">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    
    document.body.appendChild(notificacao);
    
    // Remover após 5 segundos
    setTimeout(() => {
        if (notificacao.parentElement) {
            notificacao.remove();
        }
    }, 5000);
}

function getNotificationColor(tipo) {
    switch (tipo) {
        case 'success': return 'bg-green-500 text-white';
        case 'error': return 'bg-red-500 text-white';
        case 'warning': return 'bg-yellow-500 text-white';
        case 'info': return 'bg-blue-500 text-white';
        default: return 'bg-gray-500 text-white';
    }
}

function getNotificationIcon(tipo) {
    switch (tipo) {
        case 'success': return 'fa-check-circle';
        case 'error': return 'fa-exclamation-circle';
        case 'warning': return 'fa-exclamation-triangle';
        case 'info': return 'fa-info-circle';
        default: return 'fa-bell';
    }
}

// Configurar máscaras para campos de telefone e email
function configurarMascaras() {
    // Máscara para telefones
    const telefoneFields = ['telefone1', 'telefone2', 'whatsapp'];
    telefoneFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            // Adicionar ícone de validação
            const parent = field.parentElement;
            const iconContainer = document.createElement('div');
            iconContainer.className = 'absolute right-3 top-11 flex items-center';
            iconContainer.innerHTML = '<i class="fas fa-check text-green-500 hidden" id="' + fieldId + '_valid"></i><i class="fas fa-times text-red-500 hidden" id="' + fieldId + '_invalid"></i>';
            parent.style.position = 'relative';
            parent.appendChild(iconContainer);
            
            field.addEventListener('input', function(e) {
                let value = e.target.value.replace(/\D/g, '');
                const validIcon = document.getElementById(fieldId + '_valid');
                const invalidIcon = document.getElementById(fieldId + '_invalid');
                
                if (value.length <= 11) {
                    if (value.length <= 10) {
                        // Formato: (11) 1234-5678
                        value = value.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
                    } else {
                        // Formato: (11) 91234-5678
                        value = value.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
                    }
                }
                
                e.target.value = value;
                
                // Validação visual em tempo real
                if (value) {
                    if (validarTelefone(value)) {
                        e.target.classList.remove('border-red-500', 'bg-red-50');
                        e.target.classList.add('border-green-500', 'bg-green-50');
                        validIcon.classList.remove('hidden');
                        invalidIcon.classList.add('hidden');
                    } else {
                        e.target.classList.add('border-red-500', 'bg-red-50');
                        e.target.classList.remove('border-green-500', 'bg-green-50');
                        invalidIcon.classList.remove('hidden');
                        validIcon.classList.add('hidden');
                    }
                } else {
                    e.target.classList.remove('border-red-500', 'bg-red-50', 'border-green-500', 'bg-green-50');
                    e.target.classList.add('border-gray-300');
                    validIcon.classList.add('hidden');
                    invalidIcon.classList.add('hidden');
                }
            });
            
            field.addEventListener('keypress', function(e) {
                // Permite apenas números, backspace, delete, tab, escape, enter
                if (![8, 9, 27, 13, 46].includes(e.keyCode) && 
                    (e.keyCode < 48 || e.keyCode > 57)) {
                    e.preventDefault();
                }
            });
        }
    });
    
    // Validação para emails
    const emailFields = ['emailRemetente', 'emailAdmin', 'emailContato'];
    emailFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            // Adicionar ícone de validação
            const parent = field.parentElement;
            const iconContainer = document.createElement('div');
            iconContainer.className = 'absolute right-3 top-11 flex items-center';
            iconContainer.innerHTML = '<i class="fas fa-check text-green-500 hidden" id="' + fieldId + '_valid"></i><i class="fas fa-times text-red-500 hidden" id="' + fieldId + '_invalid"></i>';
            parent.style.position = 'relative';
            parent.appendChild(iconContainer);
            
            field.addEventListener('blur', function(e) {
                const email = e.target.value;
                const isValid = validarEmail(email);
                const validIcon = document.getElementById(fieldId + '_valid');
                const invalidIcon = document.getElementById(fieldId + '_invalid');
                
                if (email) {
                    if (isValid) {
                        e.target.classList.remove('border-red-500', 'bg-red-50');
                        e.target.classList.add('border-green-500', 'bg-green-50');
                        validIcon.classList.remove('hidden');
                        invalidIcon.classList.add('hidden');
                    } else {
                        e.target.classList.add('border-red-500', 'bg-red-50');
                        e.target.classList.remove('border-green-500', 'bg-green-50');
                        invalidIcon.classList.remove('hidden');
                        validIcon.classList.add('hidden');
                        mostrarNotificacao('Email inválido: ' + email, 'error');
                    }
                } else {
                    e.target.classList.remove('border-red-500', 'bg-red-50', 'border-green-500', 'bg-green-50');
                    e.target.classList.add('border-gray-300');
                    validIcon.classList.add('hidden');
                    invalidIcon.classList.add('hidden');
                }
            });
            
            field.addEventListener('input', function(e) {
                // Remove caracteres inválidos em tempo real
                e.target.value = e.target.value.toLowerCase().trim();
                
                // Reset visual state while typing
                e.target.classList.remove('border-red-500', 'bg-red-50', 'border-green-500', 'bg-green-50');
                e.target.classList.add('border-gray-300');
                const validIcon = document.getElementById(fieldId + '_valid');
                const invalidIcon = document.getElementById(fieldId + '_invalid');
                if (validIcon) validIcon.classList.add('hidden');
                if (invalidIcon) invalidIcon.classList.add('hidden');
            });
        }
    });
    
    // Formatação para CNPJ
    const cnpjField = document.getElementById('cnpjLoja');
    if (cnpjField) {
        cnpjField.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            
            if (value.length <= 14) {
                // Formato: 12.345.678/0001-90
                value = value.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
            }
            
            e.target.value = value;
        });
        
        cnpjField.addEventListener('keypress', function(e) {
            if (![8, 9, 27, 13, 46].includes(e.keyCode) && 
                (e.keyCode < 48 || e.keyCode > 57)) {
                e.preventDefault();
            }
        });
    }
}

// Função para validar email
function validarEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

// Função para validar telefone
function validarTelefone(telefone) {
    const numeroLimpo = telefone.replace(/\D/g, '');
    return numeroLimpo.length >= 10 && numeroLimpo.length <= 11;
}
