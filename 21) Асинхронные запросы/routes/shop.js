const express = require('express');
const router = express.Router();

const shopController = require('../controllers/shop');
const isAuth = require('../middleware/is-auth');


router.post('/product', (req, res, next) => {
  const param = req.body.param;
  if (/^\d+$/.test(param)) {
    console.log('id')
    shopController.detailProductById({ ...req, params: { productId: param } }, res, next);
  } else {
    console.log('title');
    shopController.detailProductByTitle({ ...req, params: { title: param } }, res, next);
  };
});

router.post('/add-to-cart', isAuth, shopController.postAddToCart);

router.get('/search/id=:productId', shopController.searchId);

router.get('/search/range/:productId', shopController.searchIdRange);

router.get('/search/title=:title', shopController.searchTitle);

router.post('/search', shopController.redirectCurrentUrl);

router.post('/idOrTitle', shopController.idOrTitle);

router.post('/equalOrRange', shopController.equalOrRange);

router.get('/id/equal', shopController.equalId);

router.get('/id/range', shopController.rangeId);

router.get('/products', shopController.renderAllProducts);

router.get('/', shopController.main);

module.exports = router;