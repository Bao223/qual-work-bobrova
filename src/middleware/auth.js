const { models: db } = require('../db');

const parseCookies = (cookieHeader = '') => {
  return cookieHeader
    .split(';')
    .map((part) => part.trim())
    .filter(Boolean)
    .reduce((acc, cookie) => {
      const [name, ...valueParts] = cookie.split('=');

      if (!name || valueParts.length === 0) {
        return acc;
      }

      const value = valueParts.join('=');

      return {
        ...acc,
        [decodeURIComponent(name)]: decodeURIComponent(value)
      };
    }, {});
};

const attachUser = async (req, _res, next) => {
  try {
    const cookies = parseCookies(req.headers?.cookie);
    const userId = cookies.userId;

    if (!userId) {
      next();
      return;
    }

    const user = await db.User.findByPk(userId, {
      attributes: ['id', 'email'],
      include: [
        {
          model: db.Role,
          as: 'roles',
          attributes: ['name'],
          through: { attributes: [] }
        }
      ]
    });

    if (user) {
      req.user = {
        id: user.id,
        email: user.email,
        roles: user.roles?.map((role) => role.name) ?? []
      };

      if (req.user.roles.includes('admin')) {
        req.user.isAdmin = true;
      }
    }

    next();
  } catch (error) {
    next(error);
  }
};

const requireAuth = (req, res, next) => {
  if (req.user) {
    next();
    return;
  }

  const wantsJson = req.accepts(['json', 'html']) === 'json' || req.is('application/json');

  if (wantsJson) {
    res.status(401).json({ message: 'Потрібно увійти, щоб переглянути сторінку.' });
    return;
  }

  res.redirect('/auth/login');
};

const requireAdmin = async (req, res, next) => {
  if (req.user?.isAdmin) {
    next();
    return;
  }

  try {
    const adminCount = await db.User.count({
      include: [
        {
          model: db.Role,
          as: 'roles',
          where: { name: 'admin' },
          required: true
        }
      ]
    });

    if (adminCount === 0) {
      req.user = req.user || {};
      req.user.isBootstrapAdmin = true;
      next();
      return;
    }
  } catch (error) {
    next(error);
    return;
  }

  const wantsJson = req.accepts(['json', 'html']) === 'json' || req.is('application/json');

  if (wantsJson) {
    res.status(403).json({ message: 'Необхідні права адміністратора.' });
    return;
  }

  res.status(403).render('errors/403', {
    pageTitle: 'Доступ заборонено'
  });
};

module.exports = {
  attachUser,
  requireAuth,
  requireAdmin
};
