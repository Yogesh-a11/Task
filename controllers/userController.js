import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import User from '../models/userModel.js'

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const validateEmail = (email) => emailRegex.test(email)

export const registerUser = async (req, res) => {
    const { username, email, password} = req.body;

    if (!username || !email || !password) {
        return res.status(400).json({message: "All fields are required"})
    }
    
    if (!validateEmail(email)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid email address"
            })
    }

    try {
        const existingUser = await User.findOne({email})

        if (existingUser) {
            return res.status(400).json({message: "this email already used"})
        }

        const checkUsername = await User.findOne({username})

        if (checkUsername) {
            return res.status(400).json({message: "this username already used"})
        }

        const hashedPassword = await bcrypt.hash(password, 12)

        const user = await User.create({
            username,
            email,
            password: hashedPassword
        })

        const token = jwt.sign(
            {email: user.email, id: user._id}, 
            process.env.JWT_SECRET, 
            {expiresIn: '1h'}
        )
        res.status(200).json({
            success: true,
            message: "User created successfully",
            user, 
            token
        })
        
    } catch (error) {
        console.log(error.message);
        res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

export const loginUser = async (req, res) => {
    const {email, password} = req.body;

    if (!validateEmail(email)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid email address"
            })
    }

    try {
        const user = await User.findOne({email})
        
        if (!user) {
                return res.status(404).json({message: "User not found"})
            }
            
            console.log("1")
            const isPasswordCorrect = await bcrypt.compare(password, user.password)
            
            if (!isPasswordCorrect) {
                    return res.status(400).json({message: "Invalid credentials"})
                }
               
        const token = jwt.sign(
            {email: user.email, id: user._id}, 
            process.env.JWT_SECRET, 
            {expiresIn: '1h'}
        )
        res.status(200).json({
            success: true,
            message: "User logged in successfully",
            user, 
            token
        })
    } catch (error) {
        console.log(error.message)
        res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

