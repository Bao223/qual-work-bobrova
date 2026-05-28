const crypto = require('crypto');

const { models: db } = require('../db');
const { getLoginPageModel, getRegisterPageModel } = require('../view-models/pages');

const hashPassword = (password) => {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, 64).toString('hex');

  return `${salt}:${derivedKey}`;
};

const verifyPassword = (password, storedHash) => {
  if (!storedHash) {
    return false;
  }

  const [salt, key] = storedHash.split(':');

  if (!salt || !key) {
    return false;
  }

  const derivedKey = crypto.scryptSync(password, salt, 64);
  const storedBuffer = Buffer.from(key, 'hex');

  if (storedBuffer.length !== derivedKey.length) {
    return false;
  }

  return crypto.timingSafeEqual(storedBuffer, derivedKey);
};

const wantsJsonResponse = (req) =>
  req.accepts(['html', 'json']) === 'json' || req.is('application/json');

const renderAuthError = (req, res, view, modelFactory, status, message) => {
  if (wantsJsonResponse(req)) {
    res.status(status).json({ message });
    return;
  }

  const { pageTitle, headerConfig, footerConfig } = modelFactory({ user: req.user });
  res.status(status).render(view, {
    pageTitle,
    headerConfig,
    footerConfig,
    error: message,
    email: req.body.email || ''
  });
};

const renderLoginPage = (req, res) => {
  const { pageTitle, headerConfig, footerConfig } = getLoginPageModel({
    user: req.user
  });

  res.render('auth/login', {
    pageTitle,
    headerConfig,
    footerConfig,
    error: req.query.error || null,
    email: req.query.email || ''
  });
};

const renderRegisterPage = (req, res) => {
  const { pageTitle, headerConfig, footerConfig } = getRegisterPageModel({
    user: req.user
  });

  res.render('auth/register', {
    pageTitle,
    headerConfig,
    footerConfig,
    error: req.query.error || null,
    email: req.query.email || ''
  });
};

const register = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      renderAuthError(req, res, 'auth/register', getRegisterPageModel, 400, 'Електронна пошта та пароль є обовʼязковими.');
      return;
    }

    const existingUser = await db.User.findOne({ where: { email } });

    if (existingUser) {
      renderAuthError(req, res, 'auth/register', getRegisterPageModel, 409, 'Користувач з такою електронною поштою вже існує.');
      return;
    }

    const passwordHash = hashPassword(password);
    const createdUser = await db.User.create({ email, passwordHash });

    res.cookie('userId', createdUser.id, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: '/'
    });

    if (wantsJsonResponse(req)) {
      res.status(201).json({
        id: createdUser.id,
        email: createdUser.email
      });
      return;
    }

    res.redirect('/profile');
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      renderAuthError(req, res, 'auth/login', getLoginPageModel, 400, 'Електронна пошта та пароль є обовʼязковими.');
      return;
    }

    const user = await db.User.findOne({ where: { email } });

    if (!user || !verifyPassword(password, user.passwordHash)) {
      renderAuthError(req, res, 'auth/login', getLoginPageModel, 401, 'Неправильна електронна пошта або пароль.');
      return;
    }

    res.cookie('userId', user.id, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: '/'
    });

    if (wantsJsonResponse(req)) {
      res.json({
        message: 'Успішний вхід.',
        user: {
          id: user.id,
          email: user.email
        }
      });
      return;
    }

    res.redirect('/profile');
  } catch (error) {
    next(error);
  }
};

const logout = (req, res) => {
  res.clearCookie('userId', { httpOnly: true, sameSite: 'lax', path: '/' });

  if (wantsJsonResponse(req)) {
    res.json({ message: 'Вихід виконано.' });
    return;
  }

  res.redirect('/');
};

module.exports = {
  renderLoginPage,
  renderRegisterPage,
  register,
  login,
  logout,
  hashPassword,
  verifyPassword
};
