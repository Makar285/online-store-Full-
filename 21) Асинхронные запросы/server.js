// Others Import
const path = require('path');


// Express Import
const express = require('express');
const app = express();


// Import Helpers Functions
const helper = require('./helper');


// Import for User req.session, for session
const session = require('express-session');
const PgSession = require('connect-pg-simple')(session);
const pool = require('./util/db');
const flash = require('connect-flash');


// For Use req.body
const bodyParser = require('body-parser');
app.use(bodyParser.urlencoded({extended: true}));


// For User req.session, for session
app.use(session({
  store: new PgSession({
    pool,
    tableName: "session",
    createTableIfMissing: true
  }),
  secret: helper.KEYFORENCRYPTION,
  resave: false,
  saveUninitialized: false,
  cookie: {
    sameSite: "lax",
    maxAge: 60 * 60 * 1000 * 24,
    httpOnly: true,
    secure: false
  }
}));


app.use(flash());


// For Use Hbs
const expressHbs = require('express-handlebars');
const myEngine = expressHbs.engine;
app.engine('hbs', myEngine({ defaultLayout: 'main-layout', layoutsDir: 'views/layouts', extname: 'hbs', partialsDir: path.join(__dirname, 'views', 'partials') }));
app.set('view engine', 'hbs');
app.set('views', 'views')


// Import My File
const shop = require('./routes/shop');
const cart = require('./routes/cart');
const auth = require("./routes/auth");
const admin = require('./routes/admin');
const orders = require('./routes/orders');


// For Use Folder publuc In Browser
app.use(express.static(path.join(__dirname, 'public')));
app.use('/images', express.static(path.join(__dirname, 'images')));


app.use((req, res, next) => {
  if(req.originalUrl == '/') {
    return res.redirect('/shop');
  };

  return next();
});

app.use('/shop', shop);
app.use('/shop/cart', cart);
app.use(auth);
app.use('/admin', admin);
app.use('/orders', orders);

app.use('/500', helper.renderPage500);

app.use(helper.renderPage404);

app.use((error, req, res, next) => {
  console.log(error.message);
  const { httpStatusCode } = error;

  console.log('---------------------------------------------------------');
  console.log(error.stack);
  console.log('---------------------------------------------------------');

  if(error.message.length > 0) {
  res.status(httpStatusCode).redirect(`/${httpStatusCode}?message=${error.message}`);
  } else {
    res.status(httpStatusCode).redirect(`/${httpStatusCode}`);
  };
});

app.listen(2000);