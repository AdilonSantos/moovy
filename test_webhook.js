// Teste manual de rota webhook Mercado Pago
// Salve como: test_webhook.js

const https = require('https');

const options = {
  hostname: 'a311c55c11c5.ngrok-free.app', // Substitua pela sua URL do ngrok
  port: 443,
  path: '/webhook/mercadopago',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength('{}')
  }
};

const req = https.request(options, res => {
  res.on('data', d => process.stdout.write(d));
});

req.on('error', error => {
  console.error(error);
});

req.write('{}');
req.end();
