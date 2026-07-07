-- CREATE TABLE products (
--   id BIGSERIAL PRIMARY KEY,
--   title VARCHAR(500) NOT NULL,
--   description TEXT NOT NULL,
--   price NUMERIC(11, 2) NOT NULL,
--   idUserCreateProduct BIGINT REFERENCES users(id) ON DELETE CASCADE,
--   imageUrl TEXT
-- );

-- INSERT INTO products (title, DESCRIPTION, price, idUserCreateProduct, imageUrl)
-- VALUES
--   ('one', 'ONEkdfmisdfisdkfisdf', 1203.33, 1, '/home/makar/Рабочий стол/main/programming/node.js/19) Загрузка и скачивание файлов/images/1780665026033-Книга.jpeg'),
--   ('two', 'TWOjfofopeipe', 10, 2,  '/home/makar/Рабочий стол/main/programming/node.js/19) Загрузка и скачивание файлов/images/1780663273581-Книга.jpeg'),
--   ('three', 'THREEjfofopeipe', 999999999.99, 1,  '/home/makar/Рабочий стол/main/programming/node.js/19) Загрузка и скачивание файлов/images/1780665026033-Книга.jpeg');

-- CREATE TABLE users (
--   id BIGSERIAL PRIMARY KEY,
--   first_name VARCHAR(300) NOT NULL,
--   last_name VARCHAR(300) NOT NULL,
--   age SMALLINT NOT NULL,
--   email VARCHAR(500) UNIQUE NOT NULL,
--   password TEXT NOT NULL,
--   resetToken TEXT DEFAULT NULL,
--   resetTokenExpiration TIMESTAMP NULL
-- );

-- INSERT INTO users(first_name, last_name, age, email, password)
-- VALUES
--   ('Makar', 'Star', 15, 'sp.makarik2010@gmail.com', '$2b$05$yS7fXjjCwuUnn4twi3snRuqXbNslUgoiY0ljFstxcVKLutNlTESbC'),
--   ('Roman', 'Star', 14, 'sp.makarik20100@gmail.com', '$2b$05$Am4LxGU4Tiu5EM1hk.SDEOtgUSFfcr2snJpnON/haUOv6U5gLUH0O');



-- CREATE TABLE cart_items (
--     user_id BIGINT REFERENCES users(id) ON DELETE CASCADE,
--     product_id BIGINT REFERENCES products(id) ON DELETE CASCADE,
--     quantity SMALLINT CHECK (quantity > 0),
--     PRIMARY KEY(user_id, product_id)
-- );

-- INSERT INTO cart_items (user_id, product_id, quantity)
-- VALUES
--   (3, 5, 3),
--   (4, 5, 7);



-- CREATE TABLE orders (
--   id BIGSERIAL PRIMARY KEY,
--   user_id BIGINT REFERENCES users(id) ON DELETE CASCADE,
--   create_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
-- );

-- CREATE TABLE order_items (
--   id BIGSERIAL PRIMARY KEY,
--   order_id BIGINT REFERENCES orders(id) ON DELETE CASCADE,
--   product_id BIGINT REFERENCES products(id) ON DELETE CASCADE,
--   quantity SMALLINT,
--   title VARCHAR(500),
--   price NUMERIC(11, 2)
-- );

-- INSERT INTO orders (USER_ID)
-- VALUES
--   (1)
-- RETURNING id;

-- INSERT INTO order_items (order_id, product_id, quantity, title, price)
-- VALUES
--   (1, 9, 5, 'qwertfffffffff', 1),
--   (1, 10, 2, '123', 12)