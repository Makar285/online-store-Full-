const Shop = require('../models/shop');
const Admin = require('../models/admin');
const pool = require('../util/db');
const path = require('path');
const fileHelper = require('../util/file');
const helper = require('../helper');


const { validationResult } = require('express-validator');


module.exports.getAllAdminProducts = (req, res, next) => {
  const { isLoggedIn } = req.session;
  const userId = +req.session.userId;

  const page = +req.query.page;

  if(!page) {
    return res.redirect('/admin/products?page=1');
  };

  let firstPage = false;
  let lastPage = false;
  let otherPage = false;
  let afterPage = false;
  let beforePage = false;
  let lastPageNumber;

  Admin.getCountAdminProducts(userId)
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

      return Admin.getAllAdminProducts(userId, page)
    })
    .then(data => {
      const products = data.rows;
      console.log(products);
      res.render('admin/products', { pageTitle: "Admin Products", products, lengthPositive: products.length > 0, hasCSS: true, isLoggedIn, activeAdminProducts: true, page, firstPage, lastPage, otherPage, afterPage, beforePage, lastPageNumber, beforePageNotEqualOne: beforePage != 1, afterPageNotEqualLastPageNumber: afterPage != lastPageNumber, countPageNotEqual1: lastPageNumber != 1 });
    })
    .catch(err => {
      console.log('ERROR: ', err);
      const error = new Error(err);
      error.httpStatusCode = 500;
      return next(error);
    });
};

module.exports.postEditProduct = (req, res, next) => {
  const isLoggedIn = req.session.isLoggedIn;
  const { productId } = req.body;
  
  Shop.getProductByIdOrTitle('id', productId)
  .then(data => {
      const product = data.rows[0];

      console.log(product)
      
      if(product.idusercreateproduct != req.session.userId) {
        res.redirect('/shop');
        return;
      };

      res.render('admin/editProduct', { pageTitle: "Edit Product", product,  hasCSS: true, isLoggedIn, errorTitle: false, errorDescription: false, errorPrice: false });
    })
    .catch(err => {
      console.log('ERROR: ', err);

      const error = new Error(err);
      error.httpStatusCode = 500;
      return next(error);
    });
};

exports.saveEdit = (req, res, next) => {
  const { isLoggedIn } = req.session;
  const { productId, newTitle, newDescription, newPrice, oldImageUrl } = req.body;
  const image = req.file;

  let imageUrl = 'все равно что тут будет потому что если эта строка передастся в models/admin то sendFile будет false и в бд будет отправлен запрос в котором нету этой строки а если sendFile будет true то вместо этой строки в imageUrl будет значение полученой из image.path';
  let sendFile = false;
  if(image) {
    console.log(image.path);
    fileHelper.deleteFile(oldImageUrl);
    sendFile = true;
    imageUrl = image.path;
  };


  console.log('imageurl, ', image, imageUrl, sendFile, oldImageUrl);


  const errors = validationResult(req);
  
  if(!errors.isEmpty()) {
    console.log('ijijjiojiojfiojsdoifjisodjfiosdjfiosjdfiojsdiofjosdjfos', errors);
    let errorTitle = errorDescription = errorPrice = false;

    for (const err of errors.array()) {
      console.log(err);
      if(err.path === 'newTitle') errorTitle = true;
      else if(err.path === 'newDescription') errorDescription = true;
      else if(err.path === 'newPrice') errorPrice = true;
    };

    console.log(errorTitle, errorDescription, errorPrice);

    return res.render('admin/saveEdit', { pageTitle: "Edit Product",  hasCSS: true, isLoggedIn, errorTitle, errorDescription, errorPrice, productId, newTitle, newDescription, newPrice, hasError: (errors.array().length > 0)?(true):(false), arrayErrors: errors.array() });
  };

  Admin.editProduct(productId, newTitle, newDescription, newPrice, imageUrl, sendFile)
    .then(() => {
      res.redirect('/admin/products');
    })
    .catch(err => {
      console.log('ERROR: ', err);

      const error = new Error(err);
      error.httpStatusCode = 500;
      return next(error);
    });
};

exports.deleteProduct = (req, res, next) => {
  const { isLoggedIn, userId } = req.session;
  const { idDeleteProduct } = req.params;

  console.log(idDeleteProduct);

  Shop.getProductByIdOrTitle('id', idDeleteProduct)
    .then(data => {
      const product = data.rows[0];
      if(!product) {
        return neext(new Error('Товар не найден'));
      };
      
      fileHelper.deleteFile(product.imageurl);

      return Admin.deleteProduct(idDeleteProduct, userId)
    })
    .then(() => {
      res.status(200).json({"message": "Success!"});
    })
    .catch(err => {
      res.status(500).json({"message": "Deleting product failed."});
    });
};

exports.getAddProduct = (req, res, next) => {
  const isLoggedIn = req.session.isLoggedIn;

  let errorTitle = errorDescription = errorPrice = true;

  res.render('admin/addProduct', { pageTitle: "Add Product", hasCSS: true, activeAddProduct: true, isLoggedIn, errorTitle, errorDescription, errorPrice });
};

exports.postAddProduct = (req, res, next) => {
  const { isLoggedIn, userId } = req.session;
  const { title, description } = req.body;
  const price = +req.body.price;
  const image = req.file;
  
  let imageUrl = 'все равно что тут будет потому что если эта строка передастся в models/admin sendFile будет false и в бд будет отправлен запрос в котором нету этой строки а если sendFile будет true то вместо этой строки в imageUrl будет значение полученой из image.path';
  let sendFile = false;
  if(image) {
    sendFile = true;
    imageUrl = image.path;
  };

  console.log('imageurl, ', image, imageUrl, sendFile);

  // Если файл не был загружен рендерить эту же страницу со своей кастомной ошибкой
  if(!sendFile) {
    return res.status(422).render('admin/addProduct', { pageTitle: "Add Product", hasCSS: true, activeAddProduct: true, isLoggedIn, title, description, price, hasMyError: true, myError: 'Вы не добавили изображение или поставили не изображение а другой файл, проверьте' }); // можно написать hasError: (errors.array().length > 0)?(true):(false) но так как если код дошел именно в это значит error не пустой а значит есть ошибки и нету смылс проверять на их наличие еще раз
  };

  const errors = validationResult(req);
  if(!errors.isEmpty()) {
    console.log(errors);
    let errorTitle = errorDescription = errorPrice = false;

    for (const err of errors.array()) {
      if(err.path === 'title') errorTitle = true;
      else if(err.path === 'description') errorDescription = true;
      else if(err.path === 'price') errorPrice = true;
    };

    return res.status(422).render('admin/addProduct', { pageTitle: "Add Product", hasCSS: true, activeAddProduct: true, isLoggedIn, errorTitle, errorDescription, errorPrice, title, description, price, hasError: true, arrayErrors: errors.array() }); // можно написать hasError: (errors.array().length > 0)?(true):(false) но так как если код дошел именно в это значит error не пустой а значит есть ошибки и нету смылс проверять на их наличие еще раз
  };

  Admin.addProduct(title, description, price, userId, imageUrl)
    .then(() => {
      console.log("res.redirect('/admin/products');");
      res.redirect('/admin/products');
    })
    .catch(err => {
      console.log(err);

      const error = new Error(err);
      error.statusCode = 500;
      return next(error);
    });
};
