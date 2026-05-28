const express = require('express');

const catalogController = require('../controllers/catalog-controller');

const router = express.Router();

router.get('/categories', catalogController.getCategories);
router.get('/products', catalogController.getProducts);
router.get('/recommendations', catalogController.getRecommendations);
router.get('/products/:productId', catalogController.getProductById);
router.get('/product/:productId', catalogController.renderProductPage);

module.exports = router;
