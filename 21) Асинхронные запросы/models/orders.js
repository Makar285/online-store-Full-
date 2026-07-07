const pool = require('../util/db');

module.exports = class Order {
  static returnIdNewOrder(userId) {
    return pool.query(` INSERT INTO orders (USER_ID)
                        VALUES
                          ($1)
                        RETURNING id;`, [userId]);
  };

  static dataInTableOrderItems(orderId, productId, quantity, title) {
    return pool.query(` INSERT INTO order_items (order_id, product_id, quantity, title)
                        VALUES
                          ($1, $2, $3, $4);`, [orderId, productId, quantity, title]);
  };

  static getAllOrdersByUserId(userId) {
    return pool.query(` SELECT o.id, oi.product_id, oi.quantity, oi.title FROM orders o
                        INNER JOIN order_items oi ON o.id = oi.order_id
                        WHERE o.user_id = $1;`, [userId]);
  };

  static cleanCartByUserId(userId) {
    return pool.query(` DELETE FROM cart_items
                        WHERE user_id =  $1;`, [userId]);
  };

  static getById(orderId) {
    return pool.query(` SELECT * FROM orders
                        WHERE id = $1;`, [orderId]);
  };

  static getProductOrderByOrderId(orderId) {
    return pool.query(` SELECT * FROM orders o 
                        INNER JOIN order_items oi ON o.id = oi.order_id
                        WHERE o.id = $1;`, [orderId]);
  };
};