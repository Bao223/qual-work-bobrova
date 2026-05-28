const { models: db } = require('../db');
const { AddressType, OrderStatus, PaymentStatus, ShipmentStatus } = require('../models/shared/enums');
const { sendOrderConfirmation } = require('../services/notification-service');

const findOrCreateBasket = async (userId) => {
  const [basket] = await db.Basket.findOrCreate({
    where: { user_id: userId },
    defaults: { user_id: userId }
  });

  return basket;
};

const getVariantWithProduct = (variantId) =>
  db.ProductVariant.findByPk(variantId, {
    include: [{ model: db.Product, as: 'product' }]
  });

const ensureCheckoutOptions = async () => {
  const [courierDelivery] = await db.DeliveryMethod.findOrCreate({
    where: { code: 'courier' },
    defaults: {
      name: 'Курʼєрська доставка',
      code: 'courier',
      basePrice: 149,
      isActive: true
    }
  });

  const [onlinePayment] = await db.PaymentMethod.findOrCreate({
    where: { code: 'online-card' },
    defaults: {
      name: 'Онлайн-оплата карткою',
      code: 'online-card',
      isOnline: true,
      isActive: true
    }
  });

  return { courierDelivery, onlinePayment };
};

const addItem = async (req, res, next) => {
  try {
    const { variantId, quantity = '1' } = req.body;
    const parsedQuantity = Math.max(1, Number.parseInt(quantity, 10) || 1);
    const variant = await getVariantWithProduct(variantId);

    if (!variant) {
      res.redirect('/profile?error=' + encodeURIComponent('Варіант товару не знайдено.'));
      return;
    }

    const basket = await findOrCreateBasket(req.user.id);
    const unitPrice = Number(variant.discountPrice ?? variant.price ?? 0);
    const name = variant.product?.name ?? variant.sku;

    const [item, created] = await db.BasketItem.findOrCreate({
      where: {
        basket_id: basket.id,
        product_variant_id: variant.id
      },
      defaults: {
        basket_id: basket.id,
        product_variant_id: variant.id,
        name,
        quantity: parsedQuantity,
        unitPrice,
        lineTotal: unitPrice * parsedQuantity
      }
    });

    if (!created) {
      const nextQuantity = item.quantity + parsedQuantity;
      await item.update({
        quantity: nextQuantity,
        unitPrice,
        lineTotal: unitPrice * nextQuantity
      });
    }

    const redirectTo = req.body.redirectTo || '/profile';
    res.redirect(redirectTo + (redirectTo.includes('?') ? '&' : '?') + 'message=' + encodeURIComponent('Товар додано до кошика.'));
  } catch (error) {
    next(error);
  }
};

const removeItem = async (req, res, next) => {
  try {
    const item = await db.BasketItem.findByPk(req.params.itemId, {
      include: [{ model: db.Basket, as: 'basket' }]
    });

    if (item?.basket?.user_id === req.user.id) {
      await item.destroy();
    }

    res.redirect('/profile?message=' + encodeURIComponent('Позицію кошика видалено.'));
  } catch (error) {
    next(error);
  }
};

const checkout = async (req, res, next) => {
  try {
    const { courierDelivery, onlinePayment } = await ensureCheckoutOptions();
    const deliveryMethod =
      (req.body.deliveryMethodId && (await db.DeliveryMethod.findByPk(req.body.deliveryMethodId))) ||
      courierDelivery;
    const paymentMethod =
      (req.body.paymentMethodId && (await db.PaymentMethod.findByPk(req.body.paymentMethodId))) ||
      onlinePayment;
    const city = req.body.city?.trim();
    const street = req.body.street?.trim();

    if (!city || !street) {
      res.redirect('/profile?error=' + encodeURIComponent('Вкажіть місто та адресу доставки.'));
      return;
    }

    const basket = await db.Basket.findOne({
      where: { user_id: req.user.id },
      include: [
        {
          model: db.BasketItem,
          as: 'items',
          include: [{ model: db.ProductVariant, as: 'productVariant' }]
        }
      ]
    });

    if (!basket || !basket.items?.length) {
      res.redirect('/profile?error=' + encodeURIComponent('Кошик порожній.'));
      return;
    }

    const subtotal = basket.items.reduce((sum, item) => sum + Number(item.lineTotal ?? 0), 0);
    const deliveryFee = Number(deliveryMethod.basePrice ?? 0);
    const grandTotal = subtotal + deliveryFee;
    const address = await db.Address.create({
      type: AddressType.SHIPPING,
      city,
      region: req.body.region?.trim() || null,
      street,
      postalCode: req.body.postalCode?.trim() || null,
      isDefault: false
    });
    const order = await db.Order.create({
      user_id: req.user.id,
      status: paymentMethod.isOnline ? OrderStatus.PAID : OrderStatus.PENDING_PAYMENT,
      delivery_address_id: address.id,
      payment_method_id: paymentMethod.id,
      subtotal,
      discountTotal: 0,
      deliveryFee,
      grandTotal
    });

    for (const item of basket.items) {
      await db.OrderItem.create({
        order_id: order.id,
        product_variant_id: item.productVariant?.id,
        name: item.name,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        lineTotal: item.lineTotal
      });
    }

    await db.Shipment.create({
      order_id: order.id,
      delivery_method_id: deliveryMethod.id,
      trackingNumber: `CS-${order.id.slice(0, 8).toUpperCase()}`,
      status: ShipmentStatus.PENDING
    });

    await db.PaymentTransaction.create({
      order_id: order.id,
      payment_method_id: paymentMethod.id,
      amount: grandTotal,
      currency: 'UAH',
      gateway: paymentMethod.isOnline ? 'demo-online-gateway' : 'cash-on-delivery',
      gatewayTxnId: paymentMethod.isOnline ? `demo-${Date.now()}` : null,
      status: paymentMethod.isOnline ? PaymentStatus.AUTHORIZED : PaymentStatus.INITIATED
    });

    const emailConfirmation = await sendOrderConfirmation({
      order,
      user: req.user,
      paymentMethod,
      deliveryMethod
    });

    await db.BasketAudit.create({
      basket_id: basket.id,
      snapshotJson: JSON.stringify(basket.get({ plain: true }))
    });
    await db.BasketItem.destroy({ where: { basket_id: basket.id } });

    const message =
      emailConfirmation.status === 'queued'
        ? 'Замовлення створено, онлайн-оплату зареєстровано, підтвердження підготовлено до email.'
        : 'Замовлення створено, онлайн-оплату зареєстровано.';
    res.redirect('/profile?message=' + encodeURIComponent(message));
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addItem,
  checkout,
  removeItem
};
