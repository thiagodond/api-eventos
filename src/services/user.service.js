const bcrypt = require('bcryptjs');
const AppError = require('../utils/AppError');
const userRepository = require('../repositories/user.repository');

// Lista oficial de perfis aceitos (a mesma do ENUM da tabela users)
const ROLES = ['ADMIN', 'EDITOR', 'USER'];

// Garante que o ID da URL é um número inteiro positivo (evita /users/abc)
function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) throw new AppError('ID inválido', 400);
  return id;
}

async function list(query) {
  // PAGINAÇÃO: page = página atual, limit = itens por página (máximo 100)
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 10, 1), 100);
  const offset = (page - 1) * limit; // quantos registros "pular" no SQL

  // FILTRO: rejeita perfil que não existe
  if (query.role && !ROLES.includes(query.role)) {
    throw new AppError('role inválida. Use ADMIN, EDITOR ou USER', 400);
  }

  const { rows, total } = await userRepository.findAll({
    name: query.name,
    email: query.email,
    role: query.role,
    limit,
    offset,
  });

  return {
    data: rows,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

async function update(idParam, body, requester) {
  const id = parseId(idParam);

  // Busca o usuário que será editado (o "alvo")
  const target = await userRepository.findById(id);
  if (!target) throw new AppError('Usuário não encontrado', 404);

  // ---------- RBAC: regras da matriz de permissões ----------
  // ADMIN: pode editar qualquer usuário
  const isAdmin = requester.role === 'ADMIN';
  // EDITOR: só pode editar usuários cujo perfil é USER
  const isEditorOnUser = requester.role === 'EDITOR' && target.role === 'USER';
  // USER: só pode editar o próprio cadastro
  const isSelfUser = requester.role === 'USER' && requester.id === id;

  if (!isAdmin && !isEditorOnUser && !isSelfUser) {
    throw new AppError('Você não tem permissão para editar este usuário', 403);
  }

  // "fields" guarda só o que foi enviado: assim o PUT/PATCH funciona de forma parcial
  const fields = {};

  if (body.name !== undefined) {
    if (!body.name) throw new AppError('name não pode ser vazio', 400);
    fields.name = body.name;
  }

  if (body.email !== undefined) {
    if (!body.email || !body.email.includes('@')) {
      throw new AppError('email inválido', 400);
    }
    // E-mail é único: 409 (conflito) se já pertencer a OUTRO usuário
    const existing = await userRepository.findByEmail(body.email);
    if (existing && existing.id !== id) {
      throw new AppError('E-mail já cadastrado', 409);
    }
    fields.email = body.email;
  }

  if (body.password !== undefined) {
    if (body.password.length < 6) {
      throw new AppError('A senha deve ter no mínimo 6 caracteres', 400);
    }
    // A senha nunca é salva em texto puro: guardamos só o hash bcrypt
    fields.password_hash = await bcrypt.hash(body.password, 10);
  }

  if (body.role !== undefined) {
    // PROTEÇÃO CONTRA ESCALADA DE PRIVILÉGIO:
    // sem esta checagem, um USER poderia enviar {"role": "ADMIN"} no próprio perfil
    if (!isAdmin) throw new AppError('Somente ADMIN pode alterar perfis', 403);
    if (!ROLES.includes(body.role)) {
      throw new AppError('role inválida. Use ADMIN, EDITOR ou USER', 400);
    }
    fields.role = body.role;
  }

  if (!Object.keys(fields).length) {
    throw new AppError('Informe ao menos um campo para atualizar', 400);
  }

  await userRepository.update(id, fields);
  return userRepository.findById(id); // devolve o usuário já atualizado (sem a senha)
}

async function remove(idParam, requester) {
  const id = parseId(idParam);

  // Evita o ADMIN apagar a própria conta sem querer e ficar sem acesso
  if (id === requester.id) {
    throw new AppError('Você não pode deletar a própria conta', 400);
  }

  const affected = await userRepository.remove(id);
  if (!affected) throw new AppError('Usuário não encontrado', 404);
}

module.exports = { list, update, remove };