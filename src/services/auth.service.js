const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');
const userRepository = require('../repositories/user.repository');

async function register({ name, email, password }) {
  if (!name || !email || !password) {
    throw new AppError('name, email e password são obrigatórios', 400);
  }
  if (password.length < 6) {
    throw new AppError('A senha deve ter no mínimo 6 caracteres', 400);
  }

  const existing = await userRepository.findByEmail(email);
  if (existing) throw new AppError('E-mail já cadastrado', 409);

  const passwordHash = await bcrypt.hash(password, 10);
  // Cadastro público SEMPRE cria perfil USER
  const id = await userRepository.create({ name, email, passwordHash, role: 'USER' });

  return userRepository.findById(id);
}

async function login({ email, password }) {
  if (!email || !password) {
    throw new AppError('email e password são obrigatórios', 400);
  }

  const user = await userRepository.findByEmail(email);
  const valid = user && (await bcrypt.compare(password, user.password_hash));
  if (!valid) throw new AppError('Credenciais inválidas', 401);

  const token = jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );

  return {
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  };
}

module.exports = { register, login };