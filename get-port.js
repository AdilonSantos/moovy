// get-port.js
// Função utilitária para encontrar uma porta livre
const net = require('net');

function getPort(startPort = 3000, maxPort = 3010) {
  return new Promise((resolve, reject) => {
    function tryPort(port) {
      if (port > maxPort) return reject(new Error('Nenhuma porta livre encontrada'));
      const server = net.createServer();
      server.unref();
      server.on('error', () => tryPort(port + 1));
      server.listen(port, () => {
        server.close(() => resolve(port));
      });
    }
    tryPort(startPort);
  });
}

module.exports = getPort;
