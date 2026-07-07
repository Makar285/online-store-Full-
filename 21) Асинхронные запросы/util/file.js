const fs = require("fs");

function deleteFile(filePath) {
  fs.unlink(filePath, (err) => {
    if (err) {
      err.httpStatusCode = 500;
      throw err;
    }
  });
}

exports.deleteFile = deleteFile;
