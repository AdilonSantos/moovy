// Script para atualizar variações de múltiplos produtos no banco SQLite
// Edite o array abaixo para os produtos e variações desejados

const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database/moovy.db');

const produtosParaAtualizar = [
  {
    id: 34,
    variacoes: [
      { cor: 'Azul', tamanho: 'P', qtd: 10 },
      { cor: 'Azul', tamanho: 'M', qtd: 5 },
      { cor: 'Preto', tamanho: 'P', qtd: 7 }
    ]
  },
  {
    id: 25,
    variacoes: [
      { cor: 'Vermelho', tamanho: 'G', qtd: 2 },
      { cor: 'Vermelho', tamanho: 'M', qtd: 3 }
    ]
  },
  // Adicione mais produtos conforme necessário
];

function atualizarProximo(index) {
  if (index >= produtosParaAtualizar.length) {
    db.close();
  // ...existing code...
    return;
  }
  const prod = produtosParaAtualizar[index];
  db.run(
    'UPDATE produtos SET cores_tamanhos = ? WHERE id = ?',
    [JSON.stringify(prod.variacoes), prod.id],
    function (err) {
      if (err) {
        console.error(`Erro ao atualizar produto id=${prod.id}:`, err);
      } else {
  // ...existing code...
      }
      atualizarProximo(index + 1);
    }
  );
}

atualizarProximo(0);
