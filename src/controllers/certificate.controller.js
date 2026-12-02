const certificateService = require('../services/certificate.service');

// O controller só faz a ponte HTTP: lê a requisição, chama o service e devolve a resposta.
// Não tem regra de negócio nem SQL.

async function getBySubscription(req, res) {
  // req.params.id = id da inscrição (vem da URL)
  // req.user = id e role de quem está logado (preenchido pelo middleware de JWT)
  res.json(await certificateService.getBySubscription(req.params.id, req.user));
}

module.exports = { getBySubscription };