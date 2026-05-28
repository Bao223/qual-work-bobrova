const viewCounts = new Map();

const trackProductView = (productId) => {
  if (!productId) {
    return;
  }

  viewCounts.set(productId, (viewCounts.get(productId) || 0) + 1);
};

const getProductViewCounts = () =>
  Array.from(viewCounts.entries()).map(([productId, views]) => ({
    productId,
    views
  }));

module.exports = {
  getProductViewCounts,
  trackProductView
};
