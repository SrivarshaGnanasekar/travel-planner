const router =
require("express").Router();

const bcrypt =
require("bcryptjs");

const jwt =
require("jsonwebtoken");

const User =
require("../models/User");


// Register

router.post("/register",

async (req,res)=>{

try{

const {name,email,password}
= req.body;

let user =
await User.findOne({email});

if(user)
return res
.status(400)
.json({msg:"User exists"});

const salt =
await bcrypt.genSalt(10);

const hashed =
await bcrypt.hash(
password,
salt
);

user = new User({

name,
email,
password:hashed

});

await user.save();

res.json({
msg:"Registered"
});

}

catch(err){

res.status(500).send(err);

}

});


// Login

router.post("/login",

async(req,res)=>{

try{

const {email,password}
= req.body;

const user =
await User.findOne({email});

if(!user)
return res
.status(400)
.json({msg:"User not found"});

const match =
await bcrypt.compare(
password,
user.password
);

if(!match)
return res
.status(400)
.json({msg:"Wrong password"});

const token =
jwt.sign(

{ id:user._id },

process.env.JWT_SECRET,

{ expiresIn:"7d" }

);

res.json({

token,
userId:user._id

});

}

catch(err){

res.status(500).send(err);

}

});

module.exports = router;