// ...existing code...
// backend/financeiro.js - API para painel financeiro Moovy
const express = require('express');
const router = express.Router();
const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database/moovy.db');
const { calculateNetAmount } = require('./pagbank/fees');

// ...existing code...
router.get('/api/debug-pedidos-aguardando', (req, res) => {
  db.all("SELECT id, status, data, valor_total FROM pedidos WHERE status LIKE '%aguard%' ORDER BY id DESC", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Utilitário para somar valores de array
function sum(arr) {
  return arr.reduce((a, b) => a + (b || 0), 0);
}

router.get('/api/financeiro', async (req, res) => {
  // Faturamento total, pedidos, ticket médio, lucro bruto, lucro líquido, clientes, produtos, vendas por pagamento/gênero, gráfico
  const mesFiltro = req.query.mes;
  // Se mesFiltro, filtra por esse mês (YYYY-MM)
  const whereMes = mesFiltro ? ` WHERE strftime('%Y-%m', data) = '${mesFiltro}' ` : '';
  db.serialize(() => {
    let result = {
      faturamentoTotal: 0,
      faturamentoLiquido: 0, // Novo: faturamento após taxas PagBank
      taxasPagBank: 0, // Novo: total de taxas PagBank
      pedidosTotal: 0,
      pedidosFinalizados: 0,
      pedidosPendentes: 0,
      pedidosAguardando: 0,
      ticketMedio: 0,
      ticketMedioLiquido: 0, // Novo: ticket médio após taxas
      lucroBruto: 0,
      lucroLiquido: 0,
      lucroLiquidoReal: 0, // Novo: lucro após taxas PagBank
      clientesTotal: 0,
      produtosTotal: 0,
      vendasPorPagamento: {},
      vendasPorGenero: {},
      faturamentoMeses: {},
      taxasPorMes: {} // Novo: taxas por mês
    };
    // Faturamento total agora considera apenas pedidos finalizados
    db.get(`SELECT SUM(valor_total) as total, COUNT(*) as totalPedidos FROM pedidos WHERE status = 'finalizado'${mesFiltro ? ` AND strftime('%Y-%m', data) = '${mesFiltro}'` : ''}`, [], (err, row) => {
      result.faturamentoTotal = row?.total || 0;
      result.pedidosTotal = row?.totalPedidos || 0;
      
      // Calcular faturamento líquido e taxas PagBank
      db.all(`SELECT valor_total, tipo_pagamento, pagbank_installments FROM pedidos WHERE status = 'finalizado'${mesFiltro ? ` AND strftime('%Y-%m', data) = '${mesFiltro}'` : ''}`, [], (errTaxas, rowsTaxas) => {
        let totalTaxas = 0;
        let faturamentoLiquido = 0;
        
        rowsTaxas?.forEach(pedido => {
          const valorBruto = Number(pedido.valor_total || 0);
          const tipoPagamento = pedido.tipo_pagamento || 'PIX';
          const parcelas = Number(pedido.pagbank_installments || 1);
          
          // Calcular taxa do PagBank
          const { net, fee } = calculateNetAmount(tipoPagamento, valorBruto, parcelas);
          totalTaxas += fee;
          faturamentoLiquido += net;
        });
        
        result.faturamentoLiquido = Math.round(faturamentoLiquido * 100) / 100;
        result.taxasPagBank = Math.round(totalTaxas * 100) / 100;
        result.ticketMedioLiquido = result.pedidosTotal > 0 ? result.faturamentoLiquido / result.pedidosTotal : 0;
        
        db.get(`SELECT COUNT(*) as totalFinalizados FROM pedidos WHERE status = 'finalizado'${mesFiltro ? ` AND strftime('%Y-%m', data) = '${mesFiltro}'` : ''}`, [], (err2, row2) => {
        result.pedidosFinalizados = row2?.totalFinalizados || 0;
          db.get(`SELECT COUNT(*) as totalPendentes FROM pedidos WHERE status = 'pendente'${mesFiltro ? ` AND strftime('%Y-%m', data) = '${mesFiltro}'` : ''}`, [], (errPend, rowPend) => {
          result.pedidosPendentes = rowPend?.totalPendentes || 0;
          db.get(`SELECT COUNT(*) as totalAguardando FROM pedidos WHERE LOWER(TRIM(status)) = 'aguardando pagamento'${mesFiltro ? ` AND strftime('%Y-%m', data) = '${mesFiltro}'` : ''}`, [], (errAg, rowAg) => {
            result.pedidosAguardando = rowAg?.totalAguardando || 0;
            // Ticket médio
            result.ticketMedio = result.pedidosTotal > 0 ? result.faturamentoTotal / result.pedidosTotal : 0;
            // Lucro bruto estimado: soma dos valores totais dos pedidos finalizados
            db.get(`SELECT SUM(valor_total) as totalFinalizados FROM pedidos WHERE status = 'finalizado'${mesFiltro ? ` AND strftime('%Y-%m', data) = '${mesFiltro}'` : ''}`, [], (err3, row3) => {
              result.lucroBruto = row3?.totalFinalizados || 0;
              // Mantém os outros cálculos para exibir demais métricas normalmente
              db.all(`SELECT valor_total, produtos FROM pedidos WHERE status = 'finalizado'${mesFiltro ? ` AND strftime('%Y-%m', data) = '${mesFiltro}'` : ''}`, [], (err4, pedidos) => {
                let totalCompra = 0;
                let totalVenda = 0;
                pedidos.forEach(p => {
                  try {
                    const prods = JSON.parse(p.produtos);
                    prods.forEach(prod => {
                      totalCompra += Number(prod.valorCompra || 0) * Number(prod.qtd || 1);
                      totalVenda += Number(prod.valor || 0) * Number(prod.qtd || 1);
                    });
                  } catch {}
                });
                result.valorCompraProdutos = totalCompra;
                result.valorVendaProdutos = totalVenda;
                result.lucroLiquido = totalVenda - totalCompra;
                // Calcular lucro líquido real (após taxas PagBank)
                result.lucroLiquidoReal = result.lucroLiquido - result.taxasPagBank;
                // Clientes
                db.get('SELECT COUNT(*) as totalClientes FROM clientes', [], (err5, row5) => {
                  result.clientesTotal = row5?.totalClientes || 0;
                  // Produtos
                  db.get('SELECT COUNT(*) as totalProdutos FROM produtos', [], (err6, row6) => {
                    result.produtosTotal = row6?.totalProdutos || 0;
                    // Vendas por pagamento
                    db.all(`SELECT tipo_pagamento, SUM(valor_total) as total FROM pedidos${whereMes} GROUP BY tipo_pagamento`, [], (err7, rows7) => {
                      rows7?.forEach(r => { result.vendasPorPagamento[r.tipo_pagamento || 'Outro'] = r.total; });
                      // Vendas por gênero
                      db.all(`SELECT produtos FROM pedidos${whereMes}`, [], (err8, rows8) => {
                        let generoMap = {};
                        rows8.forEach(p => {
                          try {
                            const prods = JSON.parse(p.produtos);
                            prods.forEach(prod => {
                              if (prod.genero) {
                                if (!generoMap[prod.genero]) {
                                  generoMap[prod.genero] = { valor: 0, qtd: 0 };
                                }
                                generoMap[prod.genero].valor += Number(prod.valor || 0) * Number(prod.qtd || 1);
                                generoMap[prod.genero].qtd += Number(prod.qtd || 1);
                              }
                            });
                          } catch {}
                        });
                        result.vendasPorGenero = generoMap;
                        // Faturamento por mês
                        db.all("SELECT strftime('%Y-%m', data) as mes, SUM(valor_total) as total FROM pedidos GROUP BY mes ORDER BY mes", [], (err9, rows9) => {
                          rows9?.forEach(r => { result.faturamentoMeses[r.mes] = r.total; });
                          res.json(result);
                        });
                      });
                    });
                  });
                });
              });
            });
          });
          // (Removido: duplicidade de callbacks e resposta)
        }); // <-- FECHAMENTO CORRETO DO db.get (COUNT aguardando pagamento)
      }); // <-- FECHAMENTO CORRETO DO db.get (COUNT pendentes)
    }); // <-- FECHAMENTO CORRETO DO db.get (COUNT finalizados)
      }); // <-- FECHAMENTO CORRETO DO db.all (taxas PagBank)
  }); // <-- FECHAMENTO CORRETO DO db.get (SUM valor_total)
}); // <-- FECHAMENTO CORRETO DO router.get
// Endpoint temporário para corrigir o campo 'genero' nos produtos dos últimos 20 pedidos finalizados
router.post('/api/debug-corrigir-genero-pedidos', (req, res) => {
  db.all("SELECT id, produtos FROM pedidos WHERE status = 'finalizado' ORDER BY id DESC LIMIT 20", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    let alterados = 0;
    const sqlite3 = require('sqlite3').verbose();
    const db2 = new sqlite3.Database('./database/moovy.db');
    let pendentes = rows.length;
    if (pendentes === 0) return res.json({ alterados: 0 });
    rows.forEach(row => {
      let produtos;
      try {
        produtos = JSON.parse(row.produtos);
      } catch { produtos = []; }
      let mudou = false;
      const proms = produtos.map((prod, idx) => {
        if (!prod.genero && prod.id) {
          // Buscar genero do produto cadastrado
          return new Promise(resolve => {
            db2.get('SELECT genero FROM produtos WHERE id = ?', [prod.id], (err2, row2) => {
              if (row2 && row2.genero) {
                produtos[idx].genero = row2.genero;
                mudou = true;
              }
              resolve();
            });
          });
        } else {
          return Promise.resolve();
        }
      });
      Promise.all(proms).then(() => {
        if (mudou) {
          db.run('UPDATE pedidos SET produtos = ? WHERE id = ?', [JSON.stringify(produtos), row.id], err3 => {
            alterados++;
            pendentes--;
            if (pendentes === 0) {
              db2.close();
              res.json({ alterados });
            }
          });
        } else {
          pendentes--;
          if (pendentes === 0) {
            db2.close();
            res.json({ alterados });
          }
        }
      });
    });
  });
});

// Endpoint temporário para debug: últimos 5 pedidos finalizados
router.get('/api/debug-pedidos-finalizados', (req, res) => {
  db.all("SELECT id, produtos FROM pedidos WHERE status = 'finalizado' ORDER BY id DESC LIMIT 5", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    // Tenta parsear os produtos
    const pedidos = rows.map(row => {
      let produtos = [];
      try {
        produtos = JSON.parse(row.produtos);
      } catch {}
      return { id: row.id, produtos };
    });
    res.json(pedidos);
  });
});

// ...existing code...
router.get('/api/debug-taxas', (req, res) => {
  const { valor = 100, metodo = 'PIX', parcelas = 1 } = req.query;
  const { calculateNetAmount } = require('./pagbank/fees');
  
  const resultado = calculateNetAmount(metodo, Number(valor), Number(parcelas));
  
  res.json({
  // ...existing code...
    entrada: {
      valor_bruto: Number(valor),
      metodo_pagamento: metodo,
      parcelas: Number(parcelas)
    },
    resultado: {
      valor_bruto: resultado.gross,
      taxa_cobrada: resultado.fee,
      valor_liquido: resultado.net,
      percentual_taxa: (resultado.rate * 100).toFixed(2) + '%',
      descricao: resultado.description
    },
  // ...existing code...
  });
});

module.exports = router;
