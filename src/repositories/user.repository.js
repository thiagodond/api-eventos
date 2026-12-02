const pool = require('../config/database');

// O repository é a ÚNICA camada que escreve SQL.
// Se um dia trocar de MySQL para PostgreSQL, só este arquivo muda.
// Todas as consultas usam "?" (prepared statements), o que protege contra SQL Injection.

async function findByEmail(email) {
  const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
  return rows[0];
}

// Não seleciona password_hash: a senha nunca sai do banco nas respostas da API
async function findById(id) {
  const [rows] = await pool.query(
    'SELECT id, name, email, role, created_at FROM users WHERE id = ?',
    [id]
  );
  return rows[0];
}

async function create({ name, email, passwordHash, role }) {
  const [result] = await pool.query(
    'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
    [name, email, passwordHash, role]
  );
  return result.insertId;
}

async function findAll({ name, email, role, limit, offset }) {
  // Monta o WHERE dinamicamente: só entram os filtros que foram enviados
  const where = [];
  const params = [];

  if (name) {
    where.push('name LIKE ?');
    params.push(`%${name}%`); // busca por trecho do nome
  }
  if (email) {
    where.push('email LIKE ?');
    params.push(`%${email}%`);
  }
  if (role) {
    where.push('role = ?');
    params.push(role);
  }

  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';

  // LIMIT/OFFSET implementam a paginação
  const [rows] = await pool.query(
    `SELECT id, name, email, role, created_at FROM users ${clause} ORDER BY id ASC LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );
  // Segunda consulta: total de registros, usado para calcular totalPages
  const [[{ total }]] = await pool.query(
    `SELECT COUNT(*) AS total FROM users ${clause}`,
    params
  );

  return { rows, total };
}

// "fields" é montado pelo service com chaves fixas (name, email, password_hash, role),
// nunca com nomes vindos direto do body da requisição (evita SQL Injection nas colunas).
async function update(id, fields) {
  const columns = Object.keys(fields);
  if (!columns.length) return;

  const set = columns.map((col) => `${col} = ?`).join(', ');
  await pool.query(`UPDATE users SET ${set} WHERE id = ?`, [...Object.values(fields), id]);
}

// affectedRows = 0 significa que o ID não existia (o service transforma em 404)
async function remove(id) {
  const [result] = await pool.query('DELETE FROM users WHERE id = ?', [id]);
  return result.affectedRows;
}

module.exports = { findByEmail, findById, create, findAll, update, remove };