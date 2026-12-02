const pool = require('../config/database');

// O repository é a ÚNICA camada que escreve SQL.
// Todas as consultas usam "?" (prepared statements), o que protege contra SQL Injection.

// Consulta base reaproveitada: junta a inscrição com o usuário e o evento (JOIN),
// para a resposta já trazer nome, e-mail, título e data, e não só os ids.
// Note que o password_hash do usuário NÃO é selecionado.
const SELECT_BASE = `
  SELECT s.id, s.user_id, s.event_id, s.created_at,
         u.name AS user_name, u.email AS user_email,
         e.title AS event_title, e.event_date
    FROM subscriptions s
    JOIN users u ON u.id = s.user_id
    JOIN events e ON e.id = s.event_id
`;

async function create(userId, eventId) {
  const [result] = await pool.query(
    'INSERT INTO subscriptions (user_id, event_id) VALUES (?, ?)',
    [userId, eventId]
  );
  return result.insertId; // id gerado pelo AUTO_INCREMENT
}

async function findById(id) {
  const [rows] = await pool.query(`${SELECT_BASE} WHERE s.id = ?`, [id]);
  return rows[0];
}

// Usada para detectar inscrição duplicada antes de inserir
async function findByUserAndEvent(userId, eventId) {
  const [rows] = await pool.query(
    'SELECT id FROM subscriptions WHERE user_id = ? AND event_id = ?',
    [userId, eventId]
  );
  return rows[0];
}

async function findAll({ userId, eventId, limit, offset }) {
  // Monta o WHERE dinamicamente: só entram os filtros que foram enviados
  const where = [];
  const params = [];

  if (userId) {
    where.push('s.user_id = ?');
    params.push(userId);
  }
  if (eventId) {
    where.push('s.event_id = ?');
    params.push(eventId);
  }

  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';

  // LIMIT/OFFSET implementam a paginação; as mais recentes aparecem primeiro
  const [rows] = await pool.query(
    `${SELECT_BASE} ${clause} ORDER BY s.created_at DESC LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );
  // Segunda consulta: total de registros, usado para calcular totalPages
  const [[{ total }]] = await pool.query(
    `SELECT COUNT(*) AS total FROM subscriptions s ${clause}`,
    params
  );

  return { rows, total };
}

module.exports = { create, findById, findByUserAndEvent, findAll };