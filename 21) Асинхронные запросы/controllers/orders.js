const Shop = require('../models/shop');
const Order = require('../models/orders');

const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');
const { rawListeners } = require('cluster');

exports.add = (req, res, next) => {
  const { userId } = req.session;

  const { product: arrayProduct, quantity: arrayQuantity } = req.body;
  const currentArrayObject = [];

  for (let i = 0; i < arrayQuantity.length; i++) {
    currentArrayObject.push({"productId": +arrayProduct[i], "quantity": +arrayQuantity[i]});
  };

  console.log(currentArrayObject);

  const currentArrayObject2 = currentArrayObject.map(item => ({ ...item }));

  let count = 0;

  for (let i = 0; i < currentArrayObject.length; i++) {
    Shop.getProductByIdOrTitle('id', currentArrayObject[i].productId)
      .then(data => {
        count++;
        if(count === currentArrayObject2.length) {
          final();
        };

        const product = data.rows[0];
        
        currentArrayObject2[i].title = product.title;
        return;
      })
      .catch(err => {
        const error = new Error(err);
        error.status = 500;
        next(error);
      });
  };

  function final() {
    Order.returnIdNewOrder(userId)
      .then(notId => {
        const idOrder = notId.rows[0].id;

        console.log(idOrder);

        for (let i = 0;i<currentArrayObject2.length;i++) {
          const { productId, quantity, title } = currentArrayObject2[i];
          
          Order.dataInTableOrderItems(idOrder, productId, quantity, title)
            .then(() => {
              return;
            })
            .catch(err => {
              const error = new Error(err);
              error.httpStatusCode = 500;
              next(error);
            });
        };

        res.redirect('/orders');
      })
      .catch(err => {
        const error = new Error(err);
        error.httpStatusCode = 500;
        next(error);
      });
  };
};

exports.getAllOrders = (req, res, next) => {
  const { userId, isLoggedIn } = req.session;

  Order.getAllOrdersByUserId(userId)
    .then(data => {
      const notProducts = data.rows;

      const orders = Object.values(notProducts.reduce((acc, item) => {
      // Если заказа с таким id ещё нет в аккумуляторе, создаем его
      if (!acc[item.id]) {
        acc[item.id] = { orderId: item.id, orders: [] };
      }

      // Ищем товар внутри текущего заказа
      const existingProduct = acc[item.id].orders.find(p => p.product_id === item.product_id);

      // Логика лимита (по вашему примеру берем максимум 2)
      const maxAllowedQuantity = 2; 

      if (existingProduct) {
        if (existingProduct.quantity < maxAllowedQuantity) {
          existingProduct.quantity += item.quantity;
          // Ограничиваем количество, если оно превысило максимум
          if (existingProduct.quantity > maxAllowedQuantity) {
            existingProduct.quantity = maxAllowedQuantity;
          }
        }
      } else {
        acc[item.id].orders.push({
          product_id: item.product_id,
          quantity: Math.min(item.quantity, maxAllowedQuantity),
          title: item.title
        });
      }

      return acc;
    }, {}))

    console.log(orders);

    Order.cleanCartByUserId(userId)
      .then(() => {
        res.render('orders/getAllOrders', { pageTitle: "Your Orders", activeOrders: true, orders, isLoggedIn, hasCSS: true, lengthPositive: orders.length>0 });
      })
      .catch(err => {
        const error = new Error(err);
        error.httpStatusCode = 500;
        next(error);
      });
  })
  .catch(err => {
    const error = new Error(err);
    error.status = 500;
    next(error);
  });
};

exports.getInvoice = (req, res, next) => {
  const { userId, isLoggedIn } = req.session;
  const { orderId } = req.params;

  Order.getById(orderId)
    .then(data => {
      const order = data.rows[0];
      Order.getProductOrderByOrderId(orderId)
        .then(data2 => {
          const products = data2.rows;
          console.log(products);


          console.log(order, req.session);

          if(!order) {
            const error = new Error('No Order Found.');
            error.httpStatusCode = 500;
            return next(error);
          };

          if(order.user_id != userId) {
            const error = new Error('Этот заказ принадлеит другому аккаунта а не вашему.');
            error.httpStatusCode = 500;
            return next(error);
          };

          const invoiceName = 'invoice-' + orderId + '.pdf';
          const invoicePath = path.join(__dirname, '..', 'data', 'invoices', invoiceName);

          const pdfDoc = new PDFDocument();
          res.setHeader('Content-Type', 'application/pdf');
          res.setHeader('Content-Disposition', 'inline; filename="' + invoiceName + '"');
          pdfDoc.pipe(fs.createWriteStream(invoicePath));
          pdfDoc.pipe(res);

          pdfDoc.fontSize(20).text('Invoice', {
            underline: true
          });
          pdfDoc.text('-----------------------------');
          let totalPrice = 0;
          products.forEach(el => {
            totalPrice += el.quantity * el.price;
            pdfDoc.text(`Title: ${el.title}, quantity: ${el.quantity}, price: ${el.price}`);
          });
          pdfDoc.text('---------');
          pdfDoc.text(`create at: ${products[0].create_at.toLocaleDateString('ru-RU')} ${products[0].create_at.toLocaleTimeString('ru-RU')}`);
          pdfDoc.text('---------');
          pdfDoc.fontSize(30).text(`Total Price: ${totalPrice}`)

          pdfDoc.end();

          // fs.readFile(invoicePath, (err, data) => {
          //   if(err) {
          //     err.httpStatusCode = 500;
          //     return next(err);
          //   };

          //   res.setHeader('Content-Type', 'application/pdf');
          //   res.setHeader('Content-Disposition', 'inline; filename="' + invoiceName + '"');
          //   res.send(data);
          // });

          // const file = fs.createReadStream(invoicePath);
          // file.pipe(res);
        })
        .catch(err => {
          err.httpStatusCode = 500;
          next(err);
        });
        })
};