# 🔧 GUIA DE USO - PERFIL DO SITE MOOVY

## 🎯 NOVA FUNCIONALIDADE: GERENCIAMENTO COMPLETO DO SITE

### ✅ **O QUE FOI CRIADO:**

1. **Página de Perfil** (`/admin/perfil.html`)
2. **Sistema de Configurações** (backend completo)
3. **Gerenciamento de Usuários** (múltiplos admins)
4. **Configuração PagBank** (credenciais seguras)
5. **Configuração Email** (notificações automáticas)
6. **Informações de Contato** (rodapé e páginas)

---

## 🚀 COMO ACESSAR

### **📱 Pelo Dashboard Admin:**
```bash
1. Acesse: http://localhost:3000/admin/controle.html
2. Clique no card "Perfil" (ícone de engrenagem)
3. Ou use o menu mobile > "Perfil do Site"
```

### **🔗 Direto pela URL:**
```bash
http://localhost:3000/admin/perfil.html
```

---

## 🏪 CONFIGURAÇÕES DA LOJA

### **📝 O que pode configurar:**
- ✅ **Nome da Loja** (ex: Moovy)
- ✅ **Slogan/Descrição** (ex: Moda Moderna e Estilosa)
- ✅ **Logo URL** (link da imagem)
- ✅ **CNPJ** (documento da empresa)
- ✅ **Inscrição Estadual**
- ✅ **Endereço Completo**

### **💾 Como salvar:**
```bash
1. Preencha os campos
2. Clique "Salvar Configurações"
3. Configurações são salvas no banco automaticamente
```

---

## 💳 CONFIGURAÇÕES PAGBANK

### **🔐 Credenciais Seguras:**
- ✅ **Client ID** (identificação da aplicação)
- ✅ **Client Secret** (chave secreta)
- ✅ **Token** (token de acesso)
- ✅ **URL Webhook** (notificações automáticas)

### **🧪 Ambientes:**
- **Sandbox:** Para testes (padrão)
- **Produção:** Para vendas reais

### **⚡ Funcionalidades:**
```bash
✅ Salvar credenciais no banco
✅ Atualizar arquivo .env automaticamente
✅ Testar conexão com PagBank
✅ Senhas ocultas/visíveis
```

---

## 📧 CONFIGURAÇÕES DE EMAIL

### **📮 Provedor de Email:**
- **Gmail** (padrão e configurado)
- **Outlook** (disponível)
- **Personalizado** (outros provedores)

### **🔑 Configurações:**
- ✅ **Email Remetente** (quem envia)
- ✅ **Senha de App** (Gmail App Password)
- ✅ **Nome de Exibição** (Moovy)
- ✅ **Email Admin** (recebe pedidos)

### **✉️ Teste de Email:**
```bash
1. Configure as credenciais
2. Clique "Enviar Email Teste"
3. Verifica se chegou no email admin
```

---

## 👥 GERENCIAMENTO DE USUÁRIOS

### **🆕 Adicionar Usuário:**
```bash
1. Nome de usuário (único)
2. Senha (será criptografada)
3. Nível de acesso:
   - Administrador (acesso total)
   - Moderador (acesso limitado)
   - Visualização (somente leitura)
```

### **👤 Gerenciar Usuários:**
- ✅ **Ver lista completa**
- ✅ **Alterar status** (ativo/inativo)
- ✅ **Excluir usuários** (exceto admin principal)
- ✅ **Último acesso**

### **🔒 Níveis de Acesso:**
```bash
🔴 Administrador: Acesso total (incluindo perfil)
🟡 Moderador: Acesso limitado (sem configurações)
🔵 Visualização: Apenas consultar dados
```

---

## 📞 INFORMAÇÕES DE CONTATO

### **📱 Contatos:**
- ✅ **Telefone Principal**
- ✅ **Telefone Secundário**
- ✅ **WhatsApp** (link direto)
- ✅ **Email de Contato**

### **⏰ Funcionamento:**
- ✅ **Horário de Funcionamento** (texto livre)

### **🌐 Redes Sociais:**
- ✅ **Instagram** (URL completa)
- ✅ **Facebook** (URL completa)

---

## 🛠️ COMO FUNCIONA O BACKEND

### **📊 API Endpoints:**

#### **📋 Buscar Configurações:**
```bash
GET /api/admin/config
Retorna: todas as configurações organizadas
```

#### **💾 Salvar por Categoria:**
```bash
POST /api/admin/config/loja
POST /api/admin/config/pagbank
POST /api/admin/config/email
POST /api/admin/config/contato
```

#### **👥 Gerenciar Usuários:**
```bash
GET /api/admin/usuarios          # Listar
POST /api/admin/usuarios         # Adicionar
PUT /api/admin/usuarios/:id/status # Alterar status
DELETE /api/admin/usuarios/:id   # Excluir
```

#### **🧪 Testes:**
```bash
POST /api/admin/test/pagbank     # Testar PagBank
POST /api/admin/test/email       # Testar Email
```

---

## 🗄️ BANCO DE DADOS

### **📝 Tabela: config_site**
```sql
categoria | chave | valor
----------|-------|------
loja      | nome  | Moovy
pagbank   | token | xxxxx
email     | senha | xxxxx
contato   | phone | xxxxx
```

### **👤 Tabela: admin_usuarios**
```sql
id | usuario | senha | nivel | status | ultimo_acesso
---|---------|-------|-------|--------|---------------
1  | admin   | hash  | admin | ativo  | 2025-01-15
```

---

## 🔄 INTEGRAÇÃO AUTOMÁTICA

### **⚙️ Atualizações Automáticas:**

1. **PagBank:** Atualiza `.env` automaticamente
2. **Email:** Atualiza `sendNotification.js`
3. **Contato:** Disponível para usar nas páginas
4. **Loja:** Configurações globais do site

### **📧 Sistema de Notificações:**
```bash
✅ Confirmação de salvamento
✅ Testes de funcionalidade
✅ Avisos de erro
✅ Validações em tempo real
```

---

## 🎨 INTERFACE DO USUÁRIO

### **📱 Design Responsivo:**
- ✅ **Tabs organizadas** por categoria
- ✅ **Campos bem organizados**
- ✅ **Validações visuais**
- ✅ **Senhas ocultas/visíveis**
- ✅ **Notificações elegantes**

### **🎯 Funcionalidades UX:**
- ✅ **Auto-save** em formulários
- ✅ **Confirmação** para ações críticas
- ✅ **Loading states** durante operações
- ✅ **Feedback visual** instantâneo

---

## 🔐 SEGURANÇA

### **🛡️ Medidas Implementadas:**
- ✅ **Senhas criptografadas** (bcrypt)
- ✅ **Validações de entrada**
- ✅ **Sanitização de dados**
- ✅ **Prevenção de SQL Injection**
- ✅ **Controle de acesso por nível**

### **⚠️ Dados Sensíveis:**
- **PagBank:** Credenciais ocultas
- **Email:** Senhas de app protegidas
- **Usuários:** Hashes seguros

---

## ✅ CHECKLIST DE USO

### **🚀 Primeira Configuração:**
- [ ] ✅ Acessar `/admin/perfil.html`
- [ ] ✅ Configurar informações da loja
- [ ] ✅ Inserir credenciais PagBank reais
- [ ] ✅ Configurar email para produção
- [ ] ✅ Adicionar informações de contato
- [ ] ✅ Criar usuários adicionais (se necessário)

### **🧪 Testar Funcionalidades:**
- [ ] ✅ Testar conexão PagBank
- [ ] ✅ Enviar email de teste
- [ ] ✅ Verificar salvamento das configurações
- [ ] ✅ Testar níveis de acesso dos usuários

---

## 🎉 BENEFÍCIOS DA NOVA FUNCIONALIDADE

### **📈 Para o Administrador:**
1. **Controle Total:** Gerencia tudo em um local
2. **Múltiplos Usuários:** Delega responsabilidades
3. **Configuração Fácil:** Interface intuitiva
4. **Testes Integrados:** Valida configurações

### **🚀 Para o Negócio:**
1. **Profissionalização:** Configurações centralizadas
2. **Escalabilidade:** Múltiplos administradores
3. **Segurança:** Credenciais protegidas
4. **Facilidade:** Alterações sem código

---

## 🎯 PRÓXIMOS PASSOS

### **1. Usar a Nova Funcionalidade:**
```bash
1. Acesse /admin/perfil.html
2. Configure todas as abas
3. Teste as funcionalidades
4. Adicione usuários conforme necessário
```

### **2. Para Produção:**
```bash
1. Configure credenciais PagBank reais
2. Use email corporativo
3. Adicione informações de contato reais
4. Crie backup das configurações
```

**🎉 SISTEMA DE PERFIL 100% FUNCIONAL E PRONTO PARA USO!**

### **📞 Em caso de dúvidas:**
- Verifique as notificações na interface
- Consulte os logs do servidor
- Teste cada funcionalidade separadamente
- Use o ambiente sandbox antes da produção
