import express from "express";
import { protectRoute} from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/authorizeRoles.js";
import { getProjects,getProjectById,createProject,updateProject,deleteProject } from "../controllers/project.controller.js";

const router=express.Router();

router.get("/",protectRoute,getProjects);
router.get("/:id",protectRoute,getProjectById);
router.post("/",protectRoute,authorizeRoles('admin','manager'),createProject);
router.put("/:id",protectRoute,authorizeRoles('admin','manager'),updateProject);
router.delete("/:id",protectRoute,authorizeRoles('admin','manager'),deleteProject);

export default router;