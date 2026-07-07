const express = require('express');
const Router = express.Router();

const orderConroller = require('../controllers/orders');
const isAuth = require('../middleware/is-auth');

Router.post('/add', 
  isAuth,
  orderConroller.add
);

Router.get('/:orderId',
  isAuth,
  orderConroller.getInvoice
);

Router.get('/',
  isAuth,
  orderConroller.getAllOrders
);

Router.use((req, res) => {
  res.redirect('/shop');
});

module.exports = Router;