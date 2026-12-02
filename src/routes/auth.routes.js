const router = require('express').Router();
const authController = require('../controllers/auth.controller');
const validate = require('../middlewares/validate.middleware');
const authValidator = require('../validators/auth.validator');

router.post('/login', authValidator.login, validate, authController.login);

module.exports = router;