const test = require('node:test');
const assert = require('node:assert/strict');

const {
  getSharedHeaderConfig,
  getHomePageModel,
  getLoginPageModel,
  getRegisterPageModel,
  getProfilePageModel
} = require('../src/view-models/pages');

test('shared header config has primary nav and actions', () => {
  const config = getSharedHeaderConfig({ user: null });

  assert.ok(Array.isArray(config.primaryNav));
  assert.ok(config.primaryNav.length > 0);
  assert.ok(Array.isArray(config.actions));
  assert.ok(config.search);
});

test('home page model includes header and footer config', () => {
  const model = getHomePageModel({ user: null });

  assert.ok(model.headerConfig);
  assert.ok(model.footerConfig);
  assert.equal(typeof model.pageTitle, 'string');
});

test('login/register/profile models include page title', () => {
  const login = getLoginPageModel({ user: null });
  const register = getRegisterPageModel({ user: null });
  const profile = getProfilePageModel({ user: { email: 'test@example.com' } });

  assert.equal(typeof login.pageTitle, 'string');
  assert.equal(typeof register.pageTitle, 'string');
  assert.equal(typeof profile.pageTitle, 'string');
  assert.equal(profile.profile.email, 'test@example.com');
});
