const express = require('express');

const { requireAuth } = require('../middleware/auth');
const profileController = require('../controllers/profile-controller');
const basketController = require('../controllers/basket-controller');

const router = express.Router();

router.get('/', requireAuth, profileController.renderProfilePage);
router.get('/wishlist', requireAuth, profileController.renderWishlistPage);
router.post('/wishlist/items', requireAuth, profileController.addWishlistItem);
router.post('/wishlist/items/:itemId/delete', requireAuth, profileController.removeWishlistItem);
router.post('/basket/items', requireAuth, basketController.addItem);
router.post('/basket/items/:itemId/delete', requireAuth, basketController.removeItem);
router.post('/checkout', requireAuth, basketController.checkout);

module.exports = router;
