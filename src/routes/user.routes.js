const router = require('express').Router();
const authController = require('../controllers/auth.controller');
const userController = require('../controllers/user.controller');
const auth = require('../middlewares/auth.middleware');
const authorize = require('../middlewares/role.middleware');
const validate = require('../middlewares/validate.middleware');
const userValidator = require('../validators/user.validator');
const { idParam } = require('../validators/common.validator');

router.post('/register', userValidator.register, validate, authController.register);

router.get('/', auth, authorize('ADMIN', 'EDITOR'), userValidator.list, validate, userController.list);

router.put('/:id', auth, authorize('ADMIN', 'EDITOR', 'USER'), userValidator.update, validate, userController.update);
router.patch('/:id', auth, authorize('ADMIN', 'EDITOR', 'USER'), userValidator.update, validate, userController.update);

router.delete('/:id', auth, authorize('ADMIN'), idParam, validate, userController.remove);

module.exports = router;