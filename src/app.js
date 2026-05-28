const path = require('path');

const express = require('express');

const healthRouter = require('./routes/health');
const catalogRouter = require('./routes/catalog');
const authRouter = require('./routes/auth');
const adminRouter = require('./routes/admin');
const { getHomePageModel, getSharedHeaderConfig, getSharedFooterConfig } = require('./view-models/pages');
const { attachUser } = require('./middleware/auth');
const { getPersonalRecommendations } = require('./services/recommendation-service');

const app = express();

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/img', express.static(path.join(__dirname, 'img')));
app.use(attachUser);
app.use((req, res, next) => {
  res.locals.headerConfig = getSharedHeaderConfig({ user: req.user });
  res.locals.footerConfig = getSharedFooterConfig();
  next();
});

app.get('/', async (req, res) => {
  const { pageTitle, headerConfig, footerConfig } = getHomePageModel({
    user: req.user
  });

  let products = [];
  let recommendations = { strategy: 'popular', reason: '', products: [] };

  try {
    const { models: db } = require('./db');
    const includeAssociations = [
      { model: db.Category, as: 'category' },
      { model: db.Brand, as: 'brand' },
      { model: db.ProductVariant, as: 'variants' },
      { model: db.ProductImage, as: 'images' },
      { model: db.Specification, as: 'specifications' },
      { model: db.Review, as: 'reviews' }
    ];

    const records = await db.Product.findAll({ include: includeAssociations });
    products = records.map((product) => product.get({ plain: true }));
    recommendations = await getPersonalRecommendations({
      userId: req.user?.id,
      limit: 3
    });
  } catch (error) {
    console.warn('Failed to preload products for home page:', error);
  }

  res.render('home', {
    pageTitle,
    headerConfig,
    footerConfig,
    products,
    recommendations
  });
});

const infoPages = new Map([
  ['delivery', {
    title: 'Доставка замовлень',
    sections: [
      {
        title: 'Нова Пошта',
        paragraphs: ['Термін доставки: 2-3 дні.'],
        listTitle: 'Доставка:',
        items: ['Відділення', 'Поштомати', 'Кур’єром']
      },
      {
        title: 'Meest Пошта',
        paragraphs: ['Термін доставки: 2-3 дні.'],
        listTitle: 'Доставка:',
        items: ['Відділення', 'Поштомати']
      },
      {
        title: 'Укрпошта',
        paragraphs: ['Термін доставки: 2-3 дні.'],
        listTitle: 'Доставка:',
        items: ['Відділення']
      }
    ],
    noteTitle: 'Додаткова інформація',
    notes: [
      'Орієнтовні терміни доставки 2-3 дні. Більш точні терміни відправки зазначені в картці товару.',
      'Замовлення з доставкою у поштомат відвантажуємо при сплаті карткою на сайті.',
      'Сума доставки залежить від тарифів обраного вами перевізника.',
      'Безкоштовна доставка при оформленні замовлення на суму від 2000 грн.'
    ]
  }],
  ['payment', {
    title: 'Оплата замовлень',
    sections: [
      {
        title: '1. Карткою на сайті',
        paragraphs: ['Оплата за допомогою платіжних карт:'],
        items: [
          'Під час оформлення замовлення на сайті вам буде запропоновано зробити вибір способу оплати.',
          'У графі "Оплата" потрібно вибрати "Карткою на сайті".',
          'Після цього ви будете переадресовані на сторінку системи безпечних платежів банку, де потрібно підтвердити оплату.',
          'Оплата замовлення онлайн банківською карткою Visa або MasterCard.'
        ]
      },
      {
        title: '2. При отриманні (картка або готівка)',
        paragraphs: ['Оплата при отриманні замовлення можлива:'],
        items: [
          'При доставці кур’єром Нової Пошти або до відділень чи поштоматів Нової Пошти.',
          'Вам буде запропоновано оплатити через термінал, додаток НоваПей або готівкою.'
        ]
      },
      {
        title: '3. Розрахунковий рахунок (оплата для юридичних осіб)',
        paragraphs: ['Оплата безготівковим розрахунком:'],
        items: [
          'Після оформлення замовлення менеджер підтвердить його та надішле рахунок-фактуру електронною поштою.',
          'Ви зможете оплатити рахунок у касі будь-якого банку або з розрахункового рахунку вашої компанії.',
          'Для юридичних осіб надається повний пакет необхідних документів.',
          'У рахунку, який ви отримаєте, будуть зазначені терміни оплати.',
          'У разі несплати замовлення скасовується автоматично.'
        ]
      }
    ]
  }],
  ['returns', {
    title: 'Повернення та гарантія',
    sections: [
      {
        title: 'Умови повернення товару',
        items: [
          'Повернути або обміняти товар можна протягом 14 днів після отримання замовлення.',
          'Напишіть запит на пошту Cyberstore@gmail.com.',
          'У запиті вкажіть номер замовлення або номер телефону.',
          'Вкажіть товар(и), які повертаєте, та причину повернення.',
          'Додайте фото дефектів, якщо вони є.',
          'Чекайте на відповідь протягом 3 робочих днів (пн-пт з 10:00 до 22:00).'
        ]
      },
      {
        title: 'Щоб повернути товар, переконайтеся, що:',
        items: [
          'Товар та упаковка не пошкоджені, всі ярлики та етикетки на місці.',
          'Товар не був у користуванні: відсутні будь-які сліди використання.',
          'Замовлений товар підлягає поверненню та обміну.'
        ]
      }
    ]
  }]
]);

const underConstructionPages = new Map([
  ['contacts', 'Контакти']
]);

app.get('/pages/:slug', (req, res, next) => {
  const page = infoPages.get(req.params.slug);

  if (page) {
    res.render('under-construction', {
      pageTitle: `${page.title} - Cyberstore`,
      headerConfig: res.locals.headerConfig,
      footerConfig: res.locals.footerConfig,
      title: page.title,
      sections: page.sections,
      noteTitle: page.noteTitle,
      notes: page.notes
    });
    return;
  }

  const title = underConstructionPages.get(req.params.slug);

  if (!title) {
    next();
    return;
  }

  res.render('under-construction', {
    pageTitle: `${title} - Cyberstore`,
    headerConfig: res.locals.headerConfig,
    footerConfig: res.locals.footerConfig,
    title,
    message: 'Сторінка в розробці. Основний сценарій магазину вже доступний у каталозі та кабінеті покупця.'
  });
});

app.use('/health', healthRouter);
app.use('/catalog', catalogRouter);
app.use('/auth', authRouter);
app.use('/profile', require('./routes/profile'));
app.use('/admin', adminRouter);

module.exports = app;
