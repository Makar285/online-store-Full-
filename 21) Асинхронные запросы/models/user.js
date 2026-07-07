const pool = require('../util/db');


module.exports = class Users {
  constructor(firstName, lastName, age, email, password) {
    this.user = {
      firstName,
      lastName,
      age,
      email,
      password
    };

    return pool.query(` INSERT INTO users (first_name, last_name, age, email, password)
                        VALUES
                          ($1, $2, $3, $4, $5)`, [firstName, lastName, age, email, password]);
  };

  getUser() {
    return this.user;
  };

  static getUserByIdAndPassword(id, password) {
    return pool.query(` SELECT u.id, u.first_name, u.last_name, u.email, u.password
                        FROM users u
                        WHERE u.id = $1 AND u.password = #2;`, [id, password]);
  };

  static getUserByEmailAndPassword(email, password) {
    return pool.query(` SELECT u.id, u.first_name, u.last_name, u.email, u.password
                        FROM users u
                        WHERE u.email = $1 AND u.password = $2;`, [email, password]);
  };

  static getUserByEmail(email) {
    return pool.query(` SELECT u.id, u.first_name, u.last_name, u.email, u.password
                        FROM users u
                        WHERE u.email = $1;`, [email]);
  };

  static updateUserByEmail(email, key, value) {
    return pool.query(` UPDATE users
                          SET ${key} = $1
                          WHERE email = $2;`, [value, email]);
  };

  static getUserByKey(key, value) {
    return pool.query(` SELECT *
                        FROM users
                        WHERE ${key} = $1`, [value]);
  };

  static updateUserByKey(updateKey, updateValue, whereKey, whereValue) {
    return pool.query(` UPDATE users
                        SET ${updateKey} = $1
                        WHERE ${whereKey} = $2`, [updateValue, whereValue]);
  };

  static getUserForResetPassword(token, date) {
    return pool.query(` SELECT *
                        FROM users
                        WHERE resetToken = $1 AND resetTokenExpiration > $2;`, [token, date]);
  };
};