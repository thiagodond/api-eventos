const pool = require('../config/database');

async function findAll({ title, location, dateFrom, dateTo, limit, offset }) {
  const where = [];
  const params = [];

  if (title) {
    where.push('title LIKE ?');
    params.push(`%${title}%`);
  }
  if (location) {
    where.push('location LIKE ?');
    params.push(`%${location}%`);
  }
  if (dateFrom) {
    where.push('event_date >= ?');
    params.push(dateFrom);
  }
  if (dateTo) {
    where.push('event_date <= ?');
    params.push(dateTo);
  }

  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const [rows] = await pool.query(
    `SELECT * FROM events ${clause} ORDER BY event_date ASC LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );
  const [[{ total }]] = await pool.query(
    `SELECT COUNT(*) AS total FROM events ${clause}`,
    params
  );

  return { rows, total };
}

async function findById(id) {
  const [rows] = await pool.query('SELECT * FROM events WHERE id = ?', [id]);
  return rows[0];
}

async function create({ title, description, location, eventDate, workloadHours, createdBy }) {
  const [result] = await pool.query(
    `INSERT INTO events (title, description, location, event_date, workload_hours, created_by)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [title, description, location, eventDate, workloadHours, createdBy]
  );
  return result.insertId;
}

async function update(id, { title, description, location, eventDate, workloadHours }) {
  await pool.query(
    `UPDATE events
        SET title = ?, description = ?, location = ?, event_date = ?, workload_hours = ?
      WHERE id = ?`,
    [title, description, location, eventDate, workloadHours, id]
  );
}

async function remove(id) {
  const [result] = await pool.query('DELETE FROM events WHERE id = ?', [id]);
  return result.affectedRows;
}

module.exports = { findAll, findById, create, update, remove };