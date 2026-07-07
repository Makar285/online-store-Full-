const pool = require('../util/db');
const helper = require('../helper');


module.exports = class Shop {
  static getProductByIdOrTitle(idOrTitle, valueIdOrTitle, more=false, equally=false) {
    if(idOrTitle === 'id') {
      return pool.query('SELECT * FROM products p WHERE p.id = $1;', [valueIdOrTitle]);
    } else if(idOrTitle === 'title') {
      return pool.query('SELECT * FROM products p WHERE p.title = $1;', [valueIdOrTitle]);
    } else if(idOrTitle === 'range') {
      console.log('models/shop.js/29', more, equally);
      if(more === 'yes') {
        if(equally === 'yes') {
          return pool.query('SELECT * FROM products p WHERE id >= $1;', [valueIdOrTitle]);
        } else {
          return pool.query('SELECT * FROM products p WHERE id > $1;', [valueIdOrTitle]);
        };
      } else {
        if(equally === 'yes') {
          return pool.query('SELECT * FROM products p WHERE id <= $1;', [valueIdOrTitle]);
        } else {
          return pool.query('SELECT * FROM products p WHERE id < $1;', [valueIdOrTitle]);
        };
      };
    };
  };

  static getAllProducts(page=undefined) {
    if(page) {
      const limit = helper.ITEMS_PER_PAGE;
      const offset = (page - 1) * limit;
      console.log(page, limit, offset);
      return pool.query(` SELECT * FROM products p
                          ORDER BY p.id
                          LIMIT $1
                          OFFSET $2;`, [limit, offset]);
    } else {
      return pool.query(` SELECT * FROM products p
                          ORDER BY p.id;`);
    };
  };

  static getCountProducts() {
    return pool.query(` SELECT COUNT(*) FROM products;`);
  };
};