// Script para migrar todos os produtos para o formato JSON no campo cores_tamanhos
const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database/moovy.db');

db.all('SELECT id, cores_tamanhos FROM produtos', [], (err, rows) => {
  if (err) throw err;
  rows.forEach(row => {
    let novo = [];
    if (!row.cores_tamanhos) return;
    const str = row.cores_tamanhos.trim();
    if (str.startsWith('[')) return; // já está em JSON
    // Formato: "Cor Tamanho Qtd / Cor2 Tamanho2 Qtd2"
    const variacoes = str.split('/').map(v => v.trim()).filter(Boolean);
    variacoes.forEach(v => {
      const partes = v.split(' ');
      if (partes.length >= 3) {
        const cor = partes.slice(0, partes.length-2).join(' ');
        const tamanho = partes[partes.length-2];
        const qtd = parseInt(partes[partes.length-1]);
        novo.push({ cor, tamanho, qtd: isNaN(qtd) ? 0 : qtd });
      }
    });
    db.run('UPDATE produtos SET cores_tamanhos = ? WHERE id = ?', [JSON.stringify(novo), row.id], err2 => {
      if (err2) console.error('Erro ao atualizar produto id', row.id, err2);
      else console.log('Produto id', row.id, 'migrado para JSON:', novo);
    });
  });
  db.close();
});
