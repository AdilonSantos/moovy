// Configuração de taxas do PagBank para cálculo financeiro
// Baseado na tabela oficial de taxas PagBank 2024/2025

const PAGBANK_FEES = {
  // Taxas PIX
  PIX: {
    rate: 0.0149, // 1,49% sobre o valor da transação
    fixed: 0.0, // Sem taxa fixa
    description: 'PIX - Taxa de 1,49%'
  },

  // Taxas Cartão de Crédito (variam por bandeira e parcelamento)
  CREDIT_CARD: {
    // Débito à vista
    debit: {
      rate: 0.0249, // 2,49%
      fixed: 0.0,
      description: 'Cartão Débito - 2,49%'
    },
    
    // Crédito à vista
    credit_1x: {
      rate: 0.0349, // 3,49%
      fixed: 0.0,
      description: 'Cartão Crédito à vista - 3,49%'
    },
    
    // Crédito parcelado (2x a 6x)
    credit_2_6x: {
      rate: 0.0449, // 4,49%
      fixed: 0.0,
      description: 'Cartão Crédito 2x-6x - 4,49%'
    },
    
    // Crédito parcelado (7x a 12x)
    credit_7_12x: {
      rate: 0.0549, // 5,49%
      fixed: 0.0,
      description: 'Cartão Crédito 7x-12x - 5,49%'
    }
  },

  // Boleto (se implementado futuramente)
  BOLETO: {
    rate: 0.0, // Sem taxa percentual
    fixed: 2.50, // R$ 2,50 por boleto
    description: 'Boleto - R$ 2,50 por transação'
  }
};

/**
 * Calcula a taxa do PagBank para uma transação
 * ...existing code...
 * @param {number} amount - Valor da transação em reais
 * @param {number} installments - Número de parcelas (para cartão)
 * @returns {object} - { fee: valor_da_taxa, rate: percentual, description: descrição }
 */
function calculatePagBankFee(paymentMethod, amount, installments = 1) {
  let feeConfig;
  
  switch (paymentMethod.toUpperCase()) {
    case 'PIX':
      feeConfig = PAGBANK_FEES.PIX;
      break;
      
    case 'CREDIT_CARD':
      if (installments === 1) {
        feeConfig = PAGBANK_FEES.CREDIT_CARD.credit_1x;
      } else if (installments >= 2 && installments <= 6) {
        feeConfig = PAGBANK_FEES.CREDIT_CARD.credit_2_6x;
      } else if (installments >= 7 && installments <= 12) {
        feeConfig = PAGBANK_FEES.CREDIT_CARD.credit_7_12x;
      } else {
        // Default para parcelado
        feeConfig = PAGBANK_FEES.CREDIT_CARD.credit_2_6x;
      }
      break;
      
    case 'DEBIT_CARD':
      feeConfig = PAGBANK_FEES.CREDIT_CARD.debit;
      break;
      
    case 'BOLETO':
      feeConfig = PAGBANK_FEES.BOLETO;
      break;
      
    default:
  // ...existing code...
      feeConfig = PAGBANK_FEES.PIX;
  }
  
  const percentualFee = amount * feeConfig.rate;
  const totalFee = percentualFee + feeConfig.fixed;
  
  return {
    fee: Math.round(totalFee * 100) / 100, // Arredondar para 2 decimais
    rate: feeConfig.rate,
    fixed: feeConfig.fixed,
    description: feeConfig.description,
    percentual: feeConfig.rate * 100
  };
}

/**
 * Calcula o valor líquido após descontar taxa do PagBank
 * ...existing code...
 * @param {number} amount - Valor bruto da transação
 * @param {number} installments - Número de parcelas
 * @returns {object} - { gross: valor_bruto, fee: taxa, net: valor_liquido }
 */
function calculateNetAmount(paymentMethod, amount, installments = 1) {
  const feeData = calculatePagBankFee(paymentMethod, amount, installments);
  
  return {
    gross: amount,
    fee: feeData.fee,
    net: amount - feeData.fee,
    rate: feeData.rate,
    description: feeData.description
  };
}

module.exports = {
  PAGBANK_FEES,
  calculatePagBankFee,
  calculateNetAmount
};
