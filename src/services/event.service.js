const AppError = require('../utils/AppError');
const eventRepository = require('../repositories/event.repository');

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) throw new AppError('ID inválido', 400);
  return id;
}

function validateDate(value) {
  if (Number.isNaN(Date.parse(value))) {
    throw new AppError('event_date inválida. Use o formato 2026-12-10 19:00:00', 400);
  }
}

function validateWorkload(value) {
  if (!Number.isInteger(value) || value <= 0) {
    throw new AppError('workload_hours deve ser um número inteiro positivo', 400);
  }
}

async function list(query) {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 10, 1), 100);
  const offset = (page - 1) * limit;

  const { rows, total } = await eventRepository.findAll({
    title: query.title,
    location: query.location,
    dateFrom: query.dateFrom,
    dateTo: query.dateTo,
    limit,
    offset,
  });

  return {
    data: rows,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

async function getById(idParam) {
  const event = await eventRepository.findById(parseId(idParam));
  if (!event) throw new AppError('Evento não encontrado', 404);
  return event;
}

async function create(body, user) {
  const { title, description = null, location = null, event_date, workload_hours = 4 } = body;

  if (!title || !event_date) {
    throw new AppError('title e event_date são obrigatórios', 400);
  }
  validateDate(event_date);
  validateWorkload(workload_hours);

  const id = await eventRepository.create({
    title,
    description,
    location,
    eventDate: event_date,
    workloadHours: workload_hours,
    createdBy: user.id,
  });

  return eventRepository.findById(id);
}

async function update(idParam, body) {
  const id = parseId(idParam);
  const current = await eventRepository.findById(id);
  if (!current) throw new AppError('Evento não encontrado', 404);

  const merged = {
    title: body.title ?? current.title,
    description: body.description ?? current.description,
    location: body.location ?? current.location,
    eventDate: body.event_date ?? current.event_date,
    workloadHours: body.workload_hours ?? current.workload_hours,
  };

  if (!merged.title) throw new AppError('title não pode ser vazio', 400);
  validateDate(merged.eventDate);
  validateWorkload(merged.workloadHours);

  await eventRepository.update(id, merged);
  return eventRepository.findById(id);
}

async function remove(idParam) {
  const id = parseId(idParam);
  const affected = await eventRepository.remove(id);
  if (!affected) throw new AppError('Evento não encontrado', 404);
}

module.exports = { list, getById, create, update, remove };