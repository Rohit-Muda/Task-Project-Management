import express from "express";
import { protectRoute } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/authorizeRoles.js";
import {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask
} from "../controllers/task.controller.js";

const router = express.Router();

router.get("/", protectRoute, getTasks);
router.get("/:id", protectRoute, getTaskById);
router.post("/",protectRoute,authorizeRoles("admin", "manager"),createTask);
router.put("/:id", protectRoute, updateTask);
router.delete("/:id", protectRoute, deleteTask);

export default router;
