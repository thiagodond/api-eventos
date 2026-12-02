const { body, query } = require('express-validator');
const { idParam, paginationQuery } = require('./common.validator');

const create = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('title é obrigatório')
    .isLength({ min: 3, max: 150 })
    .withMessage('title deve ter entre 3 e 150 caracteres'),
  body('description')
    .optional()
    .isLength({ max: 2000 })
    .withMessage('description deve ter no máximo 2000 caracteres'),
  body('location')
    .optional()
    .isLength({ max: 150 })
    .withMessage('location deve ter no máximo 150 caracteres'),
  body('event_date')
    .isISO8601({ strict: true })
    .withMessage('event_date inválida. Use o formato 2026-12-20 09:00:00'),
  body('workload_hours')
    .optional()
    .isInt({ min: 1, max: 1000 })
    .withMessage('workload_hours deve ser um inteiro entre 1 e 1000')
    .toInt(),
];

const update = [
  idParam,
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('title não pode ser vazio')
    .isLength({ min: 3, max: 150 })
    .withMessage('title deve ter entre 3 e 150 caracteres'),
  body('description')
    .optional()
    .isLength({ max: 2000 })
    .withMessage('description deve ter no máximo 2000 caracteres'),
  body('location')
    .optional()
    .isLength({ max: 150 })
    .withMessage('location deve ter no máximo 150 caracteres'),
  body('event_date')
    .optional()
    .isISO8601({ strict: true })
    .withMessage('event_date inválida. Use o formato 2026-12-20 09:00:00'),
  body('workload_hours')
    .optional()
    .isInt({ min: 1, max: 1000 })
    .withMessage('workload_hours deve ser um inteiro entre 1 e 1000')
    .toInt(),
];

const list = [
  ...paginationQuery,
  query('title').optional().isLength({ max: 150 }).withMessage('title deve ter no máximo 150 caracteres'),
  query('location').optional().isLength({ max: 150 }).withMessage('location deve ter no máximo 150 caracteres'),
  query('dateFrom')
    .optional()
    .isISO8601({ strict: true })
    .withMessage('dateFrom inválida. Use o formato 2026-12-01'),
  query('dateTo')
    .optional()
    .isISO8601({ strict: true })
    .withMessage('dateTo inválida. Use o formato 2026-12-31')
    .bail()
    .custom((value, { req }) => {
      if (req.query.dateFrom && new Date(value) < new Date(req.query.dateFrom)) {
        throw new Error('dateTo não pode ser anterior a dateFrom');
      }
      return true;
    }),
];

module.exports = { create, update, list };