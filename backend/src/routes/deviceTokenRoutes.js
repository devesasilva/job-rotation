const express = require('express');
const router = express.Router();

const authMiddleware =
  require('../middlewares/authMiddleware');

const deviceTokenController =
  require('../controllers/deviceTokenController');

router.use(authMiddleware);

router.post(
  '/',
  deviceTokenController.registrar
);

router.delete(
  '/',
  deviceTokenController.desativar
);

module.exports = router;
