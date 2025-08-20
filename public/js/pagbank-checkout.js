// Frontend para integração PagBank Checkout Transparente
class PagBankCheckout {
  constructor() {
    this.pagSeguro = null;
    this.isInitialized = false;
  }

  // Inicializar SDK do PagBank
  async initialize() {
    if (this.isInitialized) return;

    try {
      // Carregar SDK do PagBank
      await this.loadScript('https://assets.pagseguro.com.br/checkout-sdk-js/rc/dist/browser/pagseguro.min.js');
      
      // Obter chave pública do backend
      const response = await fetch('/api/pagbank/public-key');
      const { publicKey } = await response.json();
      
      // Inicializar PagSeguro
      this.pagSeguro = new PagSeguro({
        env: 'sandbox', // 'production' para produção
        debug: true
      });

      await this.pagSeguro.authenticate({
        publicKey: publicKey
      });

      this.isInitialized = true;
  // ...existing code...
      
    } catch (error) {

      throw error;
    }
  }

  // Carregar script dinamicamente
  loadScript(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) {
        resolve();
        return;
      }

      const script = document.createElement('script');
      script.src = src;
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  // Processar pagamento PIX
  async processPixPayment(pedidoData) {
    await this.initialize();
    
    try {
      const response = await fetch('/api/pagbank/pix-payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(pedidoData)
      });

      const result = await response.json();
      
      if (result.success) {
        return {
          success: true,
          qr_code: result.qr_code,
          qr_code_text: result.qr_code_text,
          expiration_date: result.expiration_date,
          order_id: result.order_id
        };
      } else {
        throw new Error(result.error);
      }
      
    } catch (error) {

      return {
        success: false,
        error: error.message
      };
    }
  }

  // Processar pagamento com cartão
  async processCreditCardPayment(pedidoData, cardForm) {
    await this.initialize();
    
    try {
      // Criptografar dados do cartão
      const encryptedCard = await this.pagSeguro.encryptCard({
        publicKey: this.pagSeguro.publicKey,
        holder: cardForm.holder_name,
        number: cardForm.number.replace(/\s/g, ''),
        expMonth: cardForm.exp_month,
        expYear: cardForm.exp_year,
        securityCode: cardForm.security_code
      });

      const paymentData = {
        ...pedidoData,
        card: {
          encrypted: encryptedCard.encryptedCard,
          security_code: cardForm.security_code,
          holder_name: cardForm.holder_name,
          installments: cardForm.installments || 1
        }
      };

      const response = await fetch('/api/pagbank/credit-card-payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(paymentData)
      });

      const result = await response.json();
      
      if (result.success) {
        return {
          success: true,
          order_id: result.order_id,
          status: result.status
        };
      } else {
        throw new Error(result.error);
      }
      
    } catch (error) {

      return {
        success: false,
        error: error.message
      };
    }
  }

  // Obter opções de parcelamento
  async getInstallmentOptions(amount, brand) {
    await this.initialize();
    
    try {
      const response = await fetch(`/api/pagbank/installments?amount=${amount}&brand=${brand}`);
      const installments = await response.json();
      return installments;
    } catch (error) {

      return [];
    }
  }

  // Validar cartão
  validateCard(cardNumber) {
    if (!this.pagSeguro) return false;
    return this.pagSeguro.validateCard(cardNumber);
  }

  // Obter bandeira do cartão
  getCardBrand(cardNumber) {
    if (!this.pagSeguro) return null;
    return this.pagSeguro.getCardBrand(cardNumber);
  }
}

// Instância global do checkout
window.pagBankCheckout = new PagBankCheckout();
