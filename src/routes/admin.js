const express = require('express');

const adminController = require('../controllers/admin-controller');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth, requireAdmin);

router.get('/', adminController.renderAdminPage);
router.post('/categories', adminController.createCategory);
router.post('/categories/:categoryId/update', adminController.updateCategory);
router.post('/categories/:categoryId/delete', adminController.deleteCategory);
router.post('/products', adminController.createProduct);
router.post('/products/:productId/update', adminController.updateProduct);
router.post('/products/:productId/specifications', adminController.updateProductSpecifications);
router.post('/products/:productId/delete', adminController.deleteProduct);
router.post('/orders/:orderId/status', adminController.updateOrderStatus);
router.post('/orders/:orderId/delete', adminController.deleteOrder);
router.post('/baskets/items/:itemId/delete', adminController.deleteBasketItem);
router.post('/users/:userId/grant-admin', adminController.grantAdmin);
router.post('/users/:userId/revoke-admin', adminController.revokeAdmin);

module.exports = router;
