# 💳 TESTE DE CARTÃO DE CRÉDITO E PARCELAMENTO - MOOVY

## 🎯 COMO FUNCIONA O TESTE NO SISTEMA ATUAL

### ✅ **FLUXO COMPLETO IMPLEMENTADO:**

1. **Cliente escolhe produtos** e vai ao carrinho
2. **Seleciona "Cartão de Crédito"** como forma de pagamento
3. **Preenche dados do cartão** (criptografados via SDK PagBank)
4. **Escolhe parcelamento** (opções dinâmicas até 12x)
5. **Sistema processa** via API PagBank
6. **Aprovação instantânea** (sandbox) ou real (produção)
7. **Estoque atualizado** automaticamente
8. **Email enviado** para cliente e admin

---

## 🧪 DADOS DE TESTE PARA CARTÃO (SANDBOX)

### **💳 CARTÕES DE TESTE PAGBANK:**

#### **✅ CARTÃO APROVADO:**
```bash
Número: 4111 1111 1111 1111
Validade: 12/30
CVV: 123
Nome: TESTE SANDBOX APROVADO
```

#### **❌ CARTÃO RECUSADO:**
```bash
Número: 4000 0000 0000 0002
Validade: 12/30
CVV: 123
Nome: TESTE SANDBOX RECUSADO
```

#### **⏳ CARTÃO PROCESSANDO:**
```bash
Número: 4000 0000 0000 0077
Validade: 12/30
CVV: 123
Nome: TESTE SANDBOX PROCESSANDO
```

### **👤 DADOS DO CLIENTE (SANDBOX):**
```bash
Nome: João Silva Teste
Email: teste@exemplo.com
CPF: 000.000.000-00
Telefone: (11) 99999-9999
```

---

## 🛒 PASSO A PASSO DO TESTE

### **1. PREPARAR AMBIENTE:**
```bash
# Iniciar servidor
cd c:\Moovy
node server.js

# Acessar: http://localhost:3000
```

### **2. ADICIONAR PRODUTOS:**
1. **Navegar** para página masculino/feminino
2. **Escolher produtos** (ex: Calça R$ 300,00)
3. **Adicionar ao carrinho**
4. **Ir para checkout**

### **3. TESTE DE PARCELAMENTO:**

#### **Produto R$ 300,00 - Opções de Parcelamento:**
```bash
1x de R$ 300,00 (sem juros)
2x de R$ 150,00 (sem juros)
3x de R$ 100,00 (sem juros)
4x de R$ 75,00 (sem juros)
5x de R$ 60,00 (sem juros)
6x de R$ 50,00 (sem juros)
7x de R$ 42,86 (com juros)
8x de R$ 37,50 (com juros)
9x de R$ 33,33 (com juros)
10x de R$ 30,00 (com juros)
11x de R$ 27,27 (com juros)
12x de R$ 25,00 (com juros)
```

### **4. PREENCHER FORMULÁRIO:**
```html
<!-- Formulário que aparecerá no checkout -->
Nome no Cartão: TESTE SANDBOX APROVADO
Número: 4111 1111 1111 1111
Validade: 12/30
CVV: 123
Parcelas: [Escolher de 1x a 12x]
```

### **5. CENÁRIOS DE TESTE:**

#### **✅ TESTE 1: APROVAÇÃO À VISTA**
```bash
Cartão: 4111 1111 1111 1111
Parcelas: 1x
Resultado Esperado: ✅ Aprovado imediatamente
```

#### **✅ TESTE 2: APROVAÇÃO PARCELADO**
```bash
Cartão: 4111 1111 1111 1111
Parcelas: 6x
Resultado Esperado: ✅ Aprovado em 6x
```

#### **❌ TESTE 3: RECUSA**
```bash
Cartão: 4000 0000 0000 0002
Parcelas: 1x
Resultado Esperado: ❌ Recusado
```

---

## 🔍 O QUE OBSERVAR NO TESTE

### **📱 INTERFACE DO USUÁRIO:**

1. **Formatação Automática:**
   - Número do cartão: `4111 1111 1111 1111`
   - Validade: `12/30`
   - CPF: `000.000.000-00`

2. **Opções de Parcelamento:**
   - Carregamento dinâmico baseado no valor
   - Juros calculados automaticamente
   - Exibição clara de valor por parcela

3. **Validações em Tempo Real:**
   - Algoritmo de Luhn para validação do cartão
   - Verificação de bandeira (Visa, Master, etc.)
   - Campos obrigatórios

### **⚙️ BACKEND (LOGS):**

```bash
# Logs que você verá no terminal:
✅ PagBank SDK inicializado
✅ Cartão criptografado via SDK
✅ Pedido enviado para PagBank
✅ Resposta recebida: APPROVED
✅ Estoque atualizado
✅ Email enviado
```

### **📧 EMAILS ENVIADOS:**

1. **Para Admin:**
   ```
   Assunto: Novo Pedido Realizado - Moovy
   Contém: Dados do cliente, produtos, valor total
   ```

2. **Para Cliente:**
   ```
   Assunto: Seu pedido foi recebido com sucesso! - Moovy
   Contém: Confirmação, produtos, endereço de entrega
   ```

---

## 💻 TESTE VIA PÁGINA ESPECÍFICA

### **ACESSAR PÁGINA DE TESTE:**
```bash
URL: http://localhost:3000/teste-pagbank.html
```

### **TESTE RÁPIDO DE CARTÃO:**
```javascript
// JavaScript disponível na página de teste
async function testCreditCard() {
  const testData = {
    customer: {
      name: 'João Silva Teste',
      email: 'teste@exemplo.com',
      tax_id: '00000000000',
      phone_area: '11',
      phone_number: '999999999'
    },
    items: [{
      id: 1,
      name: 'Produto Teste',
      quantity: 1,
      price: 100.00
    }],
    card: {
      number: '4111111111111111',
      holder_name: 'TESTE SANDBOX',
      exp_month: '12',
      exp_year: '30',
      security_code: '123',
      installments: 3
    }
  };
  
  // Teste será executado automaticamente
}
```

---

## 📊 TAXAS E FEES (CONFORME IMPLEMENTADO)

### **💰 TAXAS PAGBANK NO SISTEMA:**

```javascript
// Conforme backend/pagbank/fees.js
PIX: 1.49%
Cartão à vista: 3.49%
Cartão 2x-6x: 4.49%
Cartão 7x-12x: 5.49%
Débito: 2.49%
```

### **🧮 CÁLCULO DE EXEMPLO:**
```bash
Produto: R$ 300,00
Parcelamento: 6x

Taxa PagBank: 4.49%
Fee: R$ 13,47
Valor líquido: R$ 286,53
Parcela: R$ 50,00 (para o cliente)
```

---

## 🔄 WEBHOOK E CONFIRMAÇÃO

### **📡 FLUXO AUTOMÁTICO:**

1. **Pagamento processado** no PagBank
2. **Webhook enviado** para: `/api/pagbank/webhook`
3. **Status atualizado** no banco de dados
4. **Estoque decrementado** automaticamente
5. **Email de confirmação** disparado

### **📋 STATUS POSSÍVEIS:**
```bash
PENDING: Processando
PAID: Pago (aprovado)
DECLINED: Recusado
CANCELED: Cancelado
```

---

## 🛠️ TROUBLESHOOTING

### **❌ ERRO: "Cartão inválido"**
**Solução:**
- Usar exatamente: `4111 1111 1111 1111`
- Verificar se SDK está carregado
- Confirmar credenciais no .env

### **❌ ERRO: "Parcelamento não disponível"**
**Solução:**
- Valor mínimo: R$ 30,00
- Máximo 12 parcelas
- Verificar configuração PagBank

### **❌ ERRO: "Webhook não recebido"**
**Solução:**
- Verificar URL webhook no painel PagBank
- Confirmar servidor acessível
- Checar logs do webhook

---

## 📋 CHECKLIST DE TESTE

### **PRÉ-TESTE:**
- [ ] ✅ Servidor rodando
- [ ] ✅ Credenciais PagBank configuradas
- [ ] ✅ Produtos cadastrados no sistema
- [ ] ✅ Email configurado

### **DURANTE O TESTE:**
- [ ] ✅ Adicionar produto ao carrinho
- [ ] ✅ Preencher dados do cliente
- [ ] ✅ Escolher cartão de crédito
- [ ] ✅ Selecionar parcelamento
- [ ] ✅ Confirmar pagamento
- [ ] ✅ Verificar aprovação
- [ ] ✅ Confirmar estoque atualizado
- [ ] ✅ Verificar emails enviados

### **PÓS-TESTE:**
- [ ] ✅ Pedido salvo no banco
- [ ] ✅ Status correto
- [ ] ✅ Webhook funcionando
- [ ] ✅ Logs sem erros

---

## 🎯 CENÁRIOS AVANÇADOS

### **💳 TESTE MÚLTIPLAS BANDEIRAS:**
```bash
Visa: 4111 1111 1111 1111
Mastercard: 5555 5555 5555 4444
Elo: 6362 9700 0000 0005
```

### **📱 TESTE RESPONSIVO:**
- Desktop: Formulário completo
- Mobile: Interface otimizada
- Tablet: Layout adaptativo

### **🔄 TESTE WEBHOOK:**
```bash
# Simular webhook manual
curl -X POST http://localhost:3000/api/pagbank/webhook \
  -H "Content-Type: application/json" \
  -d '{"charges":[{"id":"CHARGE_123","status":"PAID"}]}'
```

---

## 🎉 RESULTADO ESPERADO

### **✅ TESTE BEM-SUCEDIDO:**
```bash
1. ✅ Pagamento aprovado instantaneamente
2. ✅ Estoque atualizado automaticamente
3. ✅ Emails enviados (admin + cliente)
4. ✅ Pedido salvo com status "Pago"
5. ✅ Webhook processado corretamente
6. ✅ Logs limpos sem erros
```

**🚀 SISTEMA PRONTO PARA PAGAMENTOS REAIS COM CARTÃO!**
