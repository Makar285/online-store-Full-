const crypto = require('crypto');

const User = require('../models/user');
const bcryptjs = require('bcryptjs');
const { Resend } = require('resend');

// Инициализация с вашим API ключом
const resend = new Resend('re_YMR2S4kn_AihADEeAR5P9FJNYZSWqBLi8');


const { validationResult } = require('express-validator');


module.exports.getLogin = (req, res, next) => {
  const isLoggedIn = req.session.isLoggedIn;

  let errorEmail = errorPassword = true; // просто что бы при первом заходе на страницу входа все поля были красного цвета, тоесть в них ошибка

  res.render('auth/login', { pageTitle: 'Form Login', hasCSS: true, activeLogin: true, isLoggedIn, errorEmail, errorPassword });
};

module.exports.postLogin = (req, res, next) => {
  const isLoggedIn = req.session.isLoggedIn;

  const { email, password } = req.body;
  console.log(email, password);

  const error = validationResult(req);
  console.log(error);

  if(!error.isEmpty()) {
    let errorEmail = errorPassword = false;

    for (const err of error.array()) {
      if(err.path === 'email') errorEmail = true;
      else if(err.path === 'password') errorPassword = true;
    };

    console.log(errorEmail, errorPassword);

    res.status(422).render('auth/login', { pageTitle: 'Form Login', hasCSS: true, activeLogin: true, isLoggedIn, arrayErrors: error.array(), hasError: (error.array().length > 0 ? (true) : (false)), email, password, errorEmail, errorPassword });
    return;
  };

  User.getUserByEmail(email)
    .then(data => {
      const user = data.rows[0];

      req.session.userId = +user.id;
      req.session.isLoggedIn = true;
      res.redirect('/shop');
    })
    .catch(err => {
      console.log('ERROR: ', err);
      const error = new Error(err);
      error.httpStatusCode = 500;
      return next(error);
    });
};

module.exports.logout = (req, res, next) => {
  console.log(req.session);
  req.session.destroy(err => {
    res.redirect('/shop');
  });
};

module.exports.getSignup = (req, res, next) => {
  const { isLoggedIn } = req.session;

  let errorFirstName = errorLastName = errorAge = errorEmail = errorPassword = errorConfirmPassword = true; // просто что бы при первом заходе на страницу регистрации все поля были красного цвета, тоесть в них ошибка

  res.render('auth/signup', { pageTitle: "Signup", hasCSS: true, activeSignup: true, isLoggedIn, errorFirstName, errorLastName, errorAge, errorEmail, errorPassword, errorConfirmPassword });
};

module.exports.postSignup = (req, res, next) => {
  const { isLoggedIn } = req.session;

  const { firstName, lastName, age, email, password, confirmPassword } = req.body;
  console.log(firstName, lastName, age, email, password, confirmPassword);
  
  const errors = validationResult(req);
  console.log('dsfsdfsdsdf', errors, errors.array());
  
  if(!errors.isEmpty()) {
    let errorFirstName = errorLastName = errorAge = errorEmail = errorPassword = errorConfirmPassword = false;

    for (const err of errors.array()) {
      console.log('ERROR: ', err);
      const error = new Error(err);
      error.httpStatusCode = 500;
      return next(error);
      if(err.path === 'firstName') errorFirstName = true;
      else if(err.path === 'lastName') errorLastName = true;
      else if(err.path === 'age') errorAge = true;
      else if(err.path === 'email') errorEmail = true;
      else if(err.path === 'password') errorPassword = true;
      else if(err.path === 'confirmPassword') errorConfirmPassword = true;
    };

    console.log(errorFirstName, errorLastName, errorAge, errorEmail, errorPassword, errorConfirmPassword);

    return res.status(422).render('auth/signup', { pageTitle: "Signup", hasCSS: true, activeSignup: true, isLoggedIn, arrayErrors: errors.array(), hasError: (errors.array().length > 0 ? (true) : (false)), firstName, lastName, age, email, password, confirmPassword, errorFirstName, errorLastName, errorAge, errorEmail, errorPassword, errorConfirmPassword });
  }

  bcryptjs.hash(password, 5)
    .then(hashPassword => {
      new User(firstName, lastName, age, email, hashPassword)
        .then(() => {
          resend.emails.send({
            from: 'Onboarding <onboarding@resend.dev>', 
            to: ['sp.makarik2010@gmail.com'],
            subject: 'Успешная регистрация на localhost:2000',
            html: `
              <h2>Успешная регистрация на localhost:2000<h2>
              <ul>
                <li>First Name: ${firstName}</li>
                <li>Last Name: ${lastName}</li>
                <li>Age: ${age}</li>
                <li>Email: ${email}</li>
                <li>Пароль: ${password}</li>
              </ul>
            `
          });

          res.redirect('/login');
        })
        .catch(err => {
          console.log('ERROR: ', err);
          const error = new Error(err);
          error.httpStatusCode = 500;
          return next(error);
        });
    })
    .catch(err => {
      console.log('ERROR: ', err);
      const error = new Error(err);
      error.httpStatusCode = 500;
      return next(error);
    })
};

module.exports.getReset = (req, res, next) => {
  const isLoggedIn = req.session.isLogegdIn;

  res.render('auth/reset', { pageTitle: "Reset Password", isLoggedIn, hasCSS: true });
};

module.exports.postReset = (req, res, next) => {
  const { email } = req.body;

  crypto.randomBytes(32, (err, buffer) => {
    if(err) {
      console.log('ERROR: ', err);
      const error = new Error(err);
      error.httpStatusCode = 500;
      return next(error);
      res.redirect('/reset');
      return;
    };

    const token = buffer.toString('hex');

    console.log(token);

    User.getUserByEmail(email)
      .then(data => {
        const user = data.rows;
        console.log(user, data);

        if(!user) {
          req.flash('error', 'Аккаунт с таким email не найден.');
          res.redirect('/reset');
        };

        User.updateUserByEmail(email, 'resetToken', token)
          .then(() => {
            User.updateUserByEmail(email, 'resetTokenExpiration', new Date(Date.now() + (60 * 60 * 1000)))
              .then(() => {
                res.redirect('/shop');
                resend.emails.send({
                  from: 'Onboarding <onboarding@resend.dev>', 
                  to: [email],
                  subject: 'Сброс пароля',
                  html: `
                    <p>Вы запросили сброс пароля, нажмите на эту <a href="http://localhost:2000/reset/${token}">ссылку</a> что бы установить новый пароль.</p>
                  `
                });
              })
              .catch(err => {
                console.log('ERROR: ', err);
                const error = new Error(err);
                error.httpStatusCode = 500;
                return next(error);
              });
          })
          .catch(err => {
            console.log('ERROR: ', err);
            const error = new Error(err);
            error.httpStatusCode = 500;
            return next(error);
          });

      })
      .catch(err => {
        console.log('ERROR: ', err);
        const error = new Error(err);
        error.httpStatusCode = 500;
        return next(error);
      });
  });
};

module.exports.getNewPassword = (req, res, next) => {
  const { isLoggedIn } = req.session;
  const { token } = req.params;

  console.log(isLoggedIn, token);

  User.getUserForResetPassword(token, new Date(Date.now()))
    .then(data => {
      const user = data.rows[0];

      console.log(user);
      res.render('auth/new-password', { pageTitle: "Update Password", isLoggedIn, hasCSS: true, userId: user.id, passwordToken: token });
    })
    .catch(err => {
      console.log('ERROR: ', err);
      const error = new Error(err);
      error.httpStatusCode = 500;
      return next(error);
    });
};

module.exports.postNewPassword = (req, res, next) => {
  const isLoggedIn = req.session;
  const { password: newPassword, userId, passwordToken } = req.body;

  User.getUserByKey('id', userId)
    .then(({rows: user}) => {
      bcryptjs.hash(newPassword, 5)
        .then(hash => {
          User.updateUserByKey('password', hash, 'id', userId)
            .then(() => {
              User.updateUserByKey('resetToken', null, 'id', userId)
                .then(() => {
                  User.updateUserByKey('resetTokenExpiration', null, 'id', userId)
                    .then(() => {
                      res.redirect('/login');
                    })
                    .catch(err => {
                      console.log('ERROR: ', err);
                      const error = new Error(err);
                      error.httpStatusCode = 500;
                      return next(error);
                    });
                })
                .catch(err => {
                  console.log('ERROR: ', err);
                  const error = new Error(err);
                  error.httpStatusCode = 500;
                  return next(error);
                });
            })
            .catch(err => {
              console.log('ERROR: ', err);
              const error = new Error(err);
              error.httpStatusCode = 500;
              return next(error);
            });
        })
        .catch(err => {
          console.log('ERROR: ', err);
          const error = new Error(err);
          error.httpStatusCode = 500;
          return next(error);
        });
    })
    .catch(err => {
      console.log('ERROR: ', err);
      const error = new Error(err);
      error.httpStatusCode = 500;
      return next(error);
    });
};