const { body } = require('express-validator');

const login = [
  body('email').trim().isEmail().withMessage('email inválido'),
  body('password').notEmpty().withMessage('password é obrigatório'),
];

module.exports = { login };