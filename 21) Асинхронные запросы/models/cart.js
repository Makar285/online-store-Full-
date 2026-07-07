const Shop = require('./shop');
const User = require('./user');
const pool = require('../util/db');


module.exports = class Cart {
  static addProductToCart(productId, userId) {
    const currentArray = [+productId, +userId];

    return pool.query(` SELECT quantity FROM cart_items
                        WHERE product_id = $1 AND user_id = $2`, currentArray)
      .then(result => {
        console.log(result, currentArray);
        console.log('pppppppppppppppppppppppppppp', result?.rows[0]?.quantity);
        if(!(result?.rows[0]?.quantity)) {
          console.log(';;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;');
          return pool.query(` INSERT INTO cart_items (product_id, user_id, quantity)
                              VALUES
                                ($1, $2, 1)`, currentArray);
        } else {
          return pool.query(` UPDATE cart_items
                      SET quantity = $1
                      WHERE product_id = $2 AND user_id = $3`, [result?.rows[0].quantity+1, ...currentArray]);
        };
      })
      .catch(err => {
        console.log(err);
      });
  };

  static deleteOneProductToCartById(productId, userId) {
    const currentArray = [productId, userId];

    return pool.query(` SELECT quantity FROM cart_items
                        WHERE product_id = $1 AND user_id = $2`, currentArray)
      .then(result => {
        if(result?.rows[0]?.quantity == 1) {
          return pool.query(` DELETE FROM cart_items
                              WHERE product_id = $1 AND user_id = $2`, currentArray);
        } else {
          return pool.query(` UPDATE cart_items
                      SET quantity = $1
                      WHERE product_id = $2 AND user_id = $3`, [result?.rows[0].quantity-1, ...currentArray]);
        };
      })
      .catch(err => {
        console.log(err);
      });
  };

  static deleteAllProductToCartById(productId, userId) {
    return pool.query(` DELETE FROM cart_items
                        WHERE product_id = $1 AND user_id = $2;`, [productId, userId]);
  };

  static deleteAllProductToCart(userId) {
    return pool.query(` DELETE FROM cart_items
                        WHERE user_id = $1`, [userId]); // удалить все строки из таблицы cart или можно написать DELETE FROM cart WHERE 1 = 1; что бы для каждой строки условие WHERE было истино
  };

  static getAllProductToCart(userId) {
    return pool.query(` SELECT p.id, p.title, p.description, p.price, p.imageurl, ci.quantity
                        FROM cart_items ci
                        INNER JOIN products p ON ci.product_id = p.id
                        WHERE ci.user_id = $1
                        ORDER BY p.id;`, [userId]);
  };

  static getTotalPrice(userId) {
    return pool.query(` SELECT SUM(ci.quantity * p.price)
                        FROM cart_items ci
                        INNER JOIN products p ON ci.product_id = p.id
                        WHERE ci.user_id = $1;`, [userId]);
  };
};