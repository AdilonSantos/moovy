// api.js - Funções para integração frontend-backend Moovy Oficial

const API_URL = '';

// Formatação brasileira de moeda
export function formatarMoeda(valor) {
  if (typeof valor !== 'number' || isNaN(valor)) {
    return 'R$ 0,00';
  }
  return 'R$ ' + valor.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

// Formatação brasileira de moeda para parcelas
export function formatarMoedaParcelas(valor, parcelas) {
  if (typeof valor !== 'number' || isNaN(valor) || !parcelas || parcelas <= 1) {
    return '';
  }
  const valorParcela = valor / Number(parcelas);
  return `ou ${parcelas}x de ${formatarMoeda(valorParcela)}`;
}

// Produtos
export async function listarProdutos() {

  const res = await fetch('/api/produtos');
  const data = await res.json();


  return data;
}

// Buscar produto específico por ID
export async function buscarProduto(id) {
  const res = await fetch(`/api/produtos/${id}`);
  if (!res.ok) throw new Error('Produto não encontrado');
  return await res.json();
}

// Cadastro de cliente
export async function cadastrarCliente(dados) {
  const res = await fetch('/api/cadastro', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dados)
  });
  const data = await res.json();
  if (data.success && data.id) {
    // Salva cliente no localStorage com id
    localStorage.setItem('cliente', JSON.stringify({ ...dados, id: data.id }));
  }
  return data;
}

// Login de cliente
export async function loginCliente(dados) {
  const res = await fetch('/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dados)
  });
  const data = await res.json();
  if (data.success && data.cliente && data.cliente.id) {
    // Salva cliente no localStorage com id
    localStorage.setItem('cliente', JSON.stringify(data.cliente));
  }
  return data;
}

// Carrinho (localStorage)
export function getCarrinho() {
  return JSON.parse(localStorage.getItem('carrinho') || '[]');
}

// Função para enriquecer itens do carrinho com dados completos dos produtos
export async function getCarrinhoEnriquecido() {
  const carrinho = getCarrinho();
  const carrinhoEnriquecido = [];
  
  for (const item of carrinho) {
    try {
      // Se o item já tem parcelas, usa ele como está
      if (item.parcelas) {
        carrinhoEnriquecido.push(item);
      } else {
        // Busca dados completos do produto
        const produtoCompleto = await buscarProduto(item.id);
        carrinhoEnriquecido.push({
          ...item,
          parcelas: produtoCompleto.parcelas
        });
      }
    } catch (error) {
      // Se não conseguir buscar o produto, mantém o item como está
      carrinhoEnriquecido.push(item);
    }
  }
  
  return carrinhoEnriquecido;
}

export function setCarrinho(itens) {
  localStorage.setItem('carrinho', JSON.stringify(itens));
}
export function limparCarrinho() {
  localStorage.removeItem('carrinho');
}
export function removerDoCarrinho(id, cor, tamanho) {
  let carrinho = getCarrinho();
  carrinho = carrinho.filter(item => 
    !(item.id == id && item.corSelecionada === cor && item.tamanhoSelecionado === tamanho)
  );
  setCarrinho(carrinho);
}
export function alterarQuantidadeCarrinho(id, cor, tamanho, delta) {
  let carrinho = getCarrinho();
  const item = carrinho.find(item => 
    item.id == id && item.corSelecionada === cor && item.tamanhoSelecionado === tamanho
  );
  
  if (item) {
    item.qtd += delta;
    
    // Se quantidade for 0 ou menor, remove o item
    if (item.qtd <= 0) {
      carrinho = carrinho.filter(cartItem => cartItem !== item);
    }
  }
  
  setCarrinho(carrinho);
}
