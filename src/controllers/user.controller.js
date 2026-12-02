const userService = require('../services/user.service');

// O controller só faz a ponte HTTP: lê a requisição, chama o service e devolve a resposta.
// Não tem regra de negócio nem SQL (isso fica nas outras camadas).

async function list(req, res) {
  // req.query traz os filtros da URL: ?role=USER&page=1&limit=10
  res.json(await userService.list(req.query));
}

async function update(req, res) {
  // req.user foi preenchido pelo middleware de JWT (id e role de quem está logado)
  const user = await userService.update(req.params.id, req.body || {}, req.user);
  res.json(user);
}

async function remove(req, res) {
  await userService.remove(req.params.id, req.user);
  res.status(204).send(); // 204 = sucesso sem corpo na resposta
}

module.exports = { list, update, remove };