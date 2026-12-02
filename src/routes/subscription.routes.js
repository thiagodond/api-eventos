const router = require('express').Router();
const subscriptionController = require('../controllers/subscription.controller');
const auth = require('../middlewares/auth.middleware');
const authorize = require('../middlewares/role.middleware');
const validate = require('../middlewares/validate.middleware');
const subscriptionValidator = require('../validators/subscription.validator');

router.post('/', auth, authorize('ADMIN', 'EDITOR', 'USER'), subscriptionValidator.create, validate, subscriptionController.create);
router.get('/', auth, authorize('ADMIN', 'EDITOR', 'USER'), subscriptionValidator.list, validate, subscriptionController.list);

module.exports = router;