const express = require('express');
const router = express.Router();

const { body } = require('express-validator');


const adminController = require('../controllers/admin');
const isAuth = require('../middleware/is-auth');

const helper = require('../helper');
const upload = helper.upload();

router.get('/products', isAuth, adminController.getAllAdminProducts);

router.post("/editProduct", isAuth, adminController.postEditProduct);

router.post('/saveEdit',
  isAuth,
  upload.single('newImage'), // говорит Node что значение из инпута отправленое post запросом на /saveEdit будет файлом, что бы принимать несколько файлов есть другая функция, тут будет происходить действия написаные в helper.upload, Node проверит проходит ли полученынй файл проверку fileFilter если да то сгенерирует название файла и сохранит его на сервере в указаной папке если нет то файл не сохраняется на сервере и код идет дальше
  body('newTitle')
    .trim()
    .isLength({ min: 1 })
    .withMessage('Название товара должно состоять минимум из одного символа.'),
  body('newDescription')
  .trim()
  .isLength({ min: 1 })
  .withMessage('Описание товара должно состоять минимум из одного символа.'),
  body("newPrice")
  .trim()
  .isFloat({ min: 0, max: 999999999.99})
  .withMessage('Цена товара должна быть в диапазоне от 0 до 999999999.99.'),
  adminController.saveEdit
);

router.delete('/product/:idDeleteProduct', isAuth, adminController.deleteProduct);

router.get('/addProduct', isAuth, adminController.getAddProduct);

router.post('/addProduct',
  isAuth,
  upload.single('image'),
  body('title')
    .trim()
    .isLength({ min: 1 })
    .withMessage('Название товара должно состоять минимум из одного символа'),
  body('description')
    .trim()
    .isLength({ min: 1 })
    .withMessage('Описание товара должно состоять минимум из одного символа'),
  body("price")
    .trim()
    .isFloat({ min: 0, max: 999999999.99})
    .withMessage('Цена товара должна быть в диапазоне от 0 до 999999999.99.'),
  adminController.postAddProduct
);


module.exports = router;


















// const express = require('express');
// const router = express.Router();

// const { body } = require('express-validator');


// const adminController = require('../controllers/admin');
// const isAuth = require('../middleware/is-auth');

// const multer = require('multer');

// const fileStorage = multer.diskStorage({
//   destination: (req, file, cb) => {
//     console.log(1);
//     cb(null, 'images');
//   },
//   filename: (req, file, cb) => {
//     console.log(2);
//     // Исправляем кракозябры: переводим строку из ISO-8859-1 обратно в читаемый UTF-8
//     const correctedName = Buffer.from((file.originalname || ''), 'latin1').toString('utf-8');
//     const currentFullName = Date.now()+ '-' + correctedName;

//     console.log('filename: ', file);

//     // Формируем имя файла
//     cb(null, currentFullName);
//   }
// });

// const fileFilter = (req, file, cb) => {
//   console.log(3, file, file.mimetype == 'image/png' || file.mimetype == 'image/jpeg');
//   if(file.mimetype == 'image/png' || file.mimetype == 'image/jpeg') {
//     cb(null, true);
//   } else {
//     cb(null, false);
//   };
// };

// const upload = multer({ storage: fileStorage, fileFilter: fileFilter });