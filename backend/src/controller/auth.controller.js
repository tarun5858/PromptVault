import {User} from '../models/User.js';
import { generateTokens } from '../utils/jwt.js';

export const register = async (req,res) =>{
    try{
        const {name, email, password} = req.body;

        if(!name || !email || !password) {
            return res.status(400).json({message:'Please provide all required fields'})
        }

        const existingUser = await User.findOne({email});
        if(existingUser){
            return res.status(400).json({message:'User already exists with this email'})
        }

        const user = await User.create({name,email,password})
        const {accessToken, refreshToken} = generateTokens(user._id)

        res.cookie('refreshToken',refreshToken,{
            httpOnly:true,
            secure: process.env.NODE_ENV === 'production',
            sameSite:'strict',
            maxAge:  7 * 24 * 60 * 60 * 1000,
        })

        res.status(201).json({
            message:'User registered successfully',
            user:{id:user._id, name: user.name, email : user.email},
            accessToken,
        });
    }catch(error){
        console.error('--- REGISTRATION ERROR STACK ---');
    console.error(error); // This will output the exact file and line number in your Nodemon terminal
    console.error('--------------------------------');
        res.status(500).json({message:error.message});
    }
};

export const login = async (req,res) =>{
    try{
        const {email, password} = req.body;

        if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

        const user = await User.findOne({email});
        if(!user || !(await user.comparePassword(password))){
            return res.status(401).json({message:'Invalid credentials'});
        }
        const {accessToken, refreshToken} = generateTokens(user._id);

        res.cookie('refreshToken', refreshToken,{
            httpOnly:true,
            secure:process.env.NODE_ENV === 'production',
            sameSite : 'strict',
            maxAge:7 * 24 * 60 * 60 * 1000,
        });

        res.json({
            message:'Login successful',
            user:{id: user._id, name: user.name, email:user.email},
            accessToken
        });
    }catch(error){
        res.status(500).json({message:error.message});
    }
}

export const getMe = async (req,res) =>{
    try {
    return res.json({ user: req.user });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}
