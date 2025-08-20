const https = require('https');
const { getConfig } = require('./config');

class PagBankAPI {
  constructor() {
    this.config = getConfig();
    this.accessToken = null;
    this.tokenExpiration = null;
  }

  // Obter token de acesso
  async getAccessToken() {
    if (this.accessToken && this.tokenExpiration && Date.now() < this.tokenExpiration) {
      return this.accessToken;
    }

    // O corpo deve ser apenas grant_type=client_credentials
  const data = Buffer.from('grant_type=client_credentials');
    // Authorization: Basic base64(CLIENT_ID:CLIENT_SECRET)
    const basicAuth = Buffer.from(`${this.config.CLIENT_ID}:${this.config.CLIENT_SECRET}`).toString('base64');
    try {

  // ...existing code...
      const response = await this.makeRequest('POST', '/oauth2/token', data, {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${basicAuth}`
      });

      this.accessToken = response.access_token;
      this.tokenExpiration = Date.now() + (response.expires_in * 1000);
      return this.accessToken;
    } catch (error) {
      console.error('Erro ao obter token PagBank:', error);
      throw error;
    }
  }

  // Criar pedido
  async createOrder(orderData) {
    const token = await this.getAccessToken();
    
    const data = JSON.stringify({
      reference_id: orderData.reference_id,
      customer: orderData.customer,
      items: orderData.items,
      charges: orderData.charges,
      notification_urls: orderData.notification_urls || []
    });

    try {
      const response = await this.makeRequest('POST', '/orders', data, {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      });

      return response;
    } catch (error) {
      console.error('Erro ao criar pedido PagBank:', error);
      throw error;
    }
  }

  // Fazer requisição HTTP
  async makeRequest(method, path, data, headers = {}) {
    return new Promise((resolve, reject) => {
      // Garante Accept: application/json em todas as requisições
      headers = Object.assign({ 'Accept': 'application/json' }, headers);
      const options = {
        hostname: this.config.BASE_URL.replace('https://', ''),
        port: 443,
        path: path,
        method: method,
        headers: headers
      };

      const req = https.request(options, (res) => {
        let responseData = '';

        res.on('data', (chunk) => {
          responseData += chunk;
        });

        res.on('end', () => {
          // ...existing code...
          try {
            const parsedData = JSON.parse(responseData);
            if (res.statusCode >= 200 && res.statusCode < 300) {
              resolve(parsedData);
            } else {
              reject(new Error(`PagBank API Error: ${res.statusCode} - ${JSON.stringify(parsedData)}`));
            }
          } catch (error) {
            reject(new Error(`Error parsing response: ${error.message}. Resposta recebida: ${responseData}`));
          }
        });
      });

      req.on('error', (error) => {
        reject(error);
      });

      if (data) {
        req.write(data);
      }

      req.end();
    });
  }
}

module.exports = PagBankAPI;
