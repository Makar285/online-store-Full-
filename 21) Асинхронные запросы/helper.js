const multer = require('multer');


exports.renderPage404 = (req, res) => {
  const { isLoggedIn } = req.session;
  res.status(404).render('404', { pageTitle: "Page Not Found", hasCSS: true, isLoggedIn });
};

exports.renderPage500 = (req, res) => {
  const { isLoggedIn } = req.session;

  const message = req.query.message

  if(message.length > 0) {
    res.status(500).render('500', { pageTitle: "Error Server", hasCSS: true, isLoggedIn, hasError: true, message });
  } else {
    res.status(500).render('500', { pageTitle: "Error Server", hasCSS: true, isLoggedIn });
  };
};

exports.upload = () => {
  const fileStorage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, 'images')
    }, // функция определяющая в какую папку сохранять относительно этого файла, cn(null) ошибок нету cb(new Error('') есть атккая ошибка)
    filename: (req, file, cb) => {
      // Исправляем кракозябры: переводим строку из ISO-8859-1 обратно в читаемый UTF-8
      const correctedName = Buffer.from((file.originalname || ''), 'latin1').toString('utf-8');
      const currentFullName = Date.now() + '-' + correctedName;

      console.log('filename: ', file);

      // Формируем имя файла
      cb(null, currentFullName);
    } // функция определяющая какое имя будет у файла
  });

  function fileFilter(req, file, cb) {
    if(file.mimetype === 'image/png' || file.mimetype === 'image/jpeg') {
      cb(null, true);
    } else {
      cb(null, false);
    };
  }; // функция определяющая подходит ли данные файл взависомости от его расширения, cb(false) неподходит cb(true) подходит

  return multer({ storage: fileStorage, fileFilter }); // говорит multer что запись на сервер должна происходить через fileStorage и фильровать файлы с помощтю fileFilter
}

exports.KEYFORENCRYPTION  = "!@#$%^&*()_)((*@(^%(*@$(^$)@IJFUIGEIUFHEUIGiouer8943u89cHFIDSUFHDOPFJU975W90E8Tugyudt(*$u)(kgsdioou39076OJFWY$*(@$(IJ*&^";

exports.reApiKey = 're_YMR2S4kn_AihADEeAR5P9FJNYZSWqBLi8';

exports.ITEMS_PER_PAGE = 2;