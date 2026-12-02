const pool = require('../config/database');

// O repository é a ÚNICA camada que escreve SQL.
// Todas as consultas usam "?" (prepared statements), o que protege contra SQL Injection.

// Procura o certificado pela inscrição (cada inscrição tem no máximo um certificado)
async function findBySubscriptionId(subscriptionId) {
  const [rows] = await pool.query(
    'SELECT id, subscription_id, code, issued_at FROM certificates WHERE subscription_id = ?',
    [subscriptionId]
  );
  return rows[0];
}

// Grava o certificado novo. O issued_at é preenchido pelo próprio banco (CURRENT_TIMESTAMP)
async function create(subscriptionId, code) {
  const [result] = await pool.query(
    'INSERT INTO certificates (subscription_id, code) VALUES (?, ?)',
    [subscriptionId, code]
  );
  return result.insertId; // id gerado pelo AUTO_INCREMENT
}

module.exports = { findBySubscriptionId, create };