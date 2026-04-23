const express = require("express");
const router = express.Router();

const multer = require("multer");


// STORAGE CONFIG

const storage =
multer.diskStorage({

destination:
function(req,file,cb){

cb(null,"uploads/");

},

filename:
function(req,file,cb){

cb(

null,

Date.now() +
"-" +
file.originalname

);

}

});

const upload =
multer({ storage });


// UPLOAD ROUTE

router.post(
"/image",
upload.single("image"),

(req,res)=>{

res.json({

imageUrl:
`/uploads/${req.file.filename}`

});

}

);

module.exports = router;