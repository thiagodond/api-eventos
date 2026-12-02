const { param, query } = require('express-validator');

const idParam = param('id')
  .isInt({ min: 1 })
  .withMessage('id deve ser um número inteiro positivo');

const paginationQuery = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('page deve ser um inteiro maior ou igual a 1'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('limit deve ser um inteiro entre 1 e 100'),
];

module.exports = { idParam, paginationQuery };