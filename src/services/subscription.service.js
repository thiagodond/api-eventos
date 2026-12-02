const AppError = require('../utils/AppError');
const subscriptionRepository = require('../repositories/subscription.repository');
const eventRepository = require('../repositories/event.repository');

async function create(body, requester) {
  const eventId = Number(body.event_id);

  // Valida o campo obrigatório: precisa ser um número inteiro positivo
  if (!Number.isInteger(eventId) || eventId <= 0) {
    throw new AppError('event_id é obrigatório e deve ser um número inteiro positivo', 400);
  }

  // Regra de negócio 1: o evento precisa existir (senão 404)
  const event = await eventRepository.findById(eventId);
  if (!event) throw new AppError('Evento não encontrado', 404);

  // Regra de negócio 2: ninguém se inscreve duas vezes no mesmo evento (senão 409 = conflito).
  // O banco também protege isso com a chave UNIQUE (user_id, event_id) da tabela.
  const already = await subscriptionRepository.findByUserAndEvent(requester.id, eventId);
  if (already) throw new AppError('Você já está inscrito neste evento', 409);

  // O user_id vem do TOKEN (requester.id), nunca do body.
  // Assim ninguém consegue inscrever outra pessoa mandando um user_id falso.
  const id = await subscriptionRepository.create(requester.id, eventId);
  return subscriptionRepository.findById(id); // devolve a inscrição já com nome do usuário e título do evento
}

async function list(query, requester) {
  // PAGINAÇÃO: page = página atual, limit = itens por página (máximo 100)
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 10, 1), 100);
  const offset = (page - 1) * limit; // quantos registros "pular" no SQL

  // FILTROS opcionais da URL
  let userId = parseInt(query.user_id, 10) || undefined;
  const eventId = parseInt(query.event_id, 10) || undefined;

  // RBAC: se for USER, o filtro por usuário é SOBRESCRITO com o id do token.
  // Mesmo que ele mande ?user_id=2 na URL, só enxerga as próprias inscrições.
  // ADMIN e EDITOR não entram aqui e veem todas (podendo filtrar por user_id).
  if (requester.role === 'USER') {
    userId = requester.id;
  }

  const { rows, total } = await subscriptionRepository.findAll({
    userId,
    eventId,
    limit,
    offset,
  });

  return {
    data: rows,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

module.exports = { create, list };