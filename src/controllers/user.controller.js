import User from "../models/user.model.js";
import jwt from "jsonwebtoken";

export async function getUsers(req,res) {
    try{
        const users = await User.find().select("-password");
        res.status(200).json(users);
    }catch(error){
        console.error("Error in getUsers controller", error.message);
        res.status(500).json({ message: "Internal Server Error" });
    }
}

export async function getUsersById(req,res) {
    try {
        
        const user = await User.findById(req.params.id).select("-password");
        if (!user) return res.status(404).json({ message: "User not found" });
        res.status(200).json(user);

    } catch (error) {
        console.error("Error in getUsersBuId controller", error.message);
        res.status(500).json({ message: "Internal Server Error" });
    }
}

export async function createUser(req, res) {
    try{
        const { name, email, password, role = "employee" } = req.body;

        if  (!name || !email || !password || !role){
            return res.status(400).json({message:"All fields are required"});
        }
            
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {
            return res.status(400).json({ message: "Invalid email format" });
        }

        const existingUser = await User.findOne({ email });
            
        if (existingUser) {
            return res.status(400).json({ message: "Email already exists, please use a diffrent one" });
        }
        if (password.length<6){
            return res.status(400).json({message:"Password must be at least 6 characters"});
        }

        const newUser = await User.create({
        name,
        email,
        password,
        role,
        });

        const token = jwt.sign({ userId: newUser._id }, process.env.JWT_SECRET_KEY, {
        expiresIn: "7d", //expires in 7 days
        });

        res.cookie("jwt", token, {
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true, // prevent XSS attacks,
        sameSite: "strict", // prevent CSRF attacks
        secure: process.env.NODE_ENV === "production",
        });
        
        res.status(201).json({ success: true, user: newUser });
    } catch (error) {
        console.log('Error in createUser controller',error)
        res.status(500).json({ message: "Internal Server Error" });
    }
}

export async function updateUser(req, res) {
  try {
    if (req.user.role !== 'admin' && req.user._id.toString() !== req.params.id) {
      return res.status(403).json({ message: "Forbidden: Can only update your own profile!" });
    }

    const { name, email, password, role } = req.body;

    if (!name || !email || !role) {
      return res.status(400).json({ message: "Name, email, and role are required" });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "Invalid email format" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser && existingUser._id.toString() !== req.params.id) {
      return res.status(400).json({ message: "Email already exists, please use a different one" });
    }

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.name = name;
    user.email = email;
    user.role = role;

    if (password) {
      if (password.length < 6) {
        return res.status(400).json({ message: "Password must be at least 6 characters" });
      }
      user.password = password; // triggers hashing
    }

    await user.save();

    const { password: pwd, ...userWithoutPassword } = user._doc;
    res.status(200).json(userWithoutPassword);
  } catch (error) {
    console.error("Error in updateUser controller", error);
    res.status(500).json({ message: "Internal server error" });
  }
}


export async function deleteUser(req, res) {
  try {
    const deletedUser = await User.findByIdAndDelete(req.params.id);
    if (!deletedUser) return res.status(404).json({ message: "User not found" });
    res.status(200).json({ message: "User deleted successfully!" });
  } catch (error) {
    console.error("Error in deleteUser controller", error);
    res.status(500).json({ message: "Internal server error" });
  }
}
