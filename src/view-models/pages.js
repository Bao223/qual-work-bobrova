const SECONDARY_NAV_ITEMS = [
  { href: '/pages/delivery', label: 'Доставка' },
  { href: '/pages/payment', label: 'Оплата' },
  { href: '/pages/returns', label: 'Повернення та гарантія' },
  { href: '/#help', label: 'Контакти' }
];

const HOME_PRIMARY_NAV = [
  { href: '/', label: 'Каталог' },
  { href: '/#help', label: 'Допомога' },
  { href: '/#help', label: 'Служба підтримки' }
];

const createHeaderConfig = (overrides = {}) => ({
  primaryNav: [],
  primaryNavLabel: 'Головна навігація',
  secondaryNav: SECONDARY_NAV_ITEMS,
  secondaryNavLabel: 'Розділи каталогу',
  ...overrides
});

const createFooterConfig = (overrides = {}) => ({
  id: 'help',
  supportColumnId: 'support',
  ...overrides
});

const getHeaderActions = (user) => {
  const actions = [
    {
      href: user ? '/profile/wishlist' : '/auth/login',
      label: 'Обране',
      variant: 'light'
    },
    {
      href: user ? '/profile#basket' : '/auth/login',
      label: 'Кошик',
      variant: 'primary'
    }
  ];

  if (user) {
    actions.unshift({
      href: '/profile',
      label: 'Профіль',
      variant: 'light',
      ariaLabel: 'Перейти до профілю'
    });

    if (user.isAdmin) {
      actions.splice(1, 0, {
        href: '/admin',
        label: 'Адмін',
        variant: 'primary'
      });
    }
  } else {
    actions.unshift({
      href: '/auth/login',
      label: 'Вхід',
      variant: 'light'
    });
  }

  return actions;
};

const getSharedHeaderConfig = ({ user } = {}) =>
  createHeaderConfig({
    primaryNavId: 'primary-nav-list',
    primaryNav: HOME_PRIMARY_NAV,
    actions: getHeaderActions(user),
    search: {
      placeholder: 'Знайти',
      ariaLabel: 'Пошук товарів',
      buttonLabel: 'Пошук'
    },
    secondaryNavId: 'secondary-nav-list'
  });

const getSharedFooterConfig = () => createFooterConfig();

const getHomePageModel = ({ user } = {}) => ({
  pageTitle: 'Cyberstore - Смартфони та гаджети',
  headerConfig: getSharedHeaderConfig({ user }),
  footerConfig: createFooterConfig()
});

const getLoginPageModel = ({ user } = {}) => ({
  pageTitle: 'Вхід - Cyberstore',
  headerConfig: getSharedHeaderConfig({ user }),
  footerConfig: createFooterConfig({ id: 'support', supportColumnId: undefined })
});

const getRegisterPageModel = ({ user } = {}) => ({
  pageTitle: 'Реєстрація - Cyberstore',
  headerConfig: getSharedHeaderConfig({ user }),
  footerConfig: createFooterConfig({ id: 'support', supportColumnId: undefined })
});

const getProfilePageModel = ({ user } = {}) => ({
  pageTitle: 'Профіль - Cyberstore',
  headerConfig: getSharedHeaderConfig({ user }),
  footerConfig: createFooterConfig(),
  profile: {
    email: user?.email ?? ''
  }
});

module.exports = {
  getSharedHeaderConfig,
  getSharedFooterConfig,
  getHomePageModel,
  getLoginPageModel,
  getRegisterPageModel,
  getProfilePageModel
};
