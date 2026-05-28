const buildOrderConfirmation = ({ order, user, paymentMethod, deliveryMethod }) => ({
  to: user?.email,
  subject: `Підтвердження замовлення ${order.id.slice(0, 8)}`,
  preview: [
    `Замовлення ${order.id.slice(0, 8)} створено.`,
    `Статус: ${order.status}.`,
    `Оплата: ${paymentMethod?.name || 'не обрано'}.`,
    `Доставка: ${deliveryMethod?.name || 'не обрано'}.`
  ].join(' ')
});

const sendOrderConfirmation = async (payload) => {
  const confirmation = buildOrderConfirmation(payload);

  return {
    ...confirmation,
    status: confirmation.to ? 'queued' : 'skipped'
  };
};

module.exports = {
  sendOrderConfirmation
};
