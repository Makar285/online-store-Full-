const Shop = require('../models/shop');
const Cart = require('../models/cart');


exports.cart = (req, res, next) => {
  const { isLoggedIn, userId } = req.session;

  Cart.getAllProductToCart(userId)
    .then(data => {
      const products = data.rows;

      Cart.getTotalPrice(userId)
        .then(notTotalPrice => {
          console.log('uuuuuuuuuuuuuuuuuuuuuuuuuu', notTotalPrice)
          const totalPrice = notTotalPrice.rows[0].sum;

          console.log('conrollers/cart.js/11', products, totalPrice);
          
          res.render('shop/cart', { pageTitle: 'Cart', totalPrice, products, lengthPositive: products.length > 0, hasCSS: true, activeCart: true, isLoggedIn });
        })
        .catch(err => {
          console.log('ERROR: ', err);
          const error = new Error(err);
          error.httpStatusCode = 500;
          return next(error);
        });
    })
    .catch(err => {
      console.log('ERROR: ', err);
      const error = new Error(err);
      error.httpStatusCode = 500;
      return next(error);
    });
};

exports.deleteOneProductToCartById = (req, res, next) => {
  const productId = req.body.productId;
  const { userId } = req.session;


  console.log('conrollers/cart.js/39', productId);
  Cart.deleteOneProductToCartById(productId, userId)
    .then(() => {
      res.redirect('/shop/cart')
    })
    .catch(err => {
      console.log('ERROR: ', err);
      const error = new Error(err);
      error.httpStatusCode = 500;
      return next(error);
    });
};

exports.deleteAllProductToCartById = (req, res, next) => {
  const productId = req.body.productId;
  const { userId } = req.session;
  console.log(productId, userId);

  Cart.deleteAllProductToCartById(productId, userId)
    .then(() => {
      res.redirect('/shop/cart');
    })
    .catch(err => {
      console.log('ERROR: ', err);
      const error = new Error(err);
      error.httpStatusCode = 500;
      return next(error);
    });
};

exports.deleteAllProductToCart = (req, res, next) => {
  const { userId } = req.session;

  Cart.deleteAllProductToCart(userId)
    .then(() => {
      res.redirect('/shop/cart');
    })
    .catch(err => {
      console.log('ERROR: ', err);
      const error = new Error(err);
      error.httpStatusCode = 500;
      return next(error);
    });
};