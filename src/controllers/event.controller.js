const eventService = require('../services/event.service');

async function list(req, res) {
  res.json(await eventService.list(req.query));
}

async function getById(req, res) {
  res.json(await eventService.getById(req.params.id));
}

async function create(req, res) {
  const event = await eventService.create(req.body || {}, req.user);
  res.status(201).json(event);
}

async function update(req, res) {
  res.json(await eventService.update(req.params.id, req.body || {}));
}

async function remove(req, res) {
  await eventService.remove(req.params.id);
  res.status(204).send();
}

module.exports = { list, getById, create, update, remove };