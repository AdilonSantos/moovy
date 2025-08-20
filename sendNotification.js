// sendNotification.js
// Utilitário para envio de e-mail e WhatsApp ao receber pedido
const nodemailer = require('nodemailer');
const https = require('https');

// Envia e-mail com os dados do pedido
async function sendEmailPedido(pedido, destinatario) {
  // Debug: verificar dados recebidos
  // Debug removido para produção
  
  // Configure o transporter com seu provedor real
  let transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: 'moovycomercial@gmail.com', // E-mail configurado
      pass: 'zpac cohh losj vxtb' // Coloque aqui sua senha de app do Gmail
    }
  });
  
  // Função auxiliar para gerar tabela de produtos, se houver
  function renderProdutos(produtos) {
    if (!Array.isArray(produtos) || produtos.length === 0) return '<em>Nenhum produto listado.</em>';
    return `
      <table style="width:100%; border-collapse:collapse; margin-top:10px;">
        <thead>
          <tr style="background:#ff6600; color:#fff;">
            <th style="padding:8px; border-radius:6px 0 0 0;">Produto</th>
            <th style="padding:8px;">Qtd</th>
            <th style="padding:8px;">Preço</th>
            <th style="padding:8px; border-radius:0 6px 0 0;">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          ${produtos.map(p => `
            <tr style="background:#fafafa; text-align:center;">
              <td style="padding:8px;">${p.nome || p.produto || '-'}</td>
              <td style="padding:8px;">${p.quantidade || p.qtd || 1}</td>
              <td style="padding:8px;">R$ ${Number(p.preco || p.valor || 0).toFixed(2)}</td>
              <td style="padding:8px;">R$ ${(Number(p.preco || p.valor || 0) * (p.quantidade || p.qtd || 1)).toFixed(2)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  }

  // Não há dados do cliente no objeto pedido, apenas cliente_id
  // Exibe mensagem informando isso no e-mail
  let cliente = pedido.cliente || {};
  if (!cliente) cliente = {};
  
  // Obter endereço de entrega (prioriza o endereço específico do pedido)
  let enderecoEntrega = '';
  
  // 1. Prioridade: endereço de entrega específico do pedido
  if (pedido.endereco_entrega) {
    try {
      // Se for string JSON, faz parse
      if (typeof pedido.endereco_entrega === 'string') {
        const endereco = JSON.parse(pedido.endereco_entrega);
        const partes = [
          endereco.rua,
          endereco.numero,
          endereco.complemento,
          endereco.bairro,
          endereco.cidade,
          endereco.uf || endereco.estado,
          endereco.cep
        ].filter(parte => parte && parte.toString().trim() !== '');
        enderecoEntrega = partes.length > 0 ? partes.join(', ') : '';
      } else if (typeof pedido.endereco_entrega === 'object') {
        // Se já for objeto
        const endereco = pedido.endereco_entrega;
        const partes = [
          endereco.rua,
          endereco.numero,
          endereco.complemento,
          endereco.bairro,
          endereco.cidade,
          endereco.uf || endereco.estado,
          endereco.cep
        ].filter(parte => parte && parte.toString().trim() !== '');
        enderecoEntrega = partes.length > 0 ? partes.join(', ') : '';
      } else {
        // Se for string simples
        enderecoEntrega = pedido.endereco_entrega.toString();
      }
    } catch (e) {

      enderecoEntrega = pedido.endereco_entrega.toString();
    }
  }
  
  // 2. Fallback: endereço do cliente cadastrado (somente se não tiver endereço de entrega)
  if (!enderecoEntrega || enderecoEntrega.trim() === '') {
    const partes = [
      cliente.rua || cliente.endereco,
      cliente.numero,
      cliente.complemento,
      cliente.bairro,
      cliente.cidade,
      cliente.estado || cliente.uf,
      cliente.cep
    ].filter(parte => parte && parte.toString().trim() !== '');
    enderecoEntrega = partes.length > 0 ? partes.join(', ') : 'Endereço não informado';
  }
  
  // Debug: mostrar endereço final
  // Endereço processado
  
  // Produtos (se houver)
  let produtos = pedido.produtos || pedido.itens || pedido.carrinho || [];
  if (typeof produtos === 'string') {
    try { produtos = JSON.parse(produtos); } catch {}
  }
  // Resumo financeiro
  const total = pedido.valor_total || pedido.total || pedido.valorTotal || pedido.valor || produtos.reduce((s, p) => s + (Number(p.preco || p.valor || 0) * (p.quantidade || p.qtd || 1)), 0);

  const mailOptions = {
    from: 'Moovy <adilonalmeidasantos@gmail.com>',
    to: destinatario,
    subject: `Novo Pedido Realizado - Moovy`,
    text: JSON.stringify(pedido, null, 2),
    html: `
      <div style="font-family: Arial, sans-serif; background: #f7f7f7; padding: 32px; border-radius: 12px; max-width: 600px; margin: auto;">
        <div style="text-align:center; margin-bottom:24px;">
          <img src="https://i.imgur.com/1Q9Z1Zm.png" alt="Moovy Logo" style="height:80px; margin-bottom:16px; border-radius:12px; box-shadow:0 2px 8px rgba(0,0,0,0.08);"/>
          <h2 style="color: #ff6600; margin:0;">Novo Pedido Recebido!</h2>
        </div>
        <p style="font-size: 16px; color: #222;">Olá, você recebeu um novo pedido na <b>Moovy</b>. Confira os detalhes abaixo:</p>
        <div style="background: #fff; border-radius: 8px; padding: 20px; margin-top: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.05);">
          <h3 style="color:#ff6600; margin-top:0;">Dados do Cliente</h3>
          <ul style="list-style:none; padding:0; font-size:15px; color:#333;">
            <li><b>Nome:</b> ${cliente.nome || '-'}</li>
            <li><b>Telefone:</b> ${cliente.telefone || cliente.celular || pedido.telefone || '-'}</li>
            <li><b>E-mail:</b> ${cliente.email || pedido.email || '-'}</li>
          </ul>
          <h3 style="color:#ff6600; margin-bottom:8px;">Endereço de Entrega</h3>
          <div style="background:#f9f9f9; padding:12px; border-radius:6px; font-size:14px; color:#333;">
            ${enderecoEntrega}
          </div>
          <h3 style="color:#ff6600; margin-bottom:8px;">Produtos</h3>
          ${renderProdutos(produtos)}
          <div style="margin-top:18px; font-size:16px;">
            <b>Total do Pedido:</b> <span style="color:#ff6600; font-size:18px;">R$ ${Number(total).toFixed(2)}</span>
          </div>
          <!-- debug removido -->
        </div>
        <p style="margin-top: 32px; font-size: 14px; color: #888; text-align: center;">Moovy &copy; ${new Date().getFullYear()}</p>
      </div>
    `
  };
  await transporter.sendMail(mailOptions);

  // Enviar e-mail de agradecimento para o cliente, se houver e-mail válido
  const emailCliente = cliente.email || pedido.email;
  if (emailCliente && emailCliente !== destinatario) {
    const mailOptionsCliente = {
      from: 'Moovy <adilonalmeidasantos@gmail.com>',
      to: emailCliente,
      subject: 'Seu pedido foi recebido com sucesso! - Moovy',
      html: `
        <div style="font-family: Arial, sans-serif; background: #f7f7f7; padding: 32px; border-radius: 12px; max-width: 600px; margin: auto;">
          <div style="text-align:center; margin-bottom:24px;">
            <img src="https://i.imgur.com/1Q9Z1Zm.png" alt="Moovy Logo" style="height:80px; margin-bottom:16px; border-radius:12px; box-shadow:0 2px 8px rgba(0,0,0,0.08);"/>
            <h2 style="color: #ff6600; margin:0;">Obrigado por comprar na Moovy!</h2>
          </div>
          <p style="font-size: 16px; color: #222;">Olá${cliente.nome ? ', ' + cliente.nome : ''}!<br><br>Recebemos seu pedido e ele já está sendo processado. Em breve você receberá novidades sobre a entrega.<br><br><b>Confira os detalhes do(s) produto(s):</b></p>
          <div style="background: #fff; border-radius: 8px; padding: 20px; margin-top: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.05);">
            <h3 style="color:#ff6600; margin-bottom:8px;">Endereço de Entrega</h3>
            <div style="background:#f9f9f9; padding:12px; border-radius:6px; font-size:14px; color:#333; margin-bottom:16px;">
              ${enderecoEntrega}
            </div>
            <h3 style="color:#ff6600; margin-bottom:8px;">Produtos</h3>
            ${renderProdutos(produtos)}
            <div style="margin-top:18px; font-size:16px;">
              <b>Total do Pedido:</b> <span style="color:#ff6600; font-size:18px;">R$ ${Number(total).toFixed(2)}</span>
            </div>
          </div>
          <p style="margin-top: 32px; font-size: 14px; color: #888; text-align: center;">Moovy &copy; ${new Date().getFullYear()}</p>
        </div>
      `
    };
    await transporter.sendMail(mailOptionsCliente);
  }
}

module.exports = { sendEmailPedido };
