// IMPORTS E CONFIGS NO TOPO
const fs = require('fs');
const https = require('https');
require('dotenv').config();
const express = require('express');
const app = express();

// Middleware para redirecionar HTTP para HTTPS
if (process.env.NODE_ENV !== 'development') {
  app.use((req, res, next) => {
    if (req.headers['x-forwarded-proto'] !== 'https' && req.protocol !== 'https') {
      // Redireciona para HTTPS
      return res.redirect(301, 'https://' + req.headers.host + req.originalUrl);
    }
    next();
  });
}
app.use(express.json());
// ...removido duplicado, já está no topo...
// ...removido duplicado, já está no topo...
const getPort = require('./get-port');

// Rota para retornar a public key do Mercado Pago
app.get('/api/mercadopago/public-key', (req, res) => {
  const db = new (require('sqlite3').Database)('./database/moovy.db');
  db.get("SELECT valor FROM config_site WHERE categoria = 'mercadopago' AND chave = 'publicKey'", [], (err, row) => {
    db.close();
    if (err) return res.status(500).json({ error: 'Erro ao buscar publicKey' });
    res.json({ publicKey: row?.valor || '' });
  });
});

const certPath = 'localhost.pem';
const keyPath = 'localhost-key.pem';

(async () => {
  if (fs.existsSync(certPath) && fs.existsSync(keyPath)) {
    https.createServer({
      key: fs.readFileSync(keyPath),
      cert: fs.readFileSync(certPath)
    }, app).listen(443, () => {
    });
  } else {
    try {
      const port = await getPort(3000, 3010);
      app.listen(port, () => {
      });
    } catch (err) {
      process.exit(1);
    }
  }
})();
// IMPORTS E CONFIGS NO TOPO
require('dotenv').config();
// ...removido duplicado, já está no topo...
app.use(express.json());
// Função para buscar o máximo de parcelas permitido pelo Mercado Pago
// ...removido duplicado, já está no topo...
async function getMaxParcelas(valor) {
  // Buscar accessToken do banco
  const db = new sqlite3.Database('./database/moovy.db');
  const accessToken = await new Promise((resolve, reject) => {
    db.get("SELECT valor FROM config_site WHERE categoria = 'mercadopago' AND chave = 'accessToken'", [], (err, row) => {
      if (err) return reject('Erro ao buscar accessToken no banco: ' + err.message);
      resolve(row?.valor || '');
    });
  });
  db.close();
  try {
    const bin = '411111';
    const url = 'https://api.mercadopago.com/v1/payment_methods/installments';
    const { data } = await axios.get(url, {
      params: { amount: valor, payment_type_id: 'credit_card', bin },
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (Array.isArray(data) && data[0]?.payer_costs?.length) {
      const semJuros = data[0].payer_costs.filter(p => p.installment_rate === 0);
      if (semJuros.length > 0) return semJuros.at(-1).installments;
      return data[0].payer_costs.at(-1).installments;
    }
    return 1;
  } catch (err) {
    const msg = err.response?.data || err.message;
    return 1;
  }
}
// ...existing code...
// ...existing code...


// Proxy Mercado Pago para evitar CORS no frontend
const proxyMercadoPago = require('./backend/proxy-mercadopago');
app.use('/api/mercadopago', proxyMercadoPago);

// Webhook Mercado Pago para pagamentos Pix/cartão
const webhookMercadoPago = require('./backend/webhook-mercadopago');
app.use('/', webhookMercadoPago);

// ...removido duplicado, já está no topo...
// ...existing code...
// ...existing code...
// ...existing code...
// ...existing code...
// ...existing code...
// ...existing code...
// ================================
// IMPORTS E CONFIGS NO TOPO
require('dotenv').config();
// ...removido duplicado, já está no topo...
// Remover require('fs') duplicado abaixo
// ================================

// Iniciar servidor Express
// ...removido, já está no topo...
// ...removido require duplicado e bloco solto...
// ...existing code...
// ...existing code...
// ...existing code...
// ...existing code...
// Backend Node.js para Moovy Oficial
// ...existing code...
const sqlite3 = require('sqlite3').verbose();
const multer = require('multer');
const path = require('path');
const cors = require('cors');
const cookieParser = require('cookie-parser');

// Importa o router de estoque e financeiro
const estoqueRouter = require('./backend/estoque');
const financeiroRouter = require('./backend/financeiro');
const perfilRouter = require('./backend/perfil');

// Importa serviços do PagBank
const PagBankService = require('./backend/pagbank/service');
const { getConfig } = require('./backend/pagbank/config');

// Inicializar PagBankService
const pagBankConfig = getConfig();
// ...existing code...
const pagBankService = new PagBankService();

// Middleware para checar autenticação admin
function checarAutenticacaoAdmin(req, res, next) {
  // Checa o cookie 'admin_token' corretamente
  const token = req.cookies && req.cookies.admin_token;
  if (token === 'admin') {
    return next();
  }
  // Se não autenticado, redireciona para login (para páginas) ou retorna 401 (para API)
  if (req.path.endsWith('.html')) {
    return res.redirect('/admin/login.html');
  }
  return res.status(401).json({ error: 'Não autenticado' });
}

// Função para verificar nível de acesso do usuário
function verificarNivelUsuario(req, res, next) {
  const token = req.cookies && req.cookies.admin_token;
  const nivel = req.cookies && req.cookies.admin_nivel;
  
  if (!token) {
    if (req.path.endsWith('.html')) {
      return res.redirect('/admin/login.html');
    }
    return res.status(401).json({ error: 'Não autenticado' });
  }

  // Permite acesso total para admin e moderador
  if (nivel === 'admin' || nivel === 'moderador') {
    return next();
  }

  // Se o nível não for reconhecido, bloqueia
  return res.status(403).send('Acesso negado');
}

// Middleware para APIs que requer nível admin
function requererAdmin(req, res, next) {
  const token = req.cookies && req.cookies.admin_token;
  const nivel = req.cookies && req.cookies.admin_nivel;
  
  if (token !== 'admin') {
    return res.status(401).json({ error: 'Não autenticado' });
  }
  
  if (nivel !== 'admin') {
    return res.status(403).json({ error: 'Acesso negado - requer nível administrador' });
  }
  
  return next();
}

// Middleware para APIs que aceita moderador ou admin
function requererModerador(req, res, next) {
  const token = req.cookies && req.cookies.admin_token;
  const nivel = req.cookies && req.cookies.admin_nivel;
  
  if (token !== 'admin') {
    return res.status(401).json({ error: 'Não autenticado' });
  }
  
  if (nivel !== 'admin' && nivel !== 'moderador') {
    return res.status(403).json({ error: 'Acesso negado - requer nível moderador ou superior' });
  }
  
  return next();
}

// Rota para listar imagens do banner (deve vir após a inicialização do app)
// (adicione esta rota após a criação do app e require dos módulos)

// ...existing code...
// Servir todos os arquivos estáticos da pasta public (inclui produto.html, index.html, etc)
app.use(express.static(path.join(__dirname, 'public')));
// Middlewares essenciais antes de qualquer rota
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// Ativa o endpoint de atualização de estoque (após criar o app)
app.use(estoqueRouter);
app.use(financeiroRouter);
app.use('/api/admin', perfilRouter);
// Endpoint temporário para limpar todos os clientes (remova após uso!)
// (deve ficar após a linha 'const app = express();')
app.delete('/api/clientes/limpar', (req, res) => {
  db.run('DELETE FROM clientes', [], function(err) {
    if (err) return res.status(500).json({ error: 'Erro ao limpar clientes.' });
    res.json({ success: true });
  });
});
// Usar cookie-parser após criar o app

app.use(cookieParser());

// Configuração do banco de dados
const db = new sqlite3.Database('./database/moovy.db');

// Servir arquivos estáticos da pasta public/js diretamente em /js
app.use('/js', express.static(path.join(__dirname, 'public/js')));

// Servir arquivos estáticos, mas proteger páginas admin
app.use((req, res, next) => {
  if (req.path.startsWith('/admin/') && req.path.endsWith('.html') && req.path !== '/admin/login.html') {
    return verificarNivelUsuario(req, res, next);
  }
  next();
});

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/imagem', express.static(path.join(__dirname, 'imagem')));
app.use('/public', express.static(path.join(__dirname, 'public')));
app.use('/admin', express.static(path.join(__dirname, 'admin')));

// Multer para upload de imagens
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'imagem/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// Criação das tabelas se não existirem
const createTables = () => {
  db.run(`CREATE TABLE IF NOT EXISTS clientes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT,
    email TEXT UNIQUE,
    senha TEXT,
    telefone TEXT,
    cpf TEXT,
    cep TEXT,
    endereco TEXT,
    complemento TEXT,
    bairro TEXT,
    cidade TEXT,
    uf TEXT
  )`);
  db.run(`CREATE TABLE IF NOT EXISTS admin (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario TEXT UNIQUE,
    senha TEXT
  )`);
  db.run(`CREATE TABLE IF NOT EXISTS produtos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT,
    categoria TEXT,
    descricao TEXT,
    valor REAL,
    valorCompra REAL,
    genero TEXT,
    cores_tamanhos TEXT,
    imagem TEXT,
    destaque TEXT
  )`);
  db.run(`CREATE TABLE IF NOT EXISTS pedidos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cliente_id INTEGER,
    produtos TEXT,
    valor_total REAL,
    status TEXT,
    data TEXT
  )`);
};
createTables();

// Rotas públicas
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.get('/feminino.html', (req, res) => res.sendFile(path.join(__dirname, 'public', 'feminino.html')));
app.get('/masculino.html', (req, res) => res.sendFile(path.join(__dirname, 'public', 'masculino.html')));
app.get('/cadastro.html', (req, res) => res.sendFile(path.join(__dirname, 'public', 'cadastro.html')));
app.get('/login.html', (req, res) => res.sendFile(path.join(__dirname, 'public', 'login.html')));
app.get('/carrinho.html', (req, res) => res.sendFile(path.join(__dirname, 'public', 'carrinho.html')));

// Rotas de cadastro e login de clientes
app.post('/api/cadastro', (req, res) => {
  const { nome, email, senha, telefone, cpf, cep, rua, numero, complemento, bairro, cidade, uf } = req.body;
  // Validação básica do CPF
  function validarCPF(cpf) {
    cpf = (cpf || '').replace(/\D/g, '');
    if (cpf.length !== 11 || /^([0-9])\1+$/.test(cpf)) return false;
    let soma = 0, resto;
    for (let i = 1; i <= 9; i++) soma += parseInt(cpf.substring(i-1, i)) * (11 - i);
    resto = (soma * 10) % 11;
    if ((resto === 10) || (resto === 11)) resto = 0;
    if (resto !== parseInt(cpf.substring(9, 10))) return false;
    soma = 0;
    for (let i = 1; i <= 10; i++) soma += parseInt(cpf.substring(i-1, i)) * (12 - i);
    resto = (soma * 10) % 11;
    if ((resto === 10) || (resto === 11)) resto = 0;
    if (resto !== parseInt(cpf.substring(10, 11))) return false;
    return true;
  }
  if (!cpf || !validarCPF(cpf)) {
    return res.status(400).json({ error: 'CPF inválido ou não informado.' });
  }
  db.run(
    'INSERT INTO clientes (nome, email, senha, telefone, cpf, cep, rua, numero, complemento, bairro, cidade, uf) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [nome, email, senha, telefone, cpf, cep, rua, numero, complemento, bairro, cidade, uf],
    function(err) {
      if (err) {
        if (err.message && err.message.includes('UNIQUE constraint failed: clientes.email')) {
          return res.status(400).json({ error: 'Já existe um cadastro com este e-mail. Faça o login.' });
        }
        return res.status(400).json({ error: err.message });
      }
      res.json({ success: true, id: this.lastID });
    }
  );
});

app.post('/api/login', (req, res) => {
  const email = (req.body.email || '').trim();
  const senha = (req.body.senha || '').trim();
  db.get('SELECT * FROM clientes WHERE TRIM(email) = ? AND TRIM(senha) = ?', [email, senha], (err, row) => {
    if (row) return res.json({ success: true, cliente: row });
    res.status(401).json({ error: 'Credenciais inválidas.' });
  });
});

// Endpoint público para listar produtos (para a página inicial)
app.get('/api/produtos-publicos', (req, res) => {
  const genero = req.query.genero;
  let query = 'SELECT * FROM produtos';
  let params = [];
  
  if (genero) {
    query += ' WHERE genero = ?';
    params.push(genero);
  }
  
  db.all(query, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Erro ao buscar produtos.' });
    }
    
    // Processa cores_tamanhos para cada produto
    rows.forEach(row => {
      if (row.cores_tamanhos) {
        const coresTamanhos = row.cores_tamanhos.trim();
        if (coresTamanhos === '') {
          // String vazia = sem estoque
          row.cores_tamanhos = [];
        } else if (coresTamanhos.startsWith('[') && coresTamanhos.includes(']')) {
          // Formato JSON - tentar fazer parse
          try {
            row.cores_tamanhos = JSON.parse(coresTamanhos);
          } catch (e) {
            row.cores_tamanhos = [];
          }
        } else {
          // Formato simples "Cor Tamanho Quantidade" - converter para formato padrão
          // Exemplo: "Vermelho M 4" vira [{"cor":"Vermelho","tamanho":"M","qtd":4}]
          const partes = coresTamanhos.split(' ');
          if (partes.length >= 3) {
            const cor = partes[0];
            const tamanho = partes[1]; 
            const qtd = parseInt(partes[2]) || 0;
            row.cores_tamanhos = [{ cor, tamanho, qtd }];
          } else {
            // Se não conseguir fazer parse, mas tem conteúdo, considera disponível
            row.cores_tamanhos = [{ cor: "Padrão", tamanho: "U", qtd: 1 }];
          }
        }
      } else {
        row.cores_tamanhos = [];
      }
    });
    
    res.json(rows);
  });
});

// Função para buscar o máximo de parcelas permitido pelo Mercado Pago
async function getMaxParcelas(valor) {
  // Buscar accessToken do banco
  const db = new sqlite3.Database('./database/moovy.db');
  const accessToken = await new Promise((resolve, reject) => {
    db.get("SELECT valor FROM config_site WHERE categoria = 'mercadopago' AND chave = 'accessToken'", [], (err, row) => {
      if (err) return reject('Erro ao buscar accessToken no banco: ' + err.message);
      resolve(row?.valor || '');
    });
  });
  db.close();
  try {
    const bin = '411111';
    const url = 'https://api.mercadopago.com/v1/payment_methods/installments';
    const { data } = await axios.get(url, {
      params: { amount: valor, payment_type_id: 'credit_card', bin },
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (Array.isArray(data) && data[0]?.payer_costs?.length) {
      const semJuros = data[0].payer_costs.filter(p => p.installment_rate === 0);
      if (semJuros.length > 0) return semJuros.at(-1).installments;
      return data[0].payer_costs.at(-1).installments;
    }
    return 1;
  } catch (err) {
    const msg = err.response?.data || err.message;
    console.error('Erro ao consultar parcelas Mercado Pago:', msg);
    return 1;
  }
}

// Rota para atualizar produto
app.put('/api/produtos/:id', upload.single('imagem'), async (req, res) => {
  const { id } = req.params;
  const { nome, categoria, descricao, valor, valorCompra, genero, cores_tamanhos, destaque } = req.body;
  let query = 'UPDATE produtos SET nome=?, categoria=?, descricao=?, valor=?, genero=?, cores_tamanhos=?, valorCompra=?, destaque=?, parcelas=?';
  const maxParcelas = await getMaxParcelas(valor);
  const params = [nome, categoria, descricao, valor, genero, cores_tamanhos, valorCompra, destaque, maxParcelas];
  if (req.file) {
    query += ', imagem=?';
    params.push(req.file.filename);
  }
  query += ' WHERE id=?';
  params.push(id);
  db.run(query, params, function(err) {
    if (err) return res.status(400).json({ error: 'Erro ao atualizar produto.' });
    if (this.changes === 0) return res.status(404).json({ error: 'Produto não encontrado.' });
    res.json({ success: true });
  });
});
// Rota para buscar um produto por ID
app.get('/api/produtos/:id', (req, res) => {
  const { id } = req.params;
  db.get('SELECT id, nome, categoria, descricao, valor, valorCompra, genero, cores_tamanhos, imagens, imagem, destaque, parcelas FROM produtos WHERE id = ?', [id], (err, row) => {
    if (err || !row) return res.status(404).json({ error: 'Produto não encontrado.' });
    // Corrigir cores_tamanhos para array de objetos
    if (row.cores_tamanhos && typeof row.cores_tamanhos === 'string') {
      let arr = row.cores_tamanhos;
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
      row.cores_tamanhos = arr;
    }
    // Parse imagens para array
    if (row.imagens) {
      try {
        row.imagens = JSON.parse(row.imagens);
      } catch {
        row.imagens = row.imagens ? [row.imagens] : [];
      }
    } else {
      row.imagens = row.imagem ? [row.imagem] : [];
    }
    res.json(row);
  });
});
app.get('/api/produtos', (req, res) => {
  db.all('SELECT id, nome, categoria, descricao, valor, valorCompra, genero, cores_tamanhos, imagens, imagem, destaque, parcelas FROM produtos', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Erro interno do servidor' });
    }
    // Processar cores_tamanhos para o formato correto
  rows.forEach(row => {
    // Processar imagens para array
    if (row.imagens) {
      try {
        row.imagens = JSON.parse(row.imagens);
      } catch {
        row.imagens = row.imagens ? [row.imagens] : [];
      }
    } else {
      row.imagens = row.imagem ? [row.imagem] : [];
    }
    // Processar cores_tamanhos para o formato correto
    if (row.cores_tamanhos && typeof row.cores_tamanhos === 'string') {
      let arr = row.cores_tamanhos;
      try {
        if (arr.trim().startsWith('[')) {
          arr = JSON.parse(arr);
        } else if (arr.includes(' ')) {
          arr = arr.split(' / ').map(item => {
            const [cor, tamanho, qtd] = item.trim().split(' ');
            return { cor, tamanho, qtd: qtd ? Number(qtd) : 1 };
          });
        } else {
          arr = [];
        }
      } catch { arr = []; }
      row.cores_tamanhos = arr;
    }
  });
    res.json(rows);
  });
});

// Rota para deletar produto
app.delete('/api/produtos/:id', (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM produtos WHERE id = ?', [id], function(err) {
    if (err) return res.status(400).json({ error: 'Erro ao excluir produto.' });
    if (this.changes === 0) return res.status(404).json({ error: 'Produto não encontrado.' });
    res.json({ success: true });
  });
});

app.post('/api/produtos', upload.array('imagens'), async (req, res) => {
  const { nome, categoria, descricao, valor, valorCompra, genero, cores_tamanhos, destaque } = req.body;
  const imagens = req.files ? req.files.map(f => f.filename) : [];
  const imagensJson = JSON.stringify(imagens);
  // Para compatibilidade, salva a primeira imagem no campo antigo
  const imagem = imagens[0] || null;
  const maxParcelas = await getMaxParcelas(valor);
  db.run('INSERT INTO produtos (nome, categoria, descricao, valor, valorCompra, genero, cores_tamanhos, imagens, imagem, destaque, parcelas) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [nome, categoria, descricao, valor, valorCompra, genero, cores_tamanhos, imagensJson, imagem, destaque, maxParcelas],
    function(err) {
      if (err) {
        return res.status(400).json({ error: 'Erro ao cadastrar produto: ' + err.message });
      }
      res.json({ success: true, id: this.lastID });
    });
});

// Rotas de pedidos
// Excluir pedido
app.delete('/api/pedidos/:id', (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM pedidos WHERE id = ?', [id], function(err) {
    if (err) return res.status(500).json({ error: 'Erro ao excluir pedido.' });
    if (this.changes === 0) return res.status(404).json({ error: 'Pedido não encontrado.' });
    res.json({ success: true });
  });
});
// Atualizar status do pedido
app.put('/api/pedidos/:id/status', (req, res) => {
    const { id } = req.params;
    const { status, data_finalizado } = req.body;
    if (!id || !status) return res.status(400).json({ error: 'ID e status obrigatórios' });
    let query = 'UPDATE pedidos SET status = ?';
    let params = [status];
    if (status === 'finalizado' && data_finalizado) {
      query += ', data_finalizado = ?';
      params.push(data_finalizado);
    }
    query += ' WHERE id = ?';
    params.push(id);
    db.run(query, params, function(err) {
      if (err) return res.status(500).json({ error: 'Erro ao atualizar status do pedido.' });
      if (this.changes === 0) return res.status(404).json({ error: 'Pedido não encontrado.' });
      // Se finalizado, buscar e-mail do cliente e enviar e-mail de entrega
      if (status === 'finalizado') {
        db.get('SELECT pedidos.*, clientes.nome as cliente_nome, clientes.email as cliente_email FROM pedidos LEFT JOIN clientes ON pedidos.cliente_id = clientes.id WHERE pedidos.id = ?', [id], async (err2, pedido) => {
          if (err2) {
            return res.status(500).json({ error: 'Erro ao buscar cliente para envio de e-mail.' });
          }
          if (!pedido || !pedido.cliente_email) {
            return res.json({ success: true, warning: 'E-mail do cliente não encontrado.' });
          }
          try {
            const nodemailer = require('nodemailer');
            let transporter = nodemailer.createTransport({
              service: 'gmail',
              auth: {
                user: 'adilonalmeidasantos@gmail.com',
                pass: 'ajox spac ydpi siks'
              }
            });
            await transporter.sendMail({
              from: 'Moovy <adilonalmeidasantos@gmail.com>',
              to: pedido.cliente_email,
              subject: 'Seu pedido foi entregue! - Moovy',
              html: `<div style="font-family: Arial, sans-serif; background: #f7f7f7; padding: 32px; border-radius: 12px; max-width: 600px; margin: auto;">
                <div style="text-align:center; margin-bottom:24px;">
                  <h2 style="color: #ff6600; margin:0;">Produtos entregues!</h2>
                </div>
                <p style="font-size: 16px; color: #222;">Olá${pedido.cliente_nome ? ', ' + pedido.cliente_nome : ''}!<br><br>Seu pedido foi entregue com sucesso.<br><br>Agradecemos por escolher a <b>Moovy</b>!</p>
                <div style="margin: 24px 0; padding: 16px; background: #fff; border-radius: 8px; box-shadow: 0 1px 4px rgba(0,0,0,0.04);">
                  <h3 style="margin:0 0 12px 0; color:#ff6600;">Resumo do Pedido</h3>
                  <table style="width:100%; border-collapse:collapse; font-size:15px; margin-bottom:12px;">
                    <thead>
                      <tr style="background:#f7f7f7; color:#ff6600;">
                        <th style="padding:8px; border-bottom:1px solid #eee; text-align:left;">Produto</th>
                        <th style="padding:8px; border-bottom:1px solid #eee; text-align:left;">Cor</th>
                        <th style="padding:8px; border-bottom:1px solid #eee; text-align:left;">Tam</th>
                        <th style="padding:8px; border-bottom:1px solid #eee; text-align:left;">Qtd</th>
                        <th style="padding:8px; border-bottom:1px solid #eee; text-align:left;">Valor</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${(pedido.produtos ? (() => {
                        let produtosArr;
                        try { produtosArr = typeof pedido.produtos === 'string' ? JSON.parse(pedido.produtos) : pedido.produtos; } catch { produtosArr = []; }
                        if (!Array.isArray(produtosArr)) produtosArr = [];
                        if (produtosArr.length === 0) return '<tr><td colspan="5" style="padding:8px; color:#888;">Nenhum produto encontrado.</td></tr>';
                        return produtosArr.map(prod => `
                          <tr>
                            <td style="padding:8px; border-bottom:1px solid #eee;">${prod.nome}</td>
                            <td style="padding:8px; border-bottom:1px solid #eee;">${prod.corSelecionada || prod.cor || '-'}</td>
                            <td style="padding:8px; border-bottom:1px solid #eee;">${prod.tamanhoSelecionado || prod.tamanho || '-'}</td>
                            <td style="padding:8px; border-bottom:1px solid #eee;">${prod.qtd || 1}</td>
                            <td style="padding:8px; border-bottom:1px solid #eee;">R$ ${prod.valor ? Number(prod.valor).toFixed(2) : '-'}</td>
                          </tr>
                        `).join('');
                      })() : '<tr><td colspan="5" style="padding:8px; color:#888;">Nenhum produto encontrado.</td></tr>')}
                    </tbody>
                  </table>
                  <div style="font-size:15px; color:#333; margin-bottom:4px;"><b>Valor total:</b> R$ ${pedido.valor_total ? Number(pedido.valor_total).toFixed(2) : '-'}</div>
                  <div style="font-size:14px; color:#555;"><b>Data do pedido:</b> ${pedido.data ? new Date(pedido.data).toLocaleDateString('pt-BR') : '-'}</div>
                </div>
                <p style="margin-top: 32px; font-size: 14px; color: #888; text-align: center;">Moovy &copy; ${new Date().getFullYear()}</p>
              </div>`
            });
            res.json({ success: true });
          } catch (emailErr) {
            res.status(500).json({ error: 'Falha ao enviar e-mail ao cliente.' });
          }
        });
      } else {
        res.json({ success: true });
      }
    });
});
app.get('/api/pedidos', (req, res) => {
  // Retorna pedidos com dados do cliente (nome, email, telefone, endereço completo)
  db.all(`
    SELECT pedidos.*, 
      clientes.nome as cliente_nome, 
      clientes.email as cliente_email, 
      clientes.telefone as cliente_telefone,
      (
        COALESCE(clientes.endereco, '') ||
        CASE WHEN clientes.complemento IS NOT NULL AND clientes.complemento != '' THEN ' (' || clientes.complemento || ')' ELSE '' END ||
        CASE WHEN clientes.bairro IS NOT NULL AND clientes.bairro != '' THEN ', ' || clientes.bairro ELSE '' END ||
        CASE WHEN clientes.cidade IS NOT NULL AND clientes.cidade != '' THEN ' - ' || clientes.cidade ELSE '' END ||
        CASE WHEN clientes.uf IS NOT NULL AND clientes.uf != '' THEN '/' || clientes.uf ELSE '' END ||
        CASE WHEN clientes.cep IS NOT NULL AND clientes.cep != '' THEN ' - CEP: ' || clientes.cep ELSE '' END
      ) as cliente_endereco
    FROM pedidos
    LEFT JOIN clientes ON pedidos.cliente_id = clientes.id
    ORDER BY pedidos.id DESC
  `, [], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Erro ao buscar pedidos.' });
    res.json(rows);
  });
});

app.post('/api/pedidos', (req, res) => {
  // LOG para depuração do endereço de entrega recebido
  // Novo formato: { cliente, carrinho, pagamento }
  const { cliente, carrinho, pagamento, endereco_entrega } = req.body;
  if (!cliente || !carrinho || !Array.isArray(carrinho)) {
    return res.status(400).json({ error: 'Dados de pedido inválidos.' });
  }
  const produtos = JSON.stringify(carrinho);
  const valor_total = carrinho.reduce((sum, prod) => sum + (Number(prod.valor) * Number(prod.qtd || 1)), 0);
  const valor_compra_total = carrinho.reduce((sum, prod) => sum + (Number(prod.valorCompra || 0) * Number(prod.qtd || 1)), 0);
  const status = req.body.status || 'aprovado';
  const data = new Date().toISOString();
  const tipo_pagamento = pagamento && pagamento.tipo ? pagamento.tipo : 'indefinido';
  const pagamentoId = pagamento && pagamento.pagamentoId ? pagamento.pagamentoId : null;
  // Usa o endereço de entrega enviado no body, se existir, senão usa o cadastrado do cliente
  const enderecoEntregaFinal = endereco_entrega
    ? JSON.stringify(endereco_entrega)
    : JSON.stringify({
        rua: cliente.rua,
        numero: cliente.numero,
        complemento: cliente.complemento,
        bairro: cliente.bairro,
        cidade: cliente.cidade,
        uf: cliente.uf || cliente.estado,
        cep: cliente.cep
      });
  db.run('INSERT INTO pedidos (cliente_id, produtos, valor_total, valor_compra_total, status, data, tipo_pagamento, endereco_entrega, pagamento_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [cliente.id || null, produtos, valor_total, valor_compra_total, status, data, tipo_pagamento, enderecoEntregaFinal, pagamentoId],
    function(err) {
      if (err) return res.status(400).json({ error: 'Erro ao cadastrar pedido.' });
      try {
        const { sendEmailPedido } = require('./sendNotification');
        // Monta objeto pedido para envio
        const pedido = {
          id: this.lastID,
          cliente_id: cliente.id || null,
          cliente: cliente || {},
          produtos: carrinho,
          valor_total,
          valor_compra_total,
          status,
          data,
          tipo_pagamento,
          endereco_entrega,
          pagamento_id: pagamentoId
        };
  // Envia e-mail administrativo apenas para a loja
  sendEmailPedido(pedido, 'adilonalmeidasantos@gmail.com');
  } catch (e) {}
      res.json({ success: true, id: this.lastID, valor_total });
    });
});

// Rota para criar pedido temporário (para integração PagBank)
app.post('/api/pedidos/criar-temporario', (req, res) => {
  const { produtos, valor_total, status, data, endereco_entrega, cliente_dados } = req.body;
  
  // Calcular valor_compra_total
  let valor_compra_total = 0;
  try {
    const arr = JSON.parse(produtos);
    if (Array.isArray(arr)) {
      valor_compra_total = arr.reduce((sum, prod) => {
        const vCompra = Number(prod.valorCompra || 0);
        const qtd = Number(prod.qtd || 1);
        return sum + vCompra * qtd;
      }, 0);
    }
  } catch {}

  db.run(
    `INSERT INTO pedidos (
      cliente_id, produtos, valor_total, valor_compra_total, 
      status, data, endereco_entrega, cliente_dados
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      null, // cliente_id será null para pedidos temporários
      produtos, 
      valor_total, 
      valor_compra_total, 
      status || 'Aguardando pagamento', 
      data || new Date().toISOString(), 
      endereco_entrega,
      cliente_dados
    ],
    function(err) {
      if (err) {
        return res.status(400).json({ error: 'Erro ao criar pedido temporário.' });
      }
      
      res.json({ 
        success: true, 
        id: this.lastID,
        message: 'Pedido temporário criado com sucesso'
      });
    }
  );
});

// Endpoint PagBank Payment Link
const PagBankAPI = require('./backend/pagbank/api');
const pagbankApi = new PagBankAPI();
app.post('/api/pagbank/payment-link', async (req, res) => {
  try {
  const { cliente, carrinho, metodoPagamento } = req.body;
    // Montar payload para PagBank Payment Link
    // Define o tipo de pagamento conforme o método escolhido
    let paymentType = 'CREDIT_CARD';
    if (metodoPagamento && metodoPagamento.toLowerCase() === 'pix') paymentType = 'PIX';
    const orderData = {
      reference_id: `pedido-${Date.now()}`,
      customer: {
        name: cliente.nome,
        email: cliente.email,
        tax_id: cliente.cpf?.replace(/\D/g, ''),
        phones: [
          {
            country: '55',
            area: (cliente.telefone || '').replace(/\D/g, '').substring(0, 2) || '11',
            number: (cliente.telefone || '').replace(/\D/g, '').substring(2) || '999999999',
            type: 'MOBILE'
          }
        ]
      },
      items: carrinho.map(item => ({
        name: item.nome,
        quantity: item.qtd || 1,
        unit_amount: Math.round(Number(item.valor) * 100)
      })),
      charges: [
        {
          amount: {
            value: Math.round(carrinho.reduce((sum, item) => sum + Number(item.valor) * (item.qtd || 1), 0) * 100),
            currency: 'BRL'
          },
          payment_method: {
            type: paymentType
          }
        }
      ],
      notification_urls: [process.env.BASE_URL + '/webhook/pagbank']
    };
    const pagbankOrder = await pagbankApi.createOrder(orderData);
    // O link de pagamento vem em pagbankOrder.charges[0].payment_method.link
    const checkoutUrl = pagbankOrder?.charges?.[0]?.payment_method?.link;
    if (checkoutUrl) {
      res.json({ checkout_url: checkoutUrl });
    } else {
      res.status(500).json({ error: 'Não foi possível obter o link de pagamento do PagBank.' });
    }
  } catch (err) {
  // ...existing code...
    res.status(500).json({ error: 'Erro ao processar pagamento PagBank.' });
  }
});

// Rotas admin
// Rota para deletar cliente
app.delete('/api/clientes/:id', (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM clientes WHERE id = ?', [id], function(err) {
    if (err) return res.status(500).json({ error: 'Erro ao excluir cliente.' });
    if (this.changes === 0) return res.status(404).json({ error: 'Cliente não encontrado.' });
    res.json({ success: true });
  });
});
// Rota para listar imagens do banner
app.get('/api/banner-images', (req, res) => {
  const bannerDir = path.join(__dirname, 'imagem', 'banner');
  fs.readdir(bannerDir, (err, files) => {
    if (err) return res.json([]);
    // Apenas arquivos de imagem
    const images = files.filter(f => /\.(jpe?g|png|gif|webp)$/i.test(f)).map(f => `/imagem/banner/${f}`);
    res.json(images);
  });
});

// Login de admin agora usa o sistema de usuários dinâmico
// O endpoint real está em /api/admin/login (backend/perfil.js)
app.post('/api/admin/login', (req, res) => {
  // Este endpoint é apenas um fallback para compatibilidade
  // O endpoint real está montado via perfilRouter em /api/admin/login
  res.status(404).json({ error: 'Use /api/admin/login diretamente' });
});

// Proteger APIs admin com níveis específicos
app.use('/api/produtos', requererModerador); // Moderadores podem gerenciar produtos
app.use('/api/pedidos', (req, res, next) => {
  // Moderadores só podem ver pedidos aprovados
  if (req.method === 'GET' && req.path.includes('aprovados')) {
    return requererModerador(req, res, next);
  }
  // Outras operações de pedidos são só para admin
  return requererAdmin(req, res, next);
});

// APIs que são apenas para admin
app.get('/api/clientes', requererAdmin, (req, res) => {
  db.all('SELECT * FROM clientes', [], (err, rows) => {
    res.json(rows);
  });
});

// Inicializa admin padrão se não existir
const initAdmin = () => {
  db.get('SELECT * FROM admin WHERE usuario = ?', ['admin'], (err, row) => {
    if (!row) {
      db.run('INSERT INTO admin (usuario, senha) VALUES (?, ?)', ['admin', 'admin100']);
    } else if (row.senha !== 'admin100') {
      db.run('UPDATE admin SET senha = ? WHERE usuario = ?', ['admin100', 'admin']);
    }
  });
};
initAdmin();


// Endpoint para atualizar parcelas de todos os produtos (usado pelo admin)
app.post('/api/atualizar-parcelas', async (req, res) => {
  try {
    const db = new (require('sqlite3').Database)('./database/moovy.db');
    db.all('SELECT id, valor FROM produtos', async (err, produtos) => {
      if (err) {
        db.close();
        return res.status(500).json({ error: 'Erro ao buscar produtos.' });
      }
      for (const produto of produtos) {
        const maxParcelas = await getMaxParcelas(produto.valor);
        await new Promise(resolve => {
          db.run('UPDATE produtos SET parcelas = ? WHERE id = ?', [maxParcelas, produto.id], (err2) => {
            resolve();
          });
        });
        await new Promise(r => setTimeout(r, 250)); // Evita rate limit
      }
      db.close();
      res.json({ success: true });
    });
  } catch (e) {
    res.status(500).json({ error: 'Erro ao atualizar parcelas.' });
  }
});

// Endpoint para pagamento Pix via Mercado Pago (deve ser o último do arquivo)
const { criarPagamento } = require('./backend/mercadopago');
app.post('/api/mercadopago/pix-payment', async (req, res) => {
  // Log para depuração de requisições Pix
  try {
    const { valor, descricao, cliente } = req.body;
    if (!valor || !descricao || !cliente || !cliente.email) {
      return res.status(400).json({ error: 'Dados obrigatórios ausentes. Informe nome, CPF e e-mail do cliente.' });
    }
    const pagamento = await criarPagamento({
      valor: Number(valor),
      descricao,
      metodo: 'pix',
      dadosCliente: cliente,
      dadosPagamento: null
    });
    if (!pagamento.success) {
  res.status(400).json({ error: pagamento.error || 'Erro ao criar pagamento Pix.' });
      return;
    }
    const data = pagamento.data;
    // Mercado Pago retorna info Pix em point_of_interaction
    const pixInfo = data.point_of_interaction && data.point_of_interaction.transaction_data;
    const resposta = {
      success: true,
      id: data.id,
      status: data.status,
      qr_code: pixInfo ? pixInfo.qr_code : null,
      qr_code_base64: pixInfo ? pixInfo.qr_code_base64 : null,
      qr_code_text: pixInfo ? pixInfo.qr_code : null,
      expiration_date: data.date_of_expiration || null
    };
    res.json(resposta);
  } catch (err) {
    res.status(500).json({ error: err.message || 'Erro interno ao processar Pix.' });
  }
});





