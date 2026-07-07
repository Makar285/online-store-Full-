const express = require('express');
const router = express.Router();


const cartConroller = require('../controllers/cart');
const isAuth = require('../middleware/is-auth');


router.post('/one-delete-product/', isAuth, cartConroller.deleteOneProductToCartById);

router.post('/all-delete-product/', isAuth, cartConroller.deleteAllProductToCartById);

router.get('/delete', isAuth, cartConroller.deleteAllProductToCart);

router.get('/', isAuth, cartConroller.cart);

module.exports = router;