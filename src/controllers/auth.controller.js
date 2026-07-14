const bcrypt = require("bcrypt");

const User = require("../models/User");

const generateToken = require("../utils/generateToken");

const asyncHandler = require("../utils/asyncHandler");

const register = asyncHandler(async(req,res)=>{

    const {name,email,password}=req.body;

    const existingUser=await User.findOne({email});

    if(existingUser){

        return res.status(409).json({

            success:false,

            message:"User already exists"

        });

    }

    const hashedPassword=await bcrypt.hash(password,10);

    const user=await User.create({

        name,
        email,
        password:hashedPassword

    });

    const token=generateToken(user._id);

    res.status(201).json({

        success:true,

        message:"User Registered Successfully",

        data:{

            token,

            user:{

                id:user._id,

                name:user.name,

                email:user.email

            }

        }

    });

});

const login = asyncHandler(async(req,res)=>{

    const {email,password}=req.body;

    const user=await User.findOne({email});

    if(!user){

        return res.status(401).json({

            success:false,

            message:"Invalid email or password"

        });

    }

    const isMatched=await bcrypt.compare(password,user.password);

    if(!isMatched){

        return res.status(401).json({

            success:false,

            message:"Invalid email or password"

        });

    }

    const token=generateToken(user._id);

    res.status(200).json({

        success:true,

        message:"Login Successful",

        data:{

            token,

            user:{

                id:user._id,

                name:user.name,

                email:user.email

            }

        }

    });

});

module.exports = {
  register,
  login,
};