const router = require('express').Router();
const eventController = require('../controllers/event.controller');
const auth = require('../middlewares/auth.middleware');
const authorize = require('../middlewares/role.middleware');
const validate = require('../middlewares/validate.middleware');
const eventValidator = require('../validators/event.validator');
const { idParam } = require('../validators/common.validator');

router.get('/', eventValidator.list, validate, eventController.list);
router.get('/:id', idParam, validate, eventController.getById);

router.post('/', auth, authorize('ADMIN', 'EDITOR'), eventValidator.create, validate, eventController.create);
router.put('/:id', auth, authorize('ADMIN', 'EDITOR'), eventValidator.update, validate, eventController.update);

router.delete('/:id', auth, authorize('ADMIN'), idParam, validate, eventController.remove);

module.exports = router;