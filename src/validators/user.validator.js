const { body, query } = require('express-validator');
const { idParam, paginationQuery } = require('./common.validator');

const ROLES = ['ADMIN', 'EDITOR', 'USER'];

const register = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('name é obrigatório')
    .isLength({ min: 2, max: 120 })
    .withMessage('name deve ter entre 2 e 120 caracteres'),
  body('email')
    .trim()
    .isEmail()
    .withMessage('email inválido')
    .isLength({ max: 160 })
    .withMessage('email deve ter no máximo 160 caracteres'),
  body('password')
    .isLength({ min: 6, max: 72 })
    .withMessage('password deve ter entre 6 e 72 caracteres'),
];

const list = [
  ...paginationQuery,
  query('role').optional().isIn(ROLES).withMessage('role deve ser ADMIN, EDITOR ou USER'),
  query('name').optional().isLength({ max: 120 }).withMessage('name deve ter no máximo 120 caracteres'),
  query('email').optional().isLength({ max: 160 }).withMessage('email deve ter no máximo 160 caracteres'),
];

const update = [
  idParam,
  body('name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('name não pode ser vazio')
    .isLength({ min: 2, max: 120 })
    .withMessage('name deve ter entre 2 e 120 caracteres'),
  body('email')
    .optional()
    .trim()
    .isEmail()
    .withMessage('email inválido')
    .isLength({ max: 160 })
    .withMessage('email deve ter no máximo 160 caracteres'),
  body('password')
    .optional()
    .isLength({ min: 6, max: 72 })
    .withMessage('password deve ter entre 6 e 72 caracteres'),
  body('role').optional().isIn(ROLES).withMessage('role deve ser ADMIN, EDITOR ou USER'),
];

module.exports = { register, list, update };