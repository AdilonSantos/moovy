const fs = require('fs');
const https = require('https');
const getPort = require('./get-port');

const certPath = 'localhost.pem';
const keyPath = 'localhost-key.pem';

(async () => {
  if (fs.existsSync(certPath) && fs.existsSync(keyPath)) {
    https.createServer({
      key: fs.readFileSync(keyPath),
      cert: fs.readFileSync(certPath)
    }, app).listen(443, () => {
      console.log('========================================');
      console.log('Servidor rodando em: https://localhost');
      console.log('Modo: HTTPS (certificados mkcert)');
      console.log('========================================');
    });
  } else {
    try {
      const port = await getPort(3000, 3010);
      app.listen(port, () => {
        console.log('========================================');
        console.log(`Servidor rodando em: http://localhost:${port}`);
        console.log('Modo: HTTP (sem certificados)');
        console.log('========================================');
      });
    } catch (err) {
      console.error('Nenhuma porta livre encontrada entre 3000 e 3010.');
      process.exit(1);
    }
  }
})();
