const subscriptionService = require('../services/subscription.service');

// O controller só faz a ponte HTTP: lê a requisição, chama o service e devolve a resposta.
// Não tem regra de negócio nem SQL.

async function create(req, res) {
  // req.user foi preenchido pelo middleware de JWT (id e role de quem está logado).
  // O body traz só o event_id: quem se inscreve é sempre o usuário do token.
  const subscription = await subscriptionService.create(req.body || {}, req.user);
  res.status(201).json(subscription); // 201 = recurso criado
}

async function list(req, res) {
  // req.query traz os filtros da URL: ?event_id=1&page=1&limit=10
  res.json(await subscriptionService.list(req.query, req.user));
}

module.exports = { create, list };