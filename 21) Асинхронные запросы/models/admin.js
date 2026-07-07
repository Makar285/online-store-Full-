const pool = require('../util/db');
const helper = require('../helper');

module.exports = class Admin {
  static addProduct(title, description, price, userId, imageUrl) {
    return pool.query(` INSERT INTO products (title, description, price, idUserCreateProduct, imageUrl)
                        VALUES
                          ($1, $2, $3, $4, $5)`, [title, description, price, userId, imageUrl]);
  };

  static editProduct(productId, newTitle, newDescription, newPrice, imageUrl, sendFile) {
    console.log('productId, newTitle, newDescription, newPrice, imageUrl', productId, newTitle, newDescription, newPrice, imageUrl);
    if(sendFile) {
      return pool.query(` UPDATE products
                          SET title = $1, description = $2, price = $3, imageUrl = $4
                          WHERE id = $5;`, [newTitle, newDescription, newPrice, imageUrl, productId]);
    } else {
      return pool.query(` UPDATE products
                          SET title = $1, description = $2, price = $3
                          WHERE id = $4;`, [newTitle, newDescription, newPrice, productId]);
    }
  };

  static deleteProduct(productId, userId) {
    return pool.query(` DELETE FROM products
                        WHERE id = $1 AND idUserCreateProduct = $2;`, [productId, userId]);
  };

  static getAllAdminProducts(userId, page=undefined) {
    if(page) {
      const limit = helper.ITEMS_PER_PAGE;
      const offset = (page - 1) * limit;
      
      return pool.query(` SELECT *
                          FROM products
                          WHERE idUserCreateProduct = $1
                          ORDER BY id
                          OFFSET $2
                          LIMIT $3`, [userId, offset, limit]);
    } else {
      return pool.query(` SELECT *
                          FROM products
                          WHERE idUserCreateProduct = $1;`, [userId]);
    };
  };

  static getCountAdminProducts(userId) {
    return pool.query(` SELECT COUNT(*) FROM products
                        WHERE idusercreateproduct = $1;`, [userId]);
  };
};