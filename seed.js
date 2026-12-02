require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('./src/config/database');

const users = [
  { name: 'Administrador', email: 'admin@teste.com', password: 'Admin@123', role: 'ADMIN' },
  { name: 'Editor', email: 'editor@teste.com', password: 'Editor@123', role: 'EDITOR' },
  { name: 'Usuário', email: 'user@teste.com', password: 'User@123', role: 'USER' },
];

(async () => {
  for (const u of users) {
    const hash = await bcrypt.hash(u.password, 10);
    await pool.query(
      'INSERT IGNORE INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [u.name, u.email, hash, u.role]
    );
  }
  console.log('Usuários de exemplo criados.');
  process.exit();
})();