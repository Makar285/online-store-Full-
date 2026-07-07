const Shop = require('../models/shop');
const Cart = require('../models/cart');
const helper = require('../helper');



module.exports.redirectCurrentUrl = (req, res, next) => {
  const value = req.body.idOrTitle;

  if(value === 'equal') {
    const {id} = req.body;
    
    res.redirect(`/shop/search/id=${id}`);
  } else if(value === 'title') {
    const { title: notTitle } = req.body;
    const title = notTitle.replaceAll(" ", "+");
    
    res.redirect(`/shop/search/title=${title}`);
  } else if(value === 'range') {
    const { id, more, equally } = req.body;

    console.log('conroller/shop.js/22', id, more, equally);

    res.redirect(`/shop/search/range/${id}?more=${more}&equally=${equally}`);
  };
};

module.exports.detailProductByTitle = (req, res, next) => {
  const isLoggedIn = req.session.isLoggedIn;
  const title = req.params.title;
  
  Shop.getProductByIdOrTitle('title', title)
    .then(currentProduct => {
      if(!currentProduct) {
        helper.renderPage404(res);
        return;
      };
      
      res.render('shop/detailProduct', { pageTitle: currentProduct.title, hasCSS: true, activeProducts: true, product: currentProduct, isLoggedIn });
    })
    .catch(err => {
      console.log('ERROR: ', err);
      const error = new Error(err);
      error.httpStatusCode = 500;
      return next(error);
    });
};

exports.detailProductById = (req, res, next) => {
  const isLoggedIn = req.session.isLoggedIn;
  const id = req.params.productId;
  
  Shop.getProductByIdOrTitle('id', id)
    .then(currentProduct => {
      if(!currentProduct) {
        helper.renderPage404(res);
        return;
      };

      const product = currentProduct.rows[0];
      console.log(product);
      
      res.render('shop/detailProduct', { pageTitle: product.title, hasCSS: true, activeProducts: true, product: product, isLoggedIn });
    })
    .catch(err => {
      console.log('ERROR: ', err);
      const error = new Error(err);
      error.httpStatusCode = 500;
      return next(error);
    });
};

module.exports.searchId = (req, res, next) => {
  const isLoggedIn = req.session.isLoggedIn;
  const id = req.params.productId;
  
  Shop.getProductByIdOrTitle('id', id)
    .then(notCurrentProduct => {
      const currentProduct = notCurrentProduct.rows[0];
      if(!currentProduct) {
        helper.renderPage404(res);
        return;
      };

      res.render('shop/product', { pageTitle: currentProduct.title, hasCSS: true, activeProducts: true, product: currentProduct, isLoggedIn });
    })
    .catch(err => {
      console.log('ERROR: ', err);
      const error = new Error(err);
      error.httpStatusCode = 500;
      return next(error);
    })
};

module.exports.searchTitle = (req, res, next) => {
  const isLoggedIn = req.session.isLoggedIn;
  const title = decodeURIComponent(req.params.title.replaceAll("+", " "));

  Shop.getProductByIdOrTitle('title', title)
    .then(notCurrentProduct => {
      const currentProduct = notCurrentProduct.rows[0];

      if(!currentProduct) {
        helper.renderPage404(res);
        return;
      };

      res.render('shop/product', { pageTitle: currentProduct.title, hasCSS: true, activeProducts: true, product: currentProduct, isLoggedIn });
    })
    .catch(err => {
      console.log('ERROR: ', err);
      const error = new Error(err);
      error.httpStatusCode = 500;
      return next(error);
    })
};

module.exports.idOrTitle = (req, res, next) => {
  const isLoggedIn = req.session.isLoggedIn;
  const idOrTitle = req.body.value;
  let hasId;
  let hasTitle;

  if(idOrTitle === 'id') {
    hasId = true;
  } else {
    hasTitle = true;
  };

  res.render('shop/main', { pageTitle: 'Choose what to search for', hasCSS: true, hasId, hasTitle, isLoggedIn });
};

module.exports.main = (req, res, next) => {
  console.log('rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr', req.session);

  const isLoggedIn = req.session.isLoggedIn;
  res.render('shop/idOrTitle', { pageTitle: "Id Or Title", hasCSS: true, activeShop: true, isLoggedIn });
};

exports.postAddToCart = (req, res, next) => {
  console.log(req.body, req.session);
  const { productId } = req.body;
  const { userId } = req.session;

  console.log(productId, userId);

  Cart.addProductToCart(productId, userId)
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

exports.renderAllProducts = (req, res, next) => {
  const { isLoggedIn } = req.session;
  const page = +req.query.page;

  if(!page) {
    return res.redirect('/shop/products?page=1');
  };

  let firstPage = false;
  let lastPage = false;
  let otherPage = false;
  let afterPage = false;
  let beforePage = false;
  let lastPageNumber;


  Shop.getCountProducts()
    .then(data => {
      const countProducts = data.rows[0].count;
      const countPage = Math.ceil(countProducts / helper.ITEMS_PER_PAGE);
      lastPageNumber = countPage;

      afterPage = page + 1;
      beforePage = page - 1;

      if(page === 1) {
        firstPage = true;
      } else if(page === countPage) {
        lastPage = true;
      } else {
        otherPage = true;
      };

      console.log(page === 1, page, countProducts, countPage, firstPage, lastPage, otherPage, afterPage, beforePage);

      return Shop.getAllProducts(page)
    })
    .then(data => {
      const products = data.rows;
      console.log(products);
      res.render('shop/products', { pageTitle: 'Products', products: products, lengthPositive: products.length > 0, activeProducts: true, hasCSS: true, isLoggedIn, page, firstPage, lastPage, otherPage, afterPage, beforePage, lastPageNumber, beforePageNotEqualOne: beforePage != 1, afterPageNotEqualLastPageNumber: afterPage != lastPageNumber, countPageNotEqual1: lastPageNumber != 1 });
    })
    .catch(err => {
      console.log('ERROR: ', err);
      const error = new Error(err);
      error.httpStatusCode = 500;
      return next(error);
    });
};

exports.equalOrRange = (req, res, next) => {
  const equalOrRange = req.body;
  console.log(equalOrRange);
  if(equalOrRange.equalOrRange === 'id') {
    res.redirect('/shop/id/equal');
  } else {
    res.redirect('/shop/id/range');
  };
};

exports.equalId = (req, res, next) => {
  const isLoggedIn = req.session.isLoggedIn;
  res.render('shop/id-id', { pageTitle: "Id", hasCSS: true, isLoggedIn });
};

exports.rangeId = (req, res, next) => {
  const isLoggedIn = req.session.isLoggedIn;
  res.render('shop/id-equal', { pageTitle: "Equal", hasCSS: true, isLoggedIn });
};

exports.searchIdRange = (req, res, next) => {
  const isLoggedIn = req.session.isLoggedIn;
  const id = req.params.productId;
  const {more, equally} = req.query;
  console.log('id:', id, 'more:', more, 'equally:', equally);

  Shop.getProductByIdOrTitle('range', id, more, equally)
    .then(notArrayCurrentProducts => {
      const arrayCurrentProducts = notArrayCurrentProducts.rows;

      console.log(`Search By Range id: ${id}, more: ${more}. equally: ${equally}, result:`, arrayCurrentProducts);
      res.render('shop/products', { pageTitle: "Products", lengthPositive: arrayCurrentProducts.length > 0, products: arrayCurrentProducts, hasCSS: true, activeProducts: true, isLoggedIn });
    })
    .catch(err => {
      console.log('ERROR: ', err);
      const error = new Error(err);
      error.httpStatusCode = 500;
      return next(error);
    });
  // ?more=isMore&equally=isEqually
};