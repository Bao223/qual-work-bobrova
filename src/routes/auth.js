const express = require('express');

const authController = require('../controllers/auth-controller');

const router = express.Router();

router.get('/', (_req, res) => {
  res.redirect('/auth/login');
});
router.get('/login', authController.renderLoginPage);
router.get('/register', authController.renderRegisterPage);
router.post('/login', authController.login);
router.post('/register', authController.register);
router.post('/logout', authController.logout);

module.exports = router;
