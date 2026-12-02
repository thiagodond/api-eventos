module.exports = (err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'JSON inválido no corpo da requisição' });
  }

  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ error: 'Registro duplicado' });
  }

  const status = err.statusCode || 500;

  if (status === 500) console.error(err);

  const body = {
    error: status === 500 ? 'Erro interno do servidor' : err.message,
  };
  if (err.details) body.details = err.details;

  res.status(status).json(body);
};