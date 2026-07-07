const express = require('express');
const router = express.Router();


const { check, body } = require('express-validator');


const authContoller = require('../controllers/auth');
const isAuth = require('../middleware/is-auth');
const isNotAuth = require('../middleware/is-not-auth');
const User = require('../models/user');
const bcryptjs = require('bcryptjs');



function emailAlreadyExistsLogin(value, { req }) {
  return User.getUserByEmail(value)
    .then(data => {
      const user = data.rows[0];
      if(!user) {
        return Promise.reject('Пользователь с такой почтой не найден.');
      };

      return true;
    });
};

function validPassword(value, { req }) {
  return User.getUserByEmail(req.body.email)
    .then(data => {
      const user = data.rows[0];

      if(user) {
        return bcryptjs.compare(value, user.password)
        .then(bol => {
          console.log('popwoppioidisdsdsjakdhasjkdaskdaskjdhkjsadjaskdhasdas', value, user, bol);
          if(bol) {
            return true;
          } else {
            return Promise.reject('Неверный пароль');
          };
        });
      };
    });
};


function emailAlreadyExistsSignUp(value, { req }) {
  return User.getUserByEmail(req.body.email)
    .then(data => {
      const user = data.rows[0];
      if(user) {
        return Promise.reject('Пользователь с такой почтой уже существует');
      };

      return true;
    });
};

function min8(value) {
  // 1. Минимальная длина
  if (value.length < 8) {
    throw new Error('Пароль должен быть не менее 8 символов');
  };

  return true;
};

function oneSmall(value) {
  // 2. Хотя бы одна строчная буква (латиница или кириллица)
  if (!/(?=.*[a-zа-яё])/.test(value)) {
    throw new Error('Пароль должен содержать минимум одну строчную букву');
  };

  return true;
};

function oneBig(value) {
  // 3. Хотя бы одна заглавная буква (латиница или кириллица)
  if (!/(?=.*[A-ZА-ЯЁ])/.test(value)) {
    throw new Error('Пароль должен содержать минимум одну заглавную букву');
  };

  return true;
};

function oneDigit(value) {
  // 4. Хотя бы одна цифра
  if (!/(?=.*\d)/.test(value)) {
    throw new Error('Пароль должен содержать минимум одну цифру');
  };

  return true;
};

function oneSymvol(value) {
  // 5. Хотя бы один спецсимвол
  if (!/(?=.*[-#!$@%^&*()_+|~=`{}[\]:";'<>?,./ ])/.test(value)) {
    throw new Error('Пароль должен содержать минимум один спецсимвол');
  };

  return true;
};

function equalPassword(value, { req }) {
  if(value !== req.body.password) {
    throw new Error("Пароли не совпадают");
  };

  return true;
};


router.get('/login',
  isNotAuth,
  authContoller.getLogin
);

router.post('/login',
  isNotAuth,
  body('email')
    .trim()
    .isEmail()
    .withMessage('Введите корректную почту.')
    .custom(emailAlreadyExistsLogin),
  body("password")
    .trim()
    .custom(validPassword),
  authContoller.postLogin
);

router.get('/logout',
  isAuth,
  authContoller.logout
);

router.get('/signup',
  isNotAuth,
  authContoller.getSignup
);

router.post("/signup",
  isNotAuth,
  body('firstName')
    .trim()
    .isLength({ min: 1 })
    .withMessage('Длина имени должна быть больше 1 символа.'),
  body('lastName')
    .trim()
    .isLength({ min: 1 })
    .withMessage('Длина фамилии должна быть больше 1 символа.'),
  body('age')
    .trim()
    .isInt({ min: 1, max: 150 })
    .withMessage('Возраст должен быть от 1 до 150 лет.'),
  body('email')
    .trim()
    .isEmail()
    .normalizeEmail()
    .withMessage('Некорректный адрес электронной почты.')
    .custom(emailAlreadyExistsSignUp),
  body('password')
    .trim()
    .custom(min8)
    .custom(oneSmall)
    .custom(oneBig)
    .custom(oneDigit)
    .custom(oneSymvol),
  body('confirmPassword')
    .trim()
    .custom(equalPassword),
  authContoller.postSignup
);

router.get('/reset',
  authContoller.getReset
);

router.post('/reset',
  authContoller.postReset
);

router.get("/reset/:token",
  authContoller.getNewPassword
);

router.post('/new-password',
  authContoller.postNewPassword
);


module.exports = router;