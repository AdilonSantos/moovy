// Adiciona event listener para o botão Gerar PIX
document.addEventListener('DOMContentLoaded', function() {
	// Máscara CPF PIX
	function maskCPF(value) {
		return value.replace(/\D/g, '')
			.replace(/(\d{3})(\d)/, '$1.$2')
			.replace(/(\d{3})(\d)/, '$1.$2')
			.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
	}
	// Máscara e campo telefone removidos do Pix
	const cpfPixInput = document.getElementById('pix-cpf');
	if (cpfPixInput) {
		cpfPixInput.addEventListener('input', function(e) {
			const cursor = cpfPixInput.selectionStart;
			const oldValue = cpfPixInput.value;
			cpfPixInput.value = maskCPF(cpfPixInput.value);
			if (document.activeElement === cpfPixInput && cursor !== null) {
				let diff = cpfPixInput.value.length - oldValue.length;
				cpfPixInput.setSelectionRange(cursor + diff, cursor + diff);
			}
		});
	}
	// Confirmação de pagamento Pix
	const confirmarPixBtn = document.getElementById('confirmar-pix');
	const gerarPixBtn = document.getElementById('gerar-pix');
	let lastPixPaymentId = localStorage.getItem('lastPixPaymentId') || null;

	// Salva o ID do pagamento Pix ao gerar o QR Code
	if (gerarPixBtn) {
		gerarPixBtn.addEventListener('click', async function() {
			// Coleta dados do formulário Pix
			const nome = document.getElementById('pix-name')?.value;
			const emailInput = document.getElementById('pix-email');
			const email = emailInput ? emailInput.value.trim() : '';
			const cpf = document.getElementById('pix-cpf')?.value.replace(/\D/g, '');
			if (!nome || !cpf || !email) {
				mostrarErroPix('Preencha nome, CPF e e-mail para gerar o Pix.');
				return;
			}
			const dadosCliente = { nome, cpf, email };
			const valor = parseFloat(document.getElementById('carrinhoTotal').textContent.replace('R$ ', '').replace(',', '.'));
			const descricao = 'Compra Moovy';
			try {
				const result = await pagarPix({ valor, descricao, dadosCliente });
				if (result.id) {
					lastPixPaymentId = result.id;
					localStorage.setItem('lastPixPaymentId', lastPixPaymentId);
				}
				// Substituir bloco antigo por verificação direta do campo qr_code_base64
if (result.qr_code_base64) {
  document.getElementById('pix-qr-code').src = 'data:image/png;base64,' + result.qr_code_base64;
  // Esconde apenas o formulário de cliente Pix
  const pixForm = document.getElementById('pix-customer-form');
  if (pixForm) pixForm.classList.add('hidden');
  // Mostra o QR Code
  const qrSection = document.getElementById('pix-qr-section');
  if (qrSection) qrSection.classList.remove('hidden');
  // Garante que o container Pix está visível
  const etapaPix = document.getElementById('etapa-pagamento-pix');
  if (etapaPix) etapaPix.classList.remove('hidden');
  // Garante que o modal principal está aberto
  const modalPagamento = document.getElementById('modal-pagamento');
  if (modalPagamento) modalPagamento.classList.remove('hidden');
  // Scroll até o QR Code
  setTimeout(() => {
    document.getElementById('pix-qr-section').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, 100);
} else {
  mostrarErroPix('Erro ao gerar o QR Code Pix. Tente novamente.');
}
			} catch (err) {
				// erro ao processar Pix
			}
		});
	}

	// Ao clicar em Confirmar Pagamento, consulta status do Pix e cria pedido se aprovado
	if (confirmarPixBtn) {
		confirmarPixBtn.addEventListener('click', async function() {
			if (!lastPixPaymentId) {
				// alert removido para produção
				return;
			}
			try {
				const resp = await fetch(`/api/mercadopago/payment-status/${lastPixPaymentId}`);
				const statusData = await resp.json();
				if (statusData.status === 'approved') {
										const cliente = JSON.parse(localStorage.getItem('cliente') || '{}');
										const carrinho = JSON.parse(localStorage.getItem('carrinho') || '[]');
										const pagamento = { tipo: 'pix', pagamentoId: lastPixPaymentId };
										// Buscar endereço de entrega selecionado
										let enderecoEntrega = null;
										const enderecoTemp = localStorage.getItem('endereco-entrega-temp');
										if (enderecoTemp) {
											enderecoEntrega = JSON.parse(enderecoTemp);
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
										}
										const pedidoResp = await fetch('/api/pedidos', {
												method: 'POST',
												headers: { 'Content-Type': 'application/json' },
												body: JSON.stringify({ cliente, carrinho, pagamento, status: 'aprovado', endereco_entrega: enderecoEntrega })
										});
					const pedidoData = await pedidoResp.json();
					if (pedidoData.success) {
						localStorage.removeItem('carrinho');
						localStorage.removeItem('lastPixPaymentId');
						localStorage.removeItem('endereco-entrega-temp');
						window.location.href = '/pedido-confirmado.html';
					} else {
						// alert removido para produção
					}
				} else {
					// Adiciona função utilitária para mostrar mensagem Pix
function mostrarMensagemPix(msg) {
	let msgDiv = document.getElementById('pix-status-msg');
	if (!msgDiv) {
		msgDiv = document.createElement('div');
		msgDiv.id = 'pix-status-msg';
		msgDiv.style.background = '#fffbe6';
		msgDiv.style.border = '1px solid #ffe58f';
		msgDiv.style.color = '#ad8b00';
		msgDiv.style.padding = '12px 16px';
		msgDiv.style.margin = '16px 0 0 0';
		msgDiv.style.borderRadius = '8px';
		msgDiv.style.display = 'flex';
		msgDiv.style.alignItems = 'center';
		msgDiv.style.gap = '10px';
		msgDiv.innerHTML = '';
		const qrSection = document.getElementById('pix-qr-section');
		if (qrSection) qrSection.parentNode.insertBefore(msgDiv, qrSection.nextSibling);
	}
	msgDiv.innerHTML = '<span style="font-size:1.5em;">⏳</span> <span style="font-size:0.95em;">' + msg + '</span>';
	msgDiv.style.display = 'flex';
}
function esconderMensagemPix() {
	const msgDiv = document.getElementById('pix-status-msg');
	if (msgDiv) msgDiv.style.display = 'none';
}
					mostrarMensagemPix('Pagamento ainda não aprovado. Aguarde alguns instantes e clique novamente em <b>Confirmar Pagamento</b>.');
					setTimeout(esconderMensagemPix, 3000);
				}
			} catch (err) {
				// alert removido para produção
			}
		});
	}
	// PIX: Alternar entre QR Code e Código PIX
	const showQrBtn = document.getElementById('show-qr-btn');
	const showCodeBtn = document.getElementById('show-code-btn');
	const qrView = document.getElementById('qr-view');
	const codeView = document.getElementById('code-view');
	const pixCodeInput = document.getElementById('pix-code');
	let pixCode = '';

	// Salvar o código PIX ao gerar o QR Code
	if (gerarPixBtn) {
		gerarPixBtn.addEventListener('click', async function() {
			// Coleta dados do formulário Pix
			const nome = document.getElementById('pix-name')?.value;
			// const email = document.getElementById('pix-email')?.value;
			// Enviar CPF apenas com números
			const cpf = document.getElementById('pix-cpf')?.value.replace(/\D/g, '');
			if (!nome || !cpf) {
				return;
			}
			const emailInput = document.getElementById('pix-email');
			const email = emailInput ? emailInput.value.trim() : '';
			const dadosCliente = { nome, cpf, email };
			const valor = parseFloat(document.getElementById('carrinhoTotal').textContent.replace('R$ ', '').replace(',', '.'));
			const descricao = 'Compra Moovy';
			try {
				const result = await pagarPix({ valor, descricao, dadosCliente });
				if (result.id) {
					lastPixPaymentId = result.id;
					localStorage.setItem('lastPixPaymentId', lastPixPaymentId);
				}
				if (result.point_of_interaction && result.point_of_interaction.transaction_data) {
					// ...existing code...
					pixCode = result.point_of_interaction.transaction_data.qr_code;
					if (pixCodeInput) pixCodeInput.value = pixCode;
				}
			} catch (err) {
				// ...existing code...
			}
		});
	}

	if (showQrBtn && showCodeBtn && qrView && codeView) {
		showQrBtn.addEventListener('click', function() {
			qrView.classList.remove('hidden');
			codeView.classList.add('hidden');
		});
		showCodeBtn.addEventListener('click', function() {
			qrView.classList.add('hidden');
			codeView.classList.remove('hidden');
			// Sempre atualizar o campo com o código Pix salvo
			if (pixCodeInput) pixCodeInput.value = pixCode;
		});
	}
	if (gerarPixBtn) {
		gerarPixBtn.addEventListener('click', async function() {
			// Coleta dados do formulário Pix
			const nome = document.getElementById('pix-name')?.value;
			// const email = document.getElementById('pix-email')?.value;
			// Enviar CPF apenas com números
			const cpf = document.getElementById('pix-cpf')?.value.replace(/\D/g, '');
			if (!nome || !cpf) {
				return;
			}
			const emailInput = document.getElementById('pix-email');
			const email = emailInput ? emailInput.value.trim() : '';
			const dadosCliente = { nome, cpf, email };
			const valor = parseFloat(document.getElementById('carrinhoTotal').textContent.replace('R$ ', '').replace(',', '.'));
			const descricao = 'Compra Moovy';
			try {
				const result = await pagarPix({ valor, descricao, dadosCliente });
				if (result.id) {
					lastPixPaymentId = result.id;
					localStorage.setItem('lastPixPaymentId', lastPixPaymentId);
				}
				if (result.point_of_interaction && result.point_of_interaction.transaction_data) {
					const qr = result.point_of_interaction.transaction_data.qr_code_base64;
					document.getElementById('pix-qr-code').src = 'data:image/png;base64,' + qr;
					// Esconde apenas o formulário de cliente Pix
					const pixForm = document.getElementById('pix-customer-form');
					if (pixForm) pixForm.classList.add('hidden');
					// Mostra o QR Code
					const qrSection = document.getElementById('pix-qr-section');
					if (qrSection) qrSection.classList.remove('hidden');
					// Garante que o container Pix está visível
					const etapaPix = document.getElementById('etapa-pagamento-pix');
					if (etapaPix) etapaPix.classList.remove('hidden');
					// Garante que o modal principal está aberto
					const modalPagamento = document.getElementById('modal-pagamento');
					if (modalPagamento) modalPagamento.classList.remove('hidden');
					// Scroll até o QR Code
					setTimeout(() => {
						document.getElementById('pix-qr-section').scrollIntoView({ behavior: 'smooth', block: 'center' });
					}, 100);
				} else {
					// erro ao gerar Pix
				}
			} catch (err) {
				// erro ao processar Pix
			}
		});
	}
	// Preencher automaticamente o campo de e-mail Pix, se existir
	const emailInput = document.getElementById('pix-email');
	if (emailInput) {
	  let email = '';
	  const clienteStorage = localStorage.getItem('cliente');
	  if (clienteStorage) {
	    try {
	      const clienteObj = JSON.parse(clienteStorage);
	      if (clienteObj.email) email = clienteObj.email;
	    } catch {}
	  }
	  if (email && !emailInput.value) emailInput.value = email;
	}
});
// Lógica do botão voltar na etapa do cartão (corrigido para o id correto)
document.addEventListener('DOMContentLoaded', function() {
	const btnVoltarPagamento1 = document.getElementById('voltar-pagamento-1');
	if (btnVoltarPagamento1) {
		btnVoltarPagamento1.addEventListener('click', () => {
			document.getElementById('etapa-pagamento-2').classList.add('hidden');
			document.getElementById('etapa-pagamento-1').classList.remove('hidden');
		});
	}
});
// --- Modal de Pagamento ---
function initializePaymentModal() {
	// Fechar modal PIX ao clicar no X
	document.addEventListener('click', function(e) {
		const xPixBtn = document.getElementById('fechar-modal-pix');
		if (xPixBtn && (e.target === xPixBtn || (e.target.closest && e.target.closest('#fechar-modal-pix')))) {
			document.getElementById('etapa-pagamento-pix')?.classList.add('hidden');
			document.getElementById('etapa-pagamento-1')?.classList.remove('hidden');
			document.getElementById('modal-pagamento')?.classList.add('hidden');
			window.location.href = '/';
		}
	});
	// Ícone X fecha modal e volta para etapa 1
	document.addEventListener('click', function(e) {
		const xBtn = document.getElementById('fechar-modal-cartao');
		if (xBtn && e.target === xBtn || (e.target.closest && e.target.closest('#fechar-modal-cartao'))) {
			// Volta para etapa 1 e fecha modal
			document.getElementById('etapa-pagamento-2')?.classList.add('hidden');
			document.getElementById('etapa-pagamento-1')?.classList.remove('hidden');
			document.getElementById('modal-pagamento')?.classList.add('hidden');
		}
	});
	// Função de máscara para cartão (formato 0000 0000 0000 0000)
	function maskCardNumber(value) {
		return value.replace(/\D/g, '').replace(/(\d{4})(?=\d)/g, '$1 ').trim();
	}
	// Função de máscara para CPF (formato 000.000.000-00)
	function maskCPF(value) {
		return value.replace(/\D/g, '')
			.replace(/(\d{3})(\d)/, '$1.$2')
			.replace(/(\d{3})(\d)/, '$1.$2')
			.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
	}
	// [DEBUG] initializePaymentModal chamada
	const modalPagamento = document.getElementById('modal-pagamento');
	const fecharModal = document.getElementById('fechar-modal-pagamento');
	const opcoesPagamento = document.querySelectorAll('.pagamento-opcao');

	if (fecharModal) {
		fecharModal.addEventListener('click', () => {
			modalPagamento.classList.add('hidden');
		});
	}

	opcoesPagamento.forEach(btn => {
		btn.addEventListener('click', async () => {
			const tipoPagamento = btn.getAttribute('data-pagamento');
			const cliente = JSON.parse(localStorage.getItem('cliente') || '{}');
			if (tipoPagamento === 'cartao') {
				let publicKey = '';
				try {
					const resp = await fetch('/api/mercadopago/public-key');
					const data = await resp.json();
					publicKey = data.publicKey || '';
				} catch {}
				if (!publicKey) {
					return;
				}
				// Aguarda SDK Mercado Pago
				await new Promise(resolve => {
					let tentativas = 0;
					function checkMP() {
						if (window.MercadoPago) {
							resolve();
						} else if (tentativas < 20) {
							tentativas++;
							setTimeout(checkMP, 100);
						} else {
							// erro ao carregar SDK Mercado Pago
						}
					}
					checkMP();
				});
				// Cria instância
				const mp = new window.MercadoPago(publicKey, { locale: 'pt-BR' });
				document.getElementById('etapa-pagamento-1').classList.add('hidden');
				document.getElementById('etapa-pagamento-2').classList.remove('hidden');
				const mpFormDiv = document.getElementById('mp-card-form');
				if (mpFormDiv) {
						mpFormDiv.innerHTML = '';
						// Monta formulário dinâmico para o CardForm SDK
						const form = document.createElement('form');
						form.id = 'form-checkout';
						form.innerHTML = `
								<div class="mb-2"><input id="form-checkout__cardholderName" name="cardholderName" type="text" placeholder="Nome impresso no cartão" class="w-full border rounded-lg px-3 py-2 text-sm mb-2" required></div>
								<div class="mb-2"><input id="form-checkout__cardholderEmail" name="cardholderEmail" type="email" placeholder="E-mail" class="w-full border rounded-lg px-3 py-2 text-sm mb-2" required></div>
								<div class="mb-2"><input id="form-checkout__cardNumber" name="cardNumber" type="text" inputmode="numeric" maxlength="19" placeholder="Número do cartão" class="w-full border rounded-lg px-3 py-2 text-sm mb-2" required autocomplete="cc-number"></div>
								<div class="flex gap-2 mb-2">
										<input id="form-checkout__cardExpirationMonth" name="cardExpirationMonth" type="text" placeholder="MM" maxlength="2" class="w-16 border rounded-lg px-3 py-2 text-sm" required>
										<input id="form-checkout__cardExpirationYear" name="cardExpirationYear" type="text" placeholder="AA" maxlength="2" class="w-16 border rounded-lg px-3 py-2 text-sm" required>
										<input id="form-checkout__securityCode" name="securityCode" type="text" placeholder="CVV" maxlength="4" class="w-20 border rounded-lg px-3 py-2 text-sm" required>
								</div>
								<div class="mb-2"><input id="form-checkout__identificationNumber" name="identificationNumber" type="text" placeholder="CPF" class="w-full border rounded-lg px-3 py-2 text-sm mb-2" required autocomplete="off"></div>
								<div class="mb-2"><select id="form-checkout__issuer" name="issuer" class="w-full border rounded-lg px-3 py-2 text-sm mb-2"></select></div>
								<div class="mb-2"><select id="form-checkout__installments" name="installments" class="w-full border rounded-lg px-3 py-2 text-sm mb-2"></select></div>
								<div class="mb-2"><button type="submit" id="btn-pagar" class="w-full bg-secondary text-white font-bold rounded-lg px-4 py-2 mt-2" disabled>Pagar</button></div>
						`;
						mpFormDiv.appendChild(form);
						// Não aplicar máscaras nos campos do CardForm Mercado Pago
					// CardForm SDK
					// Sempre destrua instância anterior do CardForm
					if (window._mpCardFormInstance && typeof window._mpCardFormInstance.unmount === 'function') {
						try { window._mpCardFormInstance.unmount(); } catch(e) {}
					}
					setTimeout(() => {
						if (window._mpCardFormInstance && typeof window._mpCardFormInstance.unmount === 'function') {
							try { window._mpCardFormInstance.unmount(); } catch(e) {}
						}
						// ...existing code...
						window._mpCardFormInstance = mp.cardForm({
							amount: document.getElementById('carrinhoTotal').textContent.replace('R$ ', '').replace(',', '.'),
							autoMount: true,
							form: {
								id: 'form-checkout',
								cardholderName: { id: 'form-checkout__cardholderName', placeholder: 'Nome impresso no cartão' },
								cardholderEmail: { id: 'form-checkout__cardholderEmail', placeholder: 'E-mail' },
								cardNumber: { id: 'form-checkout__cardNumber', placeholder: 'Número do cartão' },
								cardExpirationMonth: { id: 'form-checkout__cardExpirationMonth', placeholder: 'MM' },
								cardExpirationYear: { id: 'form-checkout__cardExpirationYear', placeholder: 'AA' },
								securityCode: { id: 'form-checkout__securityCode', placeholder: 'CVV' },
								installments: { id: 'form-checkout__installments', placeholder: 'Parcelas' },
								identificationNumber: { id: 'form-checkout__identificationNumber', placeholder: 'CPF' },
								issuer: { id: 'form-checkout__issuer', placeholder: 'Banco emissor' },
							},
							callbacks: {
								onFormMounted: error => {
									if (error) {
										// alert removido para produção
									}
								},
								onSubmit: async event => {
									event.preventDefault();
									const btnPagar = document.getElementById('btn-pagar');
									if (btnPagar) btnPagar.disabled = true;
									const formData = window._mpCardFormInstance.getCardFormData();
									// ...existing code...
									if (!formData.token) {
										// alert removido para produção
										if (btnPagar) btnPagar.disabled = false;
										return;
									}
									try {
										const valor = parseFloat(document.getElementById('carrinhoTotal').textContent.replace('R$ ', '').replace(',', '.'));
										const descricao = 'Compra Moovy';
										const cliente = JSON.parse(localStorage.getItem('cliente') || '{}');
										const issuer_id = Number(formData.issuer && formData.issuer.id ? formData.issuer.id : formData.issuer || '1');
										const installments = Number(formData.installments || 1);
										const paymentMethodId = formData.paymentMethodId || '';
										// ...existing code...
										const result = await pagarCartao({ valor, descricao, dadosCliente: cliente, token: formData.token, installments, issuer_id, paymentMethodId });
										// ...existing code...
										if (result && result.error) {
											try {
												// ...existing code...
											} catch(e) {
												// ...existing code...
											}
										}
										if (result.status === 'approved') {
											// Cria pedido aprovado
																						const carrinho = JSON.parse(localStorage.getItem('carrinho') || '[]');
																						const pagamento = { tipo: 'cartao', pagamentoId: result.id };
																						// Buscar endereço de entrega selecionado
																						let enderecoEntrega = null;
																						const enderecoTemp = localStorage.getItem('endereco-entrega-temp');
																						if (enderecoTemp) {
																							enderecoEntrega = JSON.parse(enderecoTemp);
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
																						}
																						const pedidoResp = await fetch('/api/pedidos', {
																								method: 'POST',
																								headers: { 'Content-Type': 'application/json' },
																								body: JSON.stringify({ cliente, carrinho, pagamento, endereco_entrega: enderecoEntrega })
																						});
											const pedidoData = await pedidoResp.json();
											// ...existing code...
																						if (pedidoData.success) {
																								// Exibe mensagem de parabéns antes de recarregar
																								const msgDiv = document.createElement('div');
																								msgDiv.style.position = 'fixed';
																								msgDiv.style.top = '0';
																								msgDiv.style.left = '0';
																								msgDiv.style.width = '100vw';
																								msgDiv.style.height = '100vh';
																																				msgDiv.style.background = 'rgba(0,0,0,0.45)';
																																				msgDiv.style.display = 'flex';
																																				msgDiv.style.alignItems = 'center';
																																				msgDiv.style.justifyContent = 'center';
																																				msgDiv.style.zIndex = '9999';
																																				msgDiv.innerHTML = `
																																					  <div style="background: #fff; border-radius: 1.2rem; padding: 1.5rem 1.2rem; box-shadow: 0 4px 24px rgba(0,0,0,0.13); text-align: center; min-width: 220px; max-width: 340px; width: 90vw;">
																																						<div style="font-size: 2rem; margin-bottom: 0.5rem;">🎉</div>
																																						<h2 style="font-size: 1.25rem; color: #16a34a; margin: 0 0 0.5rem 0; font-weight: 700;">Parabéns pela sua compra!</h2>
																																						<p style="font-size: 1rem; color: #333; margin-bottom: 0.5rem;">Seu pedido foi realizado com sucesso.</p>
																																						<p style="font-size: 0.97rem; color: #666;">Você receberá atualizações por e-mail.</p>
																																					</div>
																																				`;
																								document.body.appendChild(msgDiv);
																								setTimeout(() => {
																										localStorage.removeItem('carrinho');
																										localStorage.removeItem('endereco-entrega-temp');
																										window.location.reload();
																								}, 3500);
																						} else {
																								// alert removido para produção
																						}
										} else if (result.status === 'in_process' || result.status === 'pending') {
											// alert removido para produção
										} else {
											// alert removido para produção
										}
									} catch (err) {
										// alert removido para produção
										if (btnPagar) btnPagar.disabled = false;
									}
								},
								onFetching: resource => {},
								onValidityChange: (error, field) => {
									// Habilita botão pagar só se todos campos válidos e parcelas carregadas
									const btnPagar = document.getElementById('btn-pagar');
									if (btnPagar) {
										const allValid = !error && document.getElementById('form-checkout__installments').options.length > 0;
										btnPagar.disabled = !allValid;
									}
								},
								onInstallmentsReady: installments => {
									// Habilita botão pagar quando parcelas carregadas
									const btnPagar = document.getElementById('btn-pagar');
									if (btnPagar) btnPagar.disabled = false;
								}
							}
						});
					}, 0);
				}
			} else if (tipoPagamento === 'pix') {
				// Exibe o formulário do cliente pagador Pix
				document.getElementById('etapa-pagamento-1').classList.add('hidden');
				document.getElementById('etapa-pagamento-2').classList.add('hidden');
				document.getElementById('etapa-pagamento-pix').classList.remove('hidden');
				// Limpa QR Code anterior
				const qrImg = document.getElementById('pix-qr-code');
				if (qrImg) qrImg.src = '';
				document.getElementById('pix-qr-section').classList.add('hidden');
				// O envio do Pix só ocorre ao clicar no botão "Gerar PIX" do formulário
			}
		});
	});
}
// --- Helpers e imports ---
import * as api from './api.js';
import { inicializarMercadoPago, pagarPix, pagarCartao, criarTokenCartao } from './mercadopago-checkout.js';

// --- Modal de Endereço ---
function initializeAddressModal() {
	const modalEndereco = document.getElementById('modal-endereco');
	const fecharModalEndereco = document.getElementById('fechar-modal-endereco');
	const confirmarEndereco = document.getElementById('confirmar-endereco');
	const cancelarEndereco = document.getElementById('cancelar-endereco');

	if (fecharModalEndereco) {
		fecharModalEndereco.addEventListener('click', () => {
			modalEndereco.classList.add('hidden');
		});
	}

	if (confirmarEndereco) {
		confirmarEndereco.addEventListener('click', (e) => {
			const radioOutro = document.querySelector('input[name="opcao-endereco"][value="outro"]');
			const novoEndereco = document.getElementById('novo-endereco');
			if (radioOutro && radioOutro.checked && novoEndereco) {
				const campos = novoEndereco.querySelectorAll('input, select, textarea');
				let valido = true;
				campos.forEach(campo => {
					if (campo.name !== 'complemento' && campo.required && campo.offsetParent !== null) {
						if (!campo.value || campo.value.trim() === '') {
							valido = false;
							campo.classList.add('border-red-500', 'bg-red-50');
						} else {
							campo.classList.remove('border-red-500', 'bg-red-50');
						}
					}
				});
				if (!valido) {
					e.preventDefault();
					// alert removido para produção
					return;
				}
				// Salvar novo endereço alternativo no localStorage
				const novaRua = document.getElementById('nova-rua').value.trim();
				const novoNumero = document.getElementById('novo-numero').value.trim();
				const novoBairro = document.getElementById('novo-bairro').value.trim();
				const novaCidade = document.getElementById('nova-cidade').value.trim();
				const novaUf = document.getElementById('nova-uf').value.trim();
				const novoCep = document.getElementById('novo-cep').value.trim();
				const novoComplemento = document.getElementById('novo-complemento').value.trim();
				const novoEnderecoObj = {
					rua: novaRua,
					numero: novoNumero,
					complemento: novoComplemento,
					bairro: novoBairro,
					cidade: novaCidade,
					uf: novaUf,
					cep: novoCep
				};
				localStorage.setItem('endereco-entrega-temp', JSON.stringify(novoEnderecoObj));
			} else {
				// Remove endereço temporário se usar o cadastrado
				localStorage.removeItem('endereco-entrega-temp');
			}
			modalEndereco.classList.add('hidden');
			mostrarModalPagamento();
			initializePaymentModal();
		});
	}

	if (cancelarEndereco) {
		cancelarEndereco.addEventListener('click', (e) => {
			e.preventDefault();
			modalEndereco.classList.add('hidden');
		});
	}
}

function mostrarModalEndereco() {
	const modalEndereco = document.getElementById('modal-endereco');
	const enderecoAtual = document.getElementById('endereco-atual');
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
		if (enderecoAtual) {
			enderecoAtual.textContent = enderecoParts.length > 0 ? enderecoParts.join(', ') : 'Endereço não cadastrado';
		}
	} else if (enderecoAtual) {
		enderecoAtual.textContent = 'Cliente não encontrado';
	}
	if (modalEndereco) modalEndereco.classList.remove('hidden');
}

function mostrarModalPagamento() {
	const modalPagamento = document.getElementById('modal-pagamento');
	if (modalPagamento) modalPagamento.classList.remove('hidden');
}

function setupEnderecoRadio() {
	const radioCadastrado = document.querySelector('input[name="opcao-endereco"][value="cadastrado"]');
	const radioOutro = document.querySelector('input[name="opcao-endereco"][value="outro"]');
	const novoEndereco = document.getElementById('novo-endereco');
	if (radioCadastrado && radioOutro && novoEndereco) {
		function atualizarObrigatoriedadeEndereco() {
			const camposObrigatorios = novoEndereco.querySelectorAll('input, select, textarea');
			camposObrigatorios.forEach(campo => {
				if (campo.name === 'complemento') {
					campo.required = false;
				} else {
					campo.required = radioOutro.checked;
				}
			});
		}
		radioCadastrado.addEventListener('change', () => {
			if (radioCadastrado.checked) {
				novoEndereco.classList.add('hidden');
				atualizarObrigatoriedadeEndereco();
			}
		});
		radioOutro.addEventListener('change', () => {
			if (radioOutro.checked) {
				novoEndereco.classList.remove('hidden');
				atualizarObrigatoriedadeEndereco();
			}
		});
		atualizarObrigatoriedadeEndereco();
	}
}
// Carrinho Unificado Moovy: PagBank + Mercado Pago

// Função global para renderizar o carrinho
window.renderCarrinho = async function renderCarrinho() {
	const container = document.getElementById('carrinhoItens');
	const carrinho = await api.getCarrinhoEnriquecido();
	if (!container) return;

	// Botão 'Continuar Comprando' sempre visível abaixo dos itens do carrinho
	let continuarComprandoBtn =
				  '<div id="continuar-comprando-wrapper" class="w-full flex justify-center mt-8">' +
					  '<a href="/" class="inline-flex items-center gap-2 bg-gradient-to-r from-secondary to-accent text-white font-bold rounded-lg px-6 py-0.5 hover:shadow-lg hover:scale-105 transition-all duration-300">' +
						'<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">' +
							'<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16l-4-4m0 0l4-4m-4 4h18" />' +
						'</svg>' +
						'Continuar Comprando' +
					'</a>' +
			  '</div>';

	if (carrinho.length === 0) {
		container.innerHTML =
			'<div class="text-center py-12">' +
				'<svg xmlns="http://www.w3.org/2000/svg" class="h-16 w-16 text-gray-400 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">' +
					'<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5M7 13h.01M19 13h.01M7 21a2 2 0 100-4 2 2 0 000 4zM19 21a2 2 0 100-4 2 2 0 000 4z" />' +
				'</svg>' +
				'<h3 class="text-xl font-bold text-gray-600 mb-2">Carrinho vazio</h3>' +
				'<p class="text-gray-500 mb-6">Adicione produtos para continuar</p>' +
			'</div>' +
			continuarComprandoBtn;
		return;
	}

	container.innerHTML =
		carrinho.map(item =>
			'<div class="glass rounded-2xl p-6 hover-lift animate-fade-in">' +
				'<div class="flex gap-4">' +
					'<div class="w-24 h-24 flex-shrink-0 overflow-hidden rounded-xl">' +
						'<img src="/imagem/' + (item.imagem || 'Logomarca.jpeg') + '" alt="' + item.nome + '" class="w-full h-full object-cover">' +
					'</div>' +
					'<div class="flex-1 min-w-0">' +
						'<h3 class="font-bold text-primary text-lg leading-tight mb-2">' + item.nome + '</h3>' +
						'<div class="space-y-1 text-sm text-gray-600 mb-3">' +
							'<div>Cor: <span class="font-medium">' + item.corSelecionada + '</span> • Tamanho: <span class="font-medium">' + item.tamanhoSelecionado + '</span></div>' +
							'<div>Quantidade: <span class="font-medium">' + item.qtd + '</span></div>' +
							'<div class="flex flex-col">' +
								'<div class="text-lg font-bold text-secondary">' + api.formatarMoeda(item.valor * item.qtd) + '</div>' +
								   '' +
							'</div>' +
						'</div>' +
						'<div class="flex items-center justify-end">' +
							'<button class="text-red-500 hover:text-red-700 font-medium text-sm flex items-center gap-1 btn-remover-carrinho" ' +
								'data-id="' + item.id + '" ' +
								'data-cor="' + encodeURIComponent(item.corSelecionada) + '" ' +
								'data-tamanho="' + encodeURIComponent(item.tamanhoSelecionado) + '">' +
								'<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">' +
									'<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />' +
								'</svg>' +
								'Remover' +
							   '</button>' +
						   '</div>' +
					   '</div>' +
				   '</div>' +
			   '</div>'
		   ).join('') +
		continuarComprandoBtn;

	const btnFinalizar = document.getElementById('btn-finalizar-compra');
	if (btnFinalizar) {
		btnFinalizar.disabled = carrinho.length === 0;
	}

	// Adiciona event listener para todos os botões Remover
	document.querySelectorAll('.btn-remover-carrinho').forEach(btn => {
		btn.addEventListener('click', function() {
			const id = this.getAttribute('data-id');
			const cor = decodeURIComponent(this.getAttribute('data-cor'));
			const tamanho = decodeURIComponent(this.getAttribute('data-tamanho'));
			window.removerItem(id, cor, tamanho);
		});
	});
}
// Atualiza o valor total do carrinho exibido
function atualizarTotal() {
	api.getCarrinhoEnriquecido().then(carrinho => {
		   const total = carrinho.reduce((soma, item) => soma + (item.valor * item.qtd), 0);
		   const totalEl = document.getElementById('carrinhoTotal');
		   if (totalEl) totalEl.textContent = api.formatarMoeda(total);
		   // Parcelas (exemplo: até 6x sem juros)
		// Parcelas reais Mercado Pago
		const parcelasEl = document.getElementById('carrinhoParcelas');
		if (parcelasEl) {
			 if (carrinho.length === 0) {
					 parcelasEl.textContent = '';
					 parcelasEl.style.display = 'none';
					 return;
			 }
			// Buscar opções reais de parcelamento do Mercado Pago
			const valorTotal = total;
			const atualizarParcelasComBin = (bin) => {
				if (!bin || bin.length !== 6) {
					parcelasEl.textContent = '';
					parcelasEl.style.display = 'none';
					return;
				}
				let url = `/api/mercadopago/installments?amount=${valorTotal}&bin=${bin}`;
				fetch(url)
					.then(r => r.json())
					.then(data => {
						if (Array.isArray(data) && data[0]?.payer_costs?.length) {
							const melhor = data[0].payer_costs.at(-1);
							if (melhor && melhor.installments > 1) {
								parcelasEl.textContent = `ou ${melhor.installments}x de ${api.formatarMoeda(melhor.installment_amount)}${melhor.installment_rate > 0 ? ' c/ juros' : ''}`;
								parcelasEl.style.display = 'inline';
								parcelasEl.classList.remove('text-accent', 'text-secondary', 'text-gray-600', 'text-gray-800', 'text-black');
								parcelasEl.classList.add('text-neutral-800', 'ml-2');
								parcelasEl.classList.remove('font-bold');
							} else {
								parcelasEl.textContent = '';
								parcelasEl.style.display = 'none';
							}
						} else {
							parcelasEl.textContent = '';
							parcelasEl.style.display = 'none';
						}
					})
					.catch(() => {
						parcelasEl.textContent = '';
						parcelasEl.style.display = 'none';
					});
			};
			// Adiciona listener para atualizar parcelas ao digitar o cartão
			const cardInput = document.getElementById('form-checkout__cardNumber');
			if (cardInput) {
				cardInput.removeEventListener('input', window._mpParcelasInputListener || (()=>{}));
				window._mpParcelasInputListener = function() {
					const bin = cardInput.value.replace(/\D/g, '').substring(0, 6);
					atualizarParcelasComBin(bin);
				};
				cardInput.addEventListener('input', window._mpParcelasInputListener);
				// Atualiza imediatamente se já houver 6 dígitos
				const bin = cardInput.value.replace(/\D/g, '').substring(0, 6);
				atualizarParcelasComBin(bin);
			} else {
				// Se não for cartão, esconde as parcelas
				parcelasEl.textContent = '';
				parcelasEl.style.display = 'none';
			}
		}
	});
}

// Função para remover item do carrinho
window.removerItem = function(id, cor, tamanho) {
	api.removerDoCarrinho(id, cor, tamanho);
	window.renderCarrinho().then(() => {
		atualizarTotal();
		if (window.atualizarCarrinhoNavbar) window.atualizarCarrinhoNavbar();
	});
};

// Renderizar carrinho e atualizar total ao carregar a página
document.addEventListener('DOMContentLoaded', function() {
	window.renderCarrinho().then(() => {
		atualizarTotal();
	});

	// Event listener do botão finalizar compra
	const btnFinalizar = document.getElementById('btn-finalizar-compra');
	if (btnFinalizar) {
		btnFinalizar.addEventListener('click', async function(e) {
			e.preventDefault();
			let itens = [];
			try {
				const carrinho = api.getCarrinho();
				if (Array.isArray(carrinho)) itens = carrinho;
			} catch {}
			if (!itens || itens.length === 0) {
				// alert removido para produção
				return;
			}
			// Verifica se o cliente está logado
			let cliente = null;
			try {
				cliente = JSON.parse(localStorage.getItem('cliente') || 'null');
			} catch {}
			if (!cliente || !cliente.id) {
												// Modal moderno e leve
												const modal = document.createElement('div');
												modal.id = 'modal-login-finalizar';
												modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm';
																modal.innerHTML = `
																	<div class="bg-white/90 rounded-3xl shadow-xl p-7 max-w-sm w-full flex flex-col items-center animate-fade-in border border-gray-100 relative">
																		<button id="close-modal-login-finalizar" class="absolute top-3 right-3 p-2 rounded-full hover:bg-gray-200 transition-colors" title="Fechar">
																			<svg class="w-5 h-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
																		</button>
																		<div class="flex flex-col items-center gap-2 mb-4">
																			<div class="bg-gradient-to-br from-secondary to-accent rounded-full p-3 mb-2 shadow-lg">
																				<svg class="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 12A4 4 0 118 12a4 4 0 018 0zM12 14v2m0 4h.01M12 18a4 4 0 01-4-4h8a4 4 0 01-4 4z" /></svg>
																			</div>
																			<h2 class="text-2xl font-extrabold text-primary">Acesse sua conta</h2>
																			<p class="text-gray-600 text-center text-base">Para finalizar sua compra, entre ou crie uma conta Moovy.</p>
																		</div>
																		<div class="flex flex-col gap-3 w-full mt-2">
																			<a href="/login.html" class="w-full py-2.5 rounded-xl bg-secondary/90 text-white font-semibold text-center text-base shadow hover:bg-accent/90 transition-colors">Entrar</a>
																			<a href="/cadastro.html" class="w-full py-2.5 rounded-xl bg-accent/90 text-white font-semibold text-center text-base shadow hover:bg-secondary/90 transition-colors">Cadastrar</a>
																		</div>
																	</div>
																`;
																document.body.appendChild(modal);
																document.body.style.overflow = 'hidden';
																// Evento para fechar o modal
																document.getElementById('close-modal-login-finalizar').onclick = function() {
																	modal.remove();
																	document.body.style.overflow = '';
																};
																return;
			}
			mostrarModalEndereco();
		});
	}
	// Inicializa lógica do modal de endereço
	initializeAddressModal();
	setupEnderecoRadio();

	// Verificação de login ao abrir a página do carrinho

});

// Desabilitar botão Gerar Pix até todos os campos obrigatórios estarem preenchidos
function atualizarEstadoBotaoPix() {
  const nome = document.getElementById('pix-name')?.value.trim();
  const cpf = document.getElementById('pix-cpf')?.value.replace(/\D/g, '');
  const email = document.getElementById('pix-email')?.value.trim();
  const btn = document.getElementById('gerar-pix');
  if (btn) {
    btn.disabled = !(nome && cpf.length === 11 && /^\S+@\S+\.\S+$/.test(email));
    btn.classList.toggle('opacity-50', btn.disabled);
    btn.classList.toggle('cursor-not-allowed', btn.disabled);
  }
}

// Adicionar listeners para atualizar o estado do botão
['pix-name', 'pix-cpf', 'pix-email'].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.addEventListener('input', atualizarEstadoBotaoPix);
});
document.addEventListener('DOMContentLoaded', atualizarEstadoBotaoPix);