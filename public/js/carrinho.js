// ...existing code...
import * as api from './api.js';
import { inicializarMercadoPago, criarTokenCartao, pagarPix, pagarCartao } from './mercadopago-checkout.js';

document.addEventListener('DOMContentLoaded', () => {
  // Verifica se o cliente está logado
  function isClienteLogado() {
    try {
      const c = JSON.parse(localStorage.getItem('cliente') || 'null');
      return c && c.id;
    } catch {
      return false;
    if (btnFinalizar && modalPagamento) {

  // ...existing code...
      btnFinalizar.addEventListener('click', async (e) => {
        e.preventDefault();
  // ...existing code...
        // ...existing code...
      });
    }

  carrinhoItens.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const id = String(btn.getAttribute('data-id'));
    // Sempre leia o carrinho atualizado do localStorage antes de qualquer ação
    // Sempre trabalhe com o carrinho mais recente
    let itens = api.getCarrinho();
    const idx = itens.findIndex(i => String(i.id) === id);
    if (idx === -1) return;
    if (btn.dataset.action === 'mais') {
      // Buscar estoque disponível para o produto/cor/tamanho
      (async () => {
        const produto = await fetch(`/api/produtos/${itens[idx].id}`).then(r => r.json());
        let estoque = 99;
        if (produto.cores_tamanhos && Array.isArray(produto.cores_tamanhos)) {
          let encontrado = null;
          produto.cores_tamanhos.forEach(v => {
            if (Array.isArray(v.tamanhos)) {
              v.tamanhos.forEach(tam => {
                if (v.cor === itens[idx].corSelecionada && tam === itens[idx].tamanhoSelecionado) {
                  encontrado = v.qtd || 1;
                }
              });
            } else if (v.tamanho) {
              if (v.cor === itens[idx].corSelecionada && v.tamanho === itens[idx].tamanhoSelecionado) {
                encontrado = v.qtd || 1;
              }
            }
          });
          estoque = encontrado !== null ? encontrado : 99;
        }
        const novaQtd = Math.min(estoque, Math.max(1, parseInt(itens[idx].qtd, 10) + 1 || 1));
        itens[idx].qtd = Math.round(novaQtd);
        api.setCarrinho(itens);
        setTimeout(() => {
          renderCarrinho().then(() => {
            if (window.atualizarCarrinhoNavbar) window.atualizarCarrinhoNavbar();
          });
        }, 0);
      })();
    } else if (btn.dataset.action === 'menos') {
      itens[idx].qtd = Math.max(1, parseInt(itens[idx].qtd, 10) - 1 || 1);
      itens[idx].qtd = Math.round(itens[idx].qtd);
      api.setCarrinho(itens);
    } else if (btn.dataset.action === 'remover') {
      itens.splice(idx, 1);
      api.setCarrinho(itens);
    }
    // Sempre renderize a partir do localStorage atualizado
    setTimeout(() => {
      renderCarrinho().then(() => {
        if (window.atualizarCarrinhoNavbar) window.atualizarCarrinhoNavbar();
      });
    }, 0);
  });

  // Limpar carrinho
  const limparBtn = document.getElementById('limparCarrinhoBtn');
  if (limparBtn) {
    limparBtn.addEventListener('click', (e) => {
      e.preventDefault();
  if (window.confirm('Tem certeza que deseja remover todos os itens do carrinho?')) {
        api.limparCarrinho();
        renderCarrinho().then(() => {
          if (window.atualizarCarrinhoNavbar) window.atualizarCarrinhoNavbar();
        });
      }
    });
// ...existing code...

  // Modal pagamento
  // Modal multi-etapas
  const modalPagamento = document.getElementById('modal-pagamento');
  const fecharModal = document.getElementById('fechar-modal-pagamento');
  const opcoesPagamento = document.querySelectorAll('.pagamento-opcao');
  const etapa1 = document.getElementById('etapa-pagamento-1');
  const etapa2 = document.getElementById('etapa-pagamento-2');
  const etapaPix = document.getElementById('etapa-pagamento-pix');
  const etapaFinal = document.getElementById('etapa-pagamento-final');
  const spinner = document.getElementById('pagamento-spinner');
  const finalSucesso = document.getElementById('pagamento-final-sucesso');
  const resumoPedido = document.getElementById('resumo-pedido');
  const fecharFinalSucesso = document.getElementById('fechar-final-sucesso');
  const voltar1 = document.getElementById('voltar-pagamento-1');
  const voltar1b = document.getElementById('voltar-pagamento-1b');
  const copiarPix = document.getElementById('copiar-pix');
  const confirmarPix = document.getElementById('confirmar-pix');

  let tipoPagamento = null;

  function resetModal() {
    etapa1.classList.remove('hidden');
    etapa2.classList.add('hidden');
    etapaPix.classList.add('hidden');
    etapaFinal.classList.add('hidden');
    spinner.classList.remove('hidden');
    finalSucesso.classList.add('hidden');
    tipoPagamento = null;
// ...existing code...

  if (btnFinalizar && modalPagamento) {
    btnFinalizar.addEventListener('click', async (e) => {
      e.preventDefault();
      // Checagens de carrinho e login
      const itens = api.getCarrinho();
      if (!itens.length) {
        let aviso = document.getElementById('msg-carrinho-vazio');
        if (!aviso) {
          aviso = document.createElement('div');
          aviso.id = 'msg-carrinho-vazio';
          aviso.className = 'flex items-center justify-center gap-2 text-center text-red-600 font-bold my-4';
          btnFinalizar.parentNode.insertBefore(aviso, btnFinalizar.nextSibling);
        }
        aviso.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-yellow-400 mr-2 flex-shrink-0 drop-shadow-lg" fill="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#FDE047"/><path d="M12 8v4m0 4h.01" stroke="#B91C1C" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>O carrinho está vazio.';
        btnFinalizar.disabled = true;
        setTimeout(() => {
          if (aviso) aviso.remove();
          btnFinalizar.disabled = false;
        }, 2500);
        return;
      }
      if (!isClienteLogado()) {
        atualizarEstadoLogin();
        return;
      }
      // Sempre mostrar o modal de endereço ANTES de liberar pagamento
      // Só libera o modal de pagamento após confirmação do endereço
      mostrarModalEndereco();
      // O fluxo de pagamento só será liberado após o usuário confirmar o endereço
    });
// ...existing code...
  if (fecharModal && modalPagamento) {
    fecharModal.addEventListener('click', () => {
      modalPagamento.classList.add('hidden');
    });
  }
  opcoesPagamento.forEach(btn => {
    btn.addEventListener('click', async () => {
      tipoPagamento = btn.getAttribute('data-pagamento');
      etapa1.classList.add('hidden');
      if (tipoPagamento === 'cartao') {
        etapa2.classList.remove('hidden');
        // Montar formulário Mercado Pago apenas uma vez
        let publicKey = '';
        try {
          const resp = await fetch('/api/mercadopago/public-key');
          const data = await resp.json();
          publicKey = data.publicKey || '';
        } catch {}
        if (!publicKey) {
          showMessage('Public Key Mercado Pago não configurada.', 'error');
          return;
        }
        // Aguarda o SDK Mercado Pago estar disponível
        function mountCardForm() {
          // ...existing code...
          if (!window.MercadoPago) {
            setTimeout(mountCardForm, 100);
            return;
          }
          if (window.cardFormInstance && typeof window.cardFormInstance.unmount === 'function') {
            window.cardFormInstance.unmount();
          }
          const mpCardFormDiv = document.getElementById('mp-card-form');
          if (mpCardFormDiv) mpCardFormDiv.innerHTML = '';
          const mpInstance = new window.MercadoPago(publicKey, { locale: 'pt-BR' });
          window.cardFormInstance = mpInstance.cardForm({
            amount: document.getElementById('carrinhoTotal').textContent.replace('R$ ', '').replace(',', '.'),
            autoMount: true,
            form: {
              id: 'mp-card-form',
              cardholderName: { id: 'cardholderName', placeholder: 'Nome impresso no cartão' },
              cardholderEmail: { id: 'cardholderEmail', placeholder: 'E-mail' },
              cardNumber: { id: 'cardNumber', placeholder: 'Número do cartão' },
              cardExpirationMonth: { id: 'cardExpirationMonth', placeholder: 'MM' },
              cardExpirationYear: { id: 'cardExpirationYear', placeholder: 'AA' },
              securityCode: { id: 'securityCode', placeholder: 'CVV' },
              installments: { id: 'installments', placeholder: 'Parcelas' },
              identificationType: { id: 'identificationType', placeholder: 'Tipo' },
              identificationNumber: { id: 'identificationNumber', placeholder: 'CPF' },
            },
            callbacks: {
              onFormMounted: error => {
                // ...existing code...
                if (error) showMessage('Erro ao montar formulário Mercado Pago', 'error');
              },
              onSubmit: async event => {
                event.preventDefault();
                etapa2.classList.add('hidden');
                etapaFinal.classList.remove('hidden');
                spinner.classList.remove('hidden');
                finalSucesso.classList.add('hidden');
                try {
                  // ...existing code...
                  const formData = window.cardFormInstance.getCardFormData();
                  // ...existing code...
                  const { token, installments } = formData;
                  if (!token) {

                    showMessage('Token do cartão não gerado. Verifique os dados preenchidos.', 'error');
                    return;
                  }
                  const cliente = JSON.parse(localStorage.getItem('cliente') || '{}');
                  const valor = parseFloat(document.getElementById('carrinhoTotal').textContent.replace('R$ ', '').replace(',', '.'));
                  const descricao = 'Compra Moovy';
                  // ...existing code...
                  const result = await pagarCartao({ valor, descricao, dadosCliente: cliente, token, installments });
                  // ...existing code...
                  if (result && result.status === 'approved') {
                    await gerarPedidoFinal('cartao', valor, result.id);
                  } else if (result && (result.status === 'in_process' || result.status === 'pending')) {
                    showMessage('Pagamento em análise. Aguarde confirmação.', 'info');
                  } else {
                    showMessage('Pagamento recusado: ' + (result && result.status_detail ? result.status_detail : 'Verifique os dados.'), 'error');
                  }
                } catch (err) {

                  showMessage('Erro ao processar cartão: ' + (err && err.message ? err.message : JSON.stringify(err)), 'error');
                } finally {
                  spinner.classList.add('hidden');
                  finalSucesso.classList.remove('hidden');
                }
              },
              onFetching: resource => {},
            },
          });
          setTimeout(() => {
            if (!mpCardFormDiv || mpCardFormDiv.childElementCount === 0) {
              showMessage('Erro: O formulário do cartão não foi montado pelo Mercado Pago. Verifique as credenciais e o console.', 'error');

            } else {
              // ...existing code...
            }
          }, 2000);
        }
        mountCardForm();
      } else if (tipoPagamento === 'pix') {
      } else if (tipoPagamento === 'pix') {
        etapaPix.classList.remove('hidden');
      }
    });
  });
  if (voltar1) voltar1.onclick = () => { etapa2.classList.add('hidden'); etapa1.classList.remove('hidden'); };
  if (voltar1b) voltar1b.onclick = () => { etapaPix.classList.add('hidden'); etapa1.classList.remove('hidden'); };
  if (copiarPix) copiarPix.onclick = () => {
    const input = etapaPix.querySelector('input[type="text"]');
    input.select();
    document.execCommand('copy');
    copiarPix.textContent = 'Copiado!';
    setTimeout(() => { copiarPix.textContent = 'Copiar código'; }, 1200);
  };
  if (confirmarPix) confirmarPix.onclick = async () => {
    etapaPix.classList.add('hidden');
    etapaFinal.classList.remove('hidden');
    spinner.classList.remove('hidden');
    finalSucesso.classList.add('hidden');
    // Novo fluxo Mercado Pago Pix
    try {
      // Buscar public key do backend (opcional, só para garantir SDK carregado)
      let publicKey = '';
      try {
        const resp = await fetch('/api/mercadopago/public-key');
        const data = await resp.json();
        publicKey = data.publicKey || '';
      } catch {}
      if (publicKey) inicializarMercadoPago(publicKey);
      const cliente = JSON.parse(localStorage.getItem('cliente') || '{}');
      const valor = parseFloat(document.getElementById('carrinhoTotal').textContent.replace('R$ ', '').replace(',', '.'));
      const descricao = 'Compra Moovy';
      const result = await pagarPix({ valor, descricao, dadosCliente: cliente });
      if (result && result.status === 'approved') {
        // Pagamento aprovado, gerar pedido
        await gerarPedidoFinal('pix', valor, result.id);
      } else if (result && (result.status === 'in_process' || result.status === 'pending')) {
        showMessage('Pagamento Pix em análise. Aguarde confirmação.', 'info');
      } else {
        showMessage('Pagamento Pix não aprovado: ' + (result.status_detail || 'Verifique os dados.'), 'error');
      }
    } catch (err) {
      showMessage('Erro ao processar Pix: ' + (err.message || err), 'error');
    } finally {
      spinner.classList.add('hidden');
      finalSucesso.classList.remove('hidden');
    }
  };
  // O submit do cartão agora é controlado pelo SDK Mercado Pago (onSubmit do cardForm)
  // Função para gerar pedido após pagamento aprovado
  async function gerarPedidoFinal(tipo, valor, pagamentoId) {
    try {
      const cliente = JSON.parse(localStorage.getItem('cliente') || '{}');
      const carrinho = api.getCarrinho();
      // Buscar endereço de entrega selecionado
      let enderecoEntrega = null;
      const enderecoTemp = localStorage.getItem('endereco-entrega-temp');
      if (enderecoTemp) {
        enderecoEntrega = JSON.parse(enderecoTemp);
  // ...existing code...
      } else {
        enderecoEntrega = {
          rua: cliente.rua || '',
          numero: cliente.numero || '',
          complemento: cliente.complemento || '',
          bairro: cliente.bairro || '',
          cidade: cliente.cidade || '',
          uf: cliente.uf || cliente.estado || '',
          cep: cliente.cep || ''
        };
  // ...existing code...
      }
      // Log para depuração do envio do endereço de entrega
      const pedidoPayload = { cliente, carrinho, pagamento: { tipo, valor, pagamentoId }, endereco_entrega: enderecoEntrega };
  // ...existing code...
      // Enviar para backend para criar pedido e enviar e-mails
      const resp = await fetch('/api/pedidos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pedidoPayload)
      });
      const pedido = await resp.json();
      resumoPedido.innerHTML = `<div class='mb-2'>Nº do pedido: <b>${pedido.id}</b></div><div>Total: <b>${api.formatarMoeda(pedido.valor_total || valor)}</b></div>`;
      // Limpar carrinho e endereço temporário
      api.limparCarrinho();
      localStorage.removeItem('endereco-entrega-temp');
      showMessage('Transação com sucesso! Você será redirecionado.', 'success');
      setTimeout(() => { window.location.href = '/'; }, 3500);
      if (window.atualizarCarrinhoNavbar) window.atualizarCarrinhoNavbar();
    } catch (err) {
      showMessage('Erro ao gerar pedido: ' + (err.message || err), 'error');
  }
  // Função para exibir mensagens ao usuário
  function showMessage(msg, tipo = 'info') {
    let el = document.getElementById('msg-pagamento-status');
    if (!el) {
      el = document.createElement('div');
      el.id = 'msg-pagamento-status';
      el.className = 'fixed top-4 left-1/2 transform -translate-x-1/2 z-50 px-6 py-3 rounded-xl shadow-xl text-white text-center font-bold';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.style.background = tipo === 'success' ? '#22c55e' : tipo === 'error' ? '#ef4444' : '#f59e42';
    el.style.display = '';
    setTimeout(() => { el.style.display = 'none'; }, 4000);
  }
  if (fecharFinalSucesso) fecharFinalSucesso.onclick = () => {
    modalPagamento.classList.add('hidden');
    window.location.href = '/';
  };

  // Funções do modal de endereço
  function mostrarModalEndereco() {
  // ...existing code...
    const modalEndereco = document.getElementById('modal-endereco');
    const enderecoAtual = document.getElementById('endereco-atual');
    
    if (!modalEndereco) {

      return;
    }
    
  // ...existing code...
    
    // Carrega o endereço do cliente logado
    const cliente = JSON.parse(localStorage.getItem('cliente') || '{}');
    if (cliente && cliente.id) {
      const enderecoParts = [
        cliente.rua,
        cliente.numero,
        cliente.complemento,
        cliente.bairro,
        cliente.cidade,
        cliente.uf || cliente.estado,
        cliente.cep
      ].filter(part => part && part.toString().trim() !== '');
      
      enderecoAtual.textContent = enderecoParts.length > 0 ? enderecoParts.join(', ') : 'Endereço não cadastrado';
    }
    
    modalEndereco.classList.remove('hidden');
  // ...existing code...
  }

  // Event listeners do modal de endereço
  const modalEndereco = document.getElementById('modal-endereco');
  const fecharModalEndereco = document.getElementById('fechar-modal-endereco');
  const cancelarEndereco = document.getElementById('cancelar-endereco');
  const confirmarEndereco = document.getElementById('confirmar-endereco');
  const opcaoEnderecoRadios = document.querySelectorAll('input[name="opcao-endereco"]');
  const novoEnderecoDiv = document.getElementById('novo-endereco');

  // Mostrar/ocultar campos de novo endereço
  opcaoEnderecoRadios.forEach(radio => {
    radio.addEventListener('change', () => {
      if (radio.value === 'outro') {
        novoEnderecoDiv.classList.remove('hidden');
      } else {
        novoEnderecoDiv.classList.add('hidden');
      }
    });
  });

  // Fechar modal de endereço
  if (fecharModalEndereco) {
    fecharModalEndereco.addEventListener('click', () => {
      modalEndereco.classList.add('hidden');
    });
  }

  if (cancelarEndereco) {
    cancelarEndereco.addEventListener('click', () => {
      modalEndereco.classList.add('hidden');
    });
  }

  // Confirmar endereço e ir para pagamento
  if (confirmarEndereco) {
    confirmarEndereco.addEventListener('click', () => {
      const opcaoSelecionada = document.querySelector('input[name="opcao-endereco"]:checked').value;
      if (opcaoSelecionada === 'outro') {
        // Validar se todos os campos obrigatórios do novo endereço estão preenchidos
        const novaRua = document.getElementById('nova-rua').value.trim();
        const novoNumero = document.getElementById('novo-numero').value.trim();
        const novoBairro = document.getElementById('novo-bairro').value.trim();
        const novaCidade = document.getElementById('nova-cidade').value.trim();
        const novaUf = document.getElementById('nova-uf').value.trim();
        const novoCep = document.getElementById('novo-cep').value.trim();
        if (!novaRua || !novoNumero || !novoBairro || !novaCidade || !novoUf || !novoCep) {
          return;
        }
        // Salvar o novo endereço temporariamente
        const novoEndereco = {
          rua: novaRua,
          numero: novoNumero,
          complemento: document.getElementById('novo-complemento').value.trim(),
          bairro: novoBairro,
          cidade: novaCidade,
          uf: novaUf,
          cep: novoCep
        };
        localStorage.setItem('endereco-entrega-temp', JSON.stringify(novoEndereco));
  // ...existing code...
      } else {
        // Remove endereço temporário se usar o cadastrado
        localStorage.removeItem('endereco-entrega-temp');
  // ...existing code...
      }
      // Fecha modal de endereço e abre o de pagamento
      modalEndereco.classList.add('hidden');
      // Adiciona um pequeno delay para garantir que o endereço foi salvo antes de abrir o pagamento
      setTimeout(() => {
        modalPagamento.classList.remove('hidden');
      }, 200);
    });
  }

  // Formatação automática do CPF
  const cpfInput = document.querySelector('input[name="cpf"]');
  if (cpfInput) {
    cpfInput.addEventListener('input', function(e) {
      let value = e.target.value.replace(/\D/g, ''); // Remove tudo que não é dígito
      
      // Aplica a máscara XXX.XXX.XXX-XX
      if (value.length <= 11) {
        value = value.replace(/(\d{3})(\d)/, '$1.$2');
        value = value.replace(/(\d{3})(\d)/, '$1.$2');
        value = value.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
      }
      
      e.target.value = value;
    });

    // Validação básica do CPF
    cpfInput.addEventListener('blur', function(e) {
      const cpf = e.target.value.replace(/\D/g, '');
      if (cpf.length === 11) {
        // Validação simples - verifica se não são todos os dígitos iguais
        if (cpf === '00000000000' || cpf === '11111111111' || cpf === '22222222222' || 
            cpf === '33333333333' || cpf === '44444444444' || cpf === '55555555555' || 
            cpf === '66666666666' || cpf === '77777777777' || cpf === '88888888888' || 
            cpf === '99999999999') {
          e.target.setCustomValidity('CPF inválido');
        } else {
          e.target.setCustomValidity('');
        }
      } else if (cpf.length > 0) {
        e.target.setCustomValidity('CPF deve ter 11 dígitos');
      }
    });

    }
  }
