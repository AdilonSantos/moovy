// Configurações do PagBank
const PAGBANK_CONFIG = {
  // Use SANDBOX para desenvolvimento, PRODUCTION para produção
  ENVIRONMENT: process.env.NODE_ENV === 'production' ? 'PRODUCTION' : 'SANDBOX',
  
  SANDBOX: {
    CLIENT_ID: process.env.PAGBANK_SANDBOX_CLIENT_ID || '',
    CLIENT_SECRET: process.env.PAGBANK_SANDBOX_CLIENT_SECRET || '',
    PUBLIC_KEY: process.env.PAGBANK_SANDBOX_PUBLIC_KEY || '',
    BASE_URL: 'https://sandbox.api.pagseguro.com'
  },
  
  PRODUCTION: {
    CLIENT_ID: process.env.PAGBANK_PRODUCTION_CLIENT_ID || '',
    CLIENT_SECRET: process.env.PAGBANK_PRODUCTION_CLIENT_SECRET || '',
    PUBLIC_KEY: process.env.PAGBANK_PRODUCTION_PUBLIC_KEY || '',
    BASE_URL: 'https://api.pagseguro.com'
  }
};

// Função para obter configuração atual
function getConfig() {
  return PAGBANK_CONFIG[PAGBANK_CONFIG.ENVIRONMENT];
}

module.exports = { PAGBANK_CONFIG, getConfig };
