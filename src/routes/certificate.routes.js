const router = require('express').Router();
const certificateController = require('../controllers/certificate.controller');
const auth = require('../middlewares/auth.middleware');
const authorize = require('../middlewares/role.middleware');
const validate = require('../middlewares/validate.middleware');
const { idParam } = require('../validators/common.validator');

router.get('/:id', auth, authorize('ADMIN', 'EDITOR', 'USER'), idParam, validate, certificateController.getBySubscription);

module.exports = router;