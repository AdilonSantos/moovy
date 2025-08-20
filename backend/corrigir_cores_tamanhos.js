// Corrige o campo cores_tamanhos dos produtos para formato JSON
// Uso: node corrigir_cores_tamanhos.js

const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database/moovy.db');

function parseToArray(str) {
  // Se já é array JSON, retorna como está
  try {
    const arr = JSON.parse(str);
    if (Array.isArray(arr)) return arr;
  } catch {}
  // Se for string tipo "Branco P 2", converte para array JSON
  if (typeof str === 'string' && str.trim() && str.indexOf('[') === -1) {
    // Suporta múltiplas variações separadas por ";" ou ","
    const parts = str.split(/[;,]/).map(s => s.trim()).filter(Boolean);
    const arr = parts.map(part => {
      // Exemplo: "Branco P 2" => { cor: "Branco", tamanho: "P", qtd: 2 }
      const m = part.match(/^([\w\s]+)\s+([\w\s]+)\s+(\d+)$/);
      if (m) {
        return { cor: m[1].trim(), tamanho: m[2].trim(), qtd: Number(m[3]) };
      }
      return null;
    }).filter(Boolean);
    return arr;
  }
  return [];
}

db.all('SELECT id, cores_tamanhos FROM produtos', [], (err, rows) => {
  if (err) {
    console.error('Erro ao buscar produtos:', err);
    db.close();
    return;
  }
  let count = 0;
  rows.forEach(row => {
    const arr = parseToArray(row.cores_tamanhos);
    if (arr.length > 0) {
      db.run('UPDATE produtos SET cores_tamanhos = ? WHERE id = ?', [JSON.stringify(arr), row.id], err2 => {
        if (!err2) count++;
      });
    }
  });
  setTimeout(() => {
    console.log(`Corrigidos ${count} produtos.`);
    db.close();
  }, 1000);
});
