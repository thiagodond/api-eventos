const { body, query } = require('express-validator');
const { paginationQuery } = require('./common.validator');

const create = [
  body('event_id')
    .isInt({ min: 1 })
    .withMessage('event_id é obrigatório e deve ser um inteiro positivo')
    .toInt(),
];

const list = [
  ...paginationQuery,
  query('event_id').optional().isInt({ min: 1 }).withMessage('event_id deve ser um inteiro positivo'),
  query('user_id').optional().isInt({ min: 1 }).withMessage('user_id deve ser um inteiro positivo'),
];

module.exports = { create, list };