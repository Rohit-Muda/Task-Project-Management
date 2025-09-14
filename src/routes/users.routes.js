import express from "express";
import { protectRoute} from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/authorizeRoles.js";
import { getUsers,getUsersById,createUser,updateUser,deleteUser } from "../controllers/user.controller.js";

const router=express.Router();

router.get('/',protectRoute,authorizeRoles('admin'),getUsers);//admin
router.get('/:id',protectRoute,getUsersById);//all 
router.post('/',protectRoute,authorizeRoles('admin'),createUser);//admin(rare cases) 
router.put('/:id',protectRoute,updateUser);//admin,self(user)
router.delete('/:id',protectRoute,authorizeRoles('admin'),deleteUser);//admin


export default router;