const express = require('express');
const multer = require('multer');
const path = require('path');
const router = express.Router();

const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, 'uploads/');
  },
  filename(req, file, cb) {
    cb(null, `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`);
  }
});

function checkFileType(file, cb) {
  const filetypes = /jpg|jpeg|png|webp/;
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = filetypes.test(file.mimetype);

  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb(new Error('Images only!'));
  }
}

const upload = multer({
  storage,
  fileFilter: function (req, file, cb) {
    checkFileType(file, cb);
  }
});

// Allow up to 5 images
router.post('/', upload.array('images', 5), (req, res) => {
  if (req.files && req.files.length > 0) {
    const filePaths = req.files.map(file => `/${file.path.replace(/\\/g, '/')}`);
    res.json({ message: 'Images Uploaded', images: filePaths });
  } else {
    res.status(400).json({ message: 'No images uploaded' });
  }
});

module.exports = router;
