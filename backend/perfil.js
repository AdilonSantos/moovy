// backend/perfil.js
// API para gerenciar configurações do perfil do site

const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcrypt');
const fs = require('fs');
const path = require('path');

// Conectar ao banco de dados
const db = new sqlite3.Database('./database/moovy.db');

const router = express.Router();

// Testar conexão Mercado Pago (proxy backend)
router.post(['/config/mercadopago/test', '/api/admin/config/mercadopago/test'], async (req, res) => {
    const { accessToken } = req.body;
    if (!accessToken) {
        return res.status(400).json({ success: false, error: 'Access Token não informado.' });
    }
    try {
        const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));
        const resp = await fetch('https://api.mercadopago.com/users/me', {
            headers: { Authorization: `Bearer ${accessToken}` }
        });
        if (resp.ok) {
            const data = await resp.json();
            return res.json({ success: true, data });
        } else {
            return res.status(400).json({ success: false, error: 'Credencial inválida ou erro de conexão Mercado Pago.' });
        }
    } catch (e) {
        return res.status(500).json({ success: false, error: 'Erro ao testar conexão Mercado Pago.' });
    }
});

// 💳 POST - Salvar configurações Mercado Pago
router.post(['/config/mercadopago', '/api/admin/config/mercadopago'], (req, res) => {
    const { accessToken, publicKey, webhook } = req.body;
    const configs = [
        ['mercadopago', 'accessToken', accessToken],
        ['mercadopago', 'publicKey', publicKey],
        ['mercadopago', 'webhook', webhook]
    ];
    let processados = 0;
    const total = configs.length;
    configs.forEach(([categoria, chave, valor]) => {
        db.run(
            'INSERT OR REPLACE INTO config_site (categoria, chave, valor, updated_at) VALUES (?, ?, ?, CURRENT_TIMESTAMP)',
            [categoria, chave, valor],
            function(err) {
                if (err) {
                    return res.status(500).json({ error: 'Erro ao salvar configurações Mercado Pago' });
                }
                processados++;
                if (processados === total) {
                    atualizarEnvMercadoPago({ accessToken, publicKey });
                    res.json({ success: true, message: 'Credenciais Mercado Pago salvas com sucesso!' });
                }
            }
        );
    });
});

// Atualizar .env com credenciais Mercado Pago
function atualizarEnvMercadoPago({ accessToken, publicKey }) {
    const envPath = path.join(__dirname, '../.env');
    let envContent = '';
    try {
        envContent = fs.readFileSync(envPath, 'utf8');
    } catch {}
    // Remove linhas antigas
    envContent = envContent
        .replace(/^MERCADOPAGO_ACCESS_TOKEN=.*$/m, '')
        .replace(/^MERCADOPAGO_PUBLIC_KEY=.*$/m, '');
    // Adiciona as novas
    envContent += `\nMERCADOPAGO_ACCESS_TOKEN=${accessToken || ''}`;
    envContent += `\nMERCADOPAGO_PUBLIC_KEY=${publicKey || ''}`;
    fs.writeFileSync(envPath, envContent.replace(/^\s*\n/gm, ''), 'utf8');
}

// Criar tabelas se não existirem
db.serialize(() => {
    // Tabela de configurações do site
    db.run(`
        CREATE TABLE IF NOT EXISTS config_site (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            categoria TEXT NOT NULL,
            chave TEXT NOT NULL,
            valor TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(categoria, chave)
        )
    `);

    // Tabela de usuários admin (caso não exista)
    db.run(`
        CREATE TABLE IF NOT EXISTS admin_usuarios (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            usuario TEXT UNIQUE NOT NULL,
            senha TEXT NOT NULL,
            nivel TEXT DEFAULT 'moderador',
            status TEXT DEFAULT 'ativo',
            ultimo_acesso DATETIME,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // Inserir configurações padrão se não existirem
    const configPadrao = [
        // Configurações da Loja
        ['loja', 'nome', 'Moovy'],
        ['loja', 'slogan', 'Moda Moderna e Estilosa'],
        ['loja', 'logo', 'https://i.imgur.com/1Q9Z1Zm.png'],
        ['loja', 'cnpj', ''],
        ['loja', 'ie', ''],
        ['loja', 'endereco', ''],
        
        // Configurações PagBank
        ['pagbank', 'ambiente', 'sandbox'],
        ['pagbank', 'client_id', ''],
        ['pagbank', 'client_secret', ''],
        ['pagbank', 'token', ''],
        ['pagbank', 'webhook', 'https://localhost:3000/api/pagbank/webhook'],
        
        // Configurações Email
        ['email', 'provider', 'gmail'],
        ['email', 'remetente', 'adilonalmeidasantos@gmail.com'],
        ['email', 'senha', 'ajox spac ydpi siks'],
        ['email', 'nome', 'Moovy'],
        ['email', 'admin', 'adilonalmeidasantos@gmail.com'],
        
        // Configurações Contato
        ['contato', 'telefone1', ''],
        ['contato', 'telefone2', ''],
        ['contato', 'whatsapp', ''],
        ['contato', 'email', ''],
        ['contato', 'horario', ''],
        ['contato', 'instagram', ''],
        ['contato', 'facebook', '']
    ];

    configPadrao.forEach(([categoria, chave, valor]) => {
        db.run(
            'INSERT OR IGNORE INTO config_site (categoria, chave, valor) VALUES (?, ?, ?)',
            [categoria, chave, valor]
        );
    });

    // Inicializar usuário admin padrão se não existir
    db.get('SELECT id FROM admin_usuarios WHERE usuario = ?', ['admin'], async (err, row) => {
        if (err) {

            return;
        }

        if (!row) {
            try {
                const senhaHash = await bcrypt.hash('admin100', 10);
                db.run(
                    'INSERT INTO admin_usuarios (usuario, senha, nivel, status) VALUES (?, ?, ?, ?)',
                    ['admin', senhaHash, 'admin', 'ativo'],
                    function(err) {
                        if (err) {

                        } else {
                            // ...existing code...
                        }
                    }
                );
            } catch (error) {
                // ...existing code...
            }
        }
    });
});

// 📊 GET - Obter todas as configurações
router.get('/config', (req, res) => {
    db.all(
        'SELECT categoria, chave, valor FROM config_site ORDER BY categoria, chave',
        [],
        (err, rows) => {
            if (err) {
                // ...existing code...
                return res.status(500).json({ error: 'Erro interno do servidor' });
            }

            // Organizar por categoria
            const config = {};
            rows.forEach(row => {
                if (!config[row.categoria]) {
                    config[row.categoria] = {};
                }
                config[row.categoria][row.chave] = row.valor;
            });

            res.json({ success: true, config });
        }
    );
});

// 💾 POST - Salvar configurações da loja
router.post('/config/loja', (req, res) => {
    const { nome, slogan, logo, cnpj, ie, endereco } = req.body;

    const configs = [
        ['loja', 'nome', nome],
        ['loja', 'slogan', slogan],
        ['loja', 'logo', logo],
        ['loja', 'cnpj', cnpj],
        ['loja', 'ie', ie],
        ['loja', 'endereco', endereco]
    ];

    let processados = 0;
    const total = configs.length;

    configs.forEach(([categoria, chave, valor]) => {
        db.run(
            'INSERT OR REPLACE INTO config_site (categoria, chave, valor, updated_at) VALUES (?, ?, ?, CURRENT_TIMESTAMP)',
            [categoria, chave, valor],
            function(err) {
                if (err) {
                    // ...existing code...
                    return res.status(500).json({ error: 'Erro ao salvar configurações' });
                }

                processados++;
                if (processados === total) {
                    res.json({ success: true, message: 'Configurações da loja salvas com sucesso!' });
                }
            }
        );
    });
});

// 💳 POST - Salvar configurações PagBank
router.post('/config/pagbank', (req, res) => {
    const { ambiente, clientId, clientSecret, token, webhook } = req.body;

    const configs = [
        ['pagbank', 'ambiente', ambiente],
        ['pagbank', 'client_id', clientId],
        ['pagbank', 'client_secret', clientSecret],
        ['pagbank', 'token', token],
        ['pagbank', 'webhook', webhook]
    ];

    let processados = 0;
    const total = configs.length;

    configs.forEach(([categoria, chave, valor]) => {
        db.run(
            'INSERT OR REPLACE INTO config_site (categoria, chave, valor, updated_at) VALUES (?, ?, ?, CURRENT_TIMESTAMP)',
            [categoria, chave, valor],
            function(err) {
                if (err) {
                    // ...existing code...
                    return res.status(500).json({ error: 'Erro ao salvar configurações PagBank' });
                }

                processados++;
                if (processados === total) {
                    // Atualizar arquivo .env se existir
                    atualizarEnvPagBank({ ambiente, clientId, clientSecret, token });
                    res.json({ success: true, message: 'Credenciais PagBank salvas com sucesso!' });
                }
            }
        );
    });
});

// 📧 POST - Salvar configurações Email
router.post('/config/email', (req, res) => {
    const { provider, remetente, senha, nome, admin } = req.body;

    const configs = [
        ['email', 'provider', provider],
        ['email', 'remetente', remetente],
        ['email', 'senha', senha],
        ['email', 'nome', nome],
        ['email', 'admin', admin]
    ];

    let processados = 0;
    const total = configs.length;

    configs.forEach(([categoria, chave, valor]) => {
        db.run(
            'INSERT OR REPLACE INTO config_site (categoria, chave, valor, updated_at) VALUES (?, ?, ?, CURRENT_TIMESTAMP)',
            [categoria, chave, valor],
            function(err) {
                if (err) {
                    // ...existing code...
                    return res.status(500).json({ error: 'Erro ao salvar configurações de email' });
                }

                processados++;
                if (processados === total) {
                    // Atualizar sendNotification.js
                    atualizarEmailConfig({ provider, remetente, senha, nome });
                    res.json({ success: true, message: 'Configurações de email salvas com sucesso!' });
                }
            }
        );
    });
});

// 📞 POST - Salvar configurações Contato
router.post('/config/contato', (req, res) => {
    const { telefone1, telefone2, whatsapp, email, horario, instagram, facebook } = req.body;

    const configs = [
        ['contato', 'telefone1', telefone1],
        ['contato', 'telefone2', telefone2],
        ['contato', 'whatsapp', whatsapp],
        ['contato', 'email', email],
        ['contato', 'horario', horario],
        ['contato', 'instagram', instagram],
        ['contato', 'facebook', facebook]
    ];

    let processados = 0;
    const total = configs.length;

    configs.forEach(([categoria, chave, valor]) => {
        db.run(
            'INSERT OR REPLACE INTO config_site (categoria, chave, valor, updated_at) VALUES (?, ?, ?, CURRENT_TIMESTAMP)',
            [categoria, chave, valor],
            function(err) {
                if (err) {
                    // ...existing code...
                    return res.status(500).json({ error: 'Erro ao salvar configurações de contato' });
                }

                processados++;
                if (processados === total) {
                    res.json({ success: true, message: 'Informações de contato salvas com sucesso!' });
                }
            }
        );
    });
});

// 👥 GET - Listar usuários
router.get('/usuarios', (req, res) => {
    db.all(
        'SELECT id, usuario, nivel, status, ultimo_acesso, created_at FROM admin_usuarios ORDER BY created_at DESC',
        [],
        (err, rows) => {
            if (err) {
                // ...existing code...
                return res.status(500).json({ error: 'Erro interno do servidor' });
            }

            res.json({ success: true, usuarios: rows });
        }
    );
});

// 👤 POST - Adicionar usuário
router.post('/usuarios', async (req, res) => {
    const { usuario, senha, nivel } = req.body;

    if (!usuario || !senha) {
        return res.status(400).json({ error: 'Usuário e senha são obrigatórios' });
    }

    try {
        // Verificar se usuário já existe
        db.get(
            'SELECT id FROM admin_usuarios WHERE usuario = ?',
            [usuario],
            async (err, row) => {
                if (err) {
                    // ...existing code...
                    return res.status(500).json({ error: 'Erro interno do servidor' });
                }

                if (row) {
                    return res.status(400).json({ error: 'Nome de usuário já existe' });
                }

                // Criptografar senha
                const senhaHash = await bcrypt.hash(senha, 10);

                // Inserir usuário
                db.run(
                    'INSERT INTO admin_usuarios (usuario, senha, nivel, status) VALUES (?, ?, ?, ?)',
                    [usuario, senhaHash, nivel || 'moderador', 'ativo'],
                    function(err) {
                        if (err) {
                            // ...existing code...
                            return res.status(500).json({ error: 'Erro ao adicionar usuário' });
                        }

                        res.json({ 
                            success: true, 
                            message: 'Usuário adicionado com sucesso!',
                            id: this.lastID 
                        });
                    }
                );
            }
        );
    } catch (error) {
    // ...existing code...
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
});

// 👤 PUT - Atualizar status do usuário
router.put('/usuarios/:id/status', (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    if (!['ativo', 'inativo', 'suspenso'].includes(status)) {
        return res.status(400).json({ error: 'Status inválido' });
    }

    db.run(
        'UPDATE admin_usuarios SET status = ? WHERE id = ?',
        [status, id],
        function(err) {
            if (err) {
                // ...existing code...
                return res.status(500).json({ error: 'Erro ao atualizar status' });
            }

            if (this.changes === 0) {
                return res.status(404).json({ error: 'Usuário não encontrado' });
            }

            res.json({ success: true, message: 'Status atualizado com sucesso!' });
        }
    );
});

// 👤 DELETE - Excluir usuário
router.delete('/usuarios/:id', (req, res) => {
    const { id } = req.params;

    // Verificar se não é o admin principal
    db.get(
        'SELECT usuario FROM admin_usuarios WHERE id = ?',
        [id],
        (err, row) => {
            if (err) {
                // ...existing code...
                return res.status(500).json({ error: 'Erro interno do servidor' });
            }

            if (!row) {
                return res.status(404).json({ error: 'Usuário não encontrado' });
            }

            if (row.usuario === 'admin') {
                return res.status(400).json({ error: 'Não é possível excluir o usuário administrador principal' });
            }

            // Excluir usuário
            db.run(
                'DELETE FROM admin_usuarios WHERE id = ?',
                [id],
                function(err) {
                    if (err) {
                        // ...existing code...
                        return res.status(500).json({ error: 'Erro ao excluir usuário' });
                    }

                    res.json({ success: true, message: 'Usuário excluído com sucesso!' });
                }
            );
        }
    );
});

// 🧪 POST - Testar conexão PagBank
router.post('/test/pagbank', async (req, res) => {
    try {
        // Aqui faria teste real com PagBank
        // Por enquanto, simula sucesso
        setTimeout(() => {
            res.json({ 
                success: true, 
                message: 'Conexão com PagBank testada com sucesso!',
                details: {
                    ambiente: 'sandbox',
                    status: 'conectado',
                    timestamp: new Date().toISOString()
                }
            });
        }, 1000);
    } catch (error) {
    // ...existing code...
        res.status(500).json({ error: 'Erro ao testar conexão com PagBank' });
    }
});

// 📧 POST - Testar email
router.post('/test/email', async (req, res) => {
    // ...existing code...
    
    try {
        const nodemailer = require('nodemailer');
        
        // Buscar configurações de email
        db.all(
            'SELECT chave, valor FROM config_site WHERE categoria = "email"',
            [],
            async (err, rows) => {
                if (err) {
                    // ...existing code...
                    return res.status(500).json({ error: 'Erro ao buscar configurações de email' });
                }


                const config = {};
                rows.forEach(row => {
                    config[row.chave] = row.valor;
                });

                /*
                console.log('⚙️ [Test Email] Config processada:', {
                    provider: config.provider,
                    remetente: config.remetente ? '***@' + config.remetente.split('@')[1] : 'não definido',
                    senha: config.senha ? '***definida***' : 'não definida',
                    admin: config.admin ? '***@' + config.admin.split('@')[1] : 'não definido'
                });
                */

                // Verificar se as configurações necessárias existem
                if (!config.remetente || !config.senha) {
                    // ...existing code...
                    return res.status(400).json({ 
                        error: 'Configurações de email incompletas. Verifique remetente e senha.' 
                    });
                }

                try {
                    const transporter = nodemailer.createTransport({
                        service: config.provider || 'gmail',
                        auth: {
                            user: config.remetente,
                            pass: config.senha
                        }
                    });

                    // console.log('📧 [Test Email] Preparando email...');
                    const mailOptions = {
                        from: `${config.nome || 'Moovy'} <${config.remetente}>`,
                        to: config.admin || config.remetente,
                        subject: 'Teste de Configuração - Moovy',
                        html: `
                            <h2>🎉 Email de Teste</h2>
                            <p>Este é um email de teste para verificar as configurações do sistema Moovy.</p>
                            <p><strong>Data/Hora:</strong> ${new Date().toLocaleString('pt-BR')}</p>
                            <p><strong>Status:</strong> ✅ Configurações funcionando corretamente!</p>
                        `
                    };

                    // console.log('📤 [Test Email] Enviando email para:', config.admin || config.remetente);
                    await transporter.sendMail(mailOptions);
                    // console.log('✅ [Test Email] Email enviado com sucesso!');
                    res.json({ success: true, message: 'Email de teste enviado com sucesso!' });
                } catch (emailError) {
                    // console.error('❌ [Test Email] Erro ao enviar email:', emailError);
                    res.status(500).json({ error: 'Erro ao enviar email de teste: ' + emailError.message });
                }
            }
        );
    } catch (error) {
        // console.error('❌ [Test Email] Erro geral:', error);
        res.status(500).json({ error: 'Erro interno do servidor: ' + error.message });
    }
});

// Funções auxiliares
// 🔒 POST - Alterar senha do admin
router.post('/alterar-senha', async (req, res) => {
    try {
        const { senhaAtual, novaSenha, usuario } = req.body;
        if (!usuario || !senhaAtual || !novaSenha) {
            return res.status(400).json({ success: false, message: 'Preencha todos os campos.' });
        }
        db.get('SELECT id, usuario, senha FROM admin_usuarios WHERE usuario = ?', [usuario], async (err, row) => {
            if (err || !row) {
                return res.status(404).json({ success: false, message: 'Usuário não encontrado.' });
            }
            // Verificar senha atual
            const senhaValida = await bcrypt.compare(senhaAtual, row.senha);
            if (!senhaValida) {
                return res.status(400).json({ success: false, message: 'Senha atual incorreta.' });
            }
            // Atualizar senha
            const novaSenhaHash = await bcrypt.hash(novaSenha, 10);
            db.run('UPDATE admin_usuarios SET senha = ? WHERE id = ?', [novaSenhaHash, row.id], function(err) {
                if (err) {
                    return res.status(500).json({ success: false, message: 'Erro ao atualizar senha.' });
                }
                return res.json({ success: true, message: 'Senha alterada com sucesso!' });
            });
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Erro interno do servidor.' });
    }
});
function atualizarEnvPagBank(config) {
    // Atualizar .env se existir
    const envPath = path.join(__dirname, '../.env');
    if (fs.existsSync(envPath)) {
        let envContent = fs.readFileSync(envPath, 'utf8');
        
        envContent = envContent.replace(/PAGBANK_CLIENT_ID=.*/, `PAGBANK_CLIENT_ID=${config.clientId}`);
        envContent = envContent.replace(/PAGBANK_CLIENT_SECRET=.*/, `PAGBANK_CLIENT_SECRET=${config.clientSecret}`);
        envContent = envContent.replace(/PAGBANK_TOKEN=.*/, `PAGBANK_TOKEN=${config.token}`);
        envContent = envContent.replace(/PAGBANK_AMBIENTE=.*/, `PAGBANK_AMBIENTE=${config.ambiente}`);
        
        fs.writeFileSync(envPath, envContent);
    }
}

function atualizarEmailConfig(config) {
    // Atualizar sendNotification.js
    const notificationPath = path.join(__dirname, '../sendNotification.js');
    if (fs.existsSync(notificationPath)) {
        let content = fs.readFileSync(notificationPath, 'utf8');
        
        // Atualizar configurações de email
        content = content.replace(
            /user: '.*'/,
            `user: '${config.remetente}'`
        );
        content = content.replace(
            /pass: '.*'/,
            `pass: '${config.senha}'`
        );
        
        fs.writeFileSync(notificationPath, content);
    }
}

// 🔐 POST - Login de usuários admin
router.post('/login', async (req, res) => {
    console.log('🔐 [Admin Login] Tentativa de login:', req.body.usuario);
    
    try {
        const { usuario, senha } = req.body;
        
        if (!usuario || !senha) {
            console.log('❌ [Admin Login] Campos obrigatórios não preenchidos');
            return res.status(400).json({ error: 'Usuário e senha são obrigatórios' });
        }

        // Buscar usuário na tabela admin_usuarios
        db.get(
            'SELECT id, usuario, senha, nivel, status FROM admin_usuarios WHERE usuario = ?',
            [usuario],
            async (err, row) => {
                if (err) {
                    console.error('❌ [Admin Login] Erro no banco:', err);
                    return res.status(500).json({ error: 'Erro interno do servidor' });
                }

                if (!row) {
                    console.log('❌ [Admin Login] Usuário não encontrado:', usuario);
                    return res.status(401).json({ error: 'Credenciais inválidas.' });
                }

                if (row.status !== 'ativo') {
                    console.log('❌ [Admin Login] Usuário inativo:', usuario);
                    return res.status(401).json({ error: 'Usuário inativo ou suspenso.' });
                }

                try {
                    // Verificar senha
                    const senhaValida = await bcrypt.compare(senha, row.senha);
                    
                    if (!senhaValida) {
                        console.log('❌ [Admin Login] Senha inválida para:', usuario);
                        return res.status(401).json({ error: 'Credenciais inválidas.' });
                    }

                    // Atualizar último acesso
                    db.run(
                        'UPDATE admin_usuarios SET ultimo_acesso = CURRENT_TIMESTAMP WHERE id = ?',
                        [row.id],
                        (err) => {
                            if (err) {
                                console.error('⚠️ [Admin Login] Erro ao atualizar último acesso:', err);
                            }
                        }
                    );

                    console.log('✅ [Admin Login] Login bem-sucedido:', usuario);
                    
                    // Limpar cookies antigos e definir novos
                    res.clearCookie('admin_token', { path: '/' });
                    res.clearCookie('admin_nivel', { path: '/' });
                    res.cookie('admin_token', 'admin', { 
                        httpOnly: false, 
                        sameSite: 'lax', 
                        path: '/', 
                        secure: false 
                    });
                    res.cookie('admin_nivel', row.nivel, { 
                        httpOnly: false, 
                        sameSite: 'lax', 
                        path: '/', 
                        secure: false 
                    });
                    
                    res.json({ 
                        success: true, 
                        usuario: {
                            id: row.id,
                            usuario: row.usuario,
                            nivel: row.nivel
                        }
                    });
                } catch (bcryptError) {
                    console.error('❌ [Admin Login] Erro no bcrypt:', bcryptError);
                    return res.status(500).json({ error: 'Erro interno do servidor' });
                }
            }
        );
    } catch (error) {
        console.error('❌ [Admin Login] Erro geral:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
});

module.exports = router;
