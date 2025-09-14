import Task from "../models/task.model.js";
import Project from "../models/project.model.js";
import mongoose from "mongoose";

// Get tasks accessible to the user
export async function getTasks(req, res) {
  try {
    let tasks;
    if (req.user.role === "admin") {
      tasks = await Task.find().populate("project assignedTo createdBy");
    } else {
      tasks = await Task.find({
        $or: [{ assignedTo: req.user._id }, { createdBy: req.user._id }],
      }).populate("project assignedTo createdBy");
    }
    res.status(200).json(tasks);
  } catch (error) {
    console.error("Error in getTasks controller", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

// Get task by ID
export async function getTaskById(req, res) {
  try {
    const task = await Task.findById(req.params.id).populate(
      "project assignedTo createdBy"
    );
    if (!task) return res.status(404).json({ message: "Task not found" });

    // Authorization: assigned user, creator or admin only
    if (
      req.user.role !== "admin" &&
      !task.assignedTo.some(
        (userId) => userId.toString() === req.user._id.toString()
      ) &&
      task.createdBy.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: "Forbidden: Access denied" });
    }

    res.status(200).json(task);
  } catch (error) {
    console.error("Error in getTaskById controller", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

// Create a new task
export async function createTask(req, res) {
  try {
    const { project, name, description, status, assignedTo, deadline } = req.body;
    if (!project || !name || !description || !assignedTo || !deadline) {
      return res.status(400).json({ message: "All fields except status are required" });
    }

    // Validate project exists
    const proj = await Project.findById(project);
    if (!proj) return res.status(404).json({ message: "Project not found" });

    // Authorization: only project managers or admin
    const isManager = proj.projectManagers.some(
      (userId) => userId.toString() === req.user._id.toString()
    );
    if (!isManager && req.user.role !== "admin") {
      return res.status(403).json({ message: "Forbidden: Only project managers or admin can create tasks" });
    }

    // Validate assignedTo user IDs
    if (!assignedTo.every((id) => mongoose.Types.ObjectId.isValid(id))) {
      return res.status(400).json({ message: "AssignedTo must contain valid user IDs" });
    }

    const existingTask=await Task.findOne({name});
    if(existingTask){
      return res.status(400).json({ message: "Task alreadyexists" });
    }

    const newTask = await Task.create({
      project,
      name,
      description,
      status: status || "pending",
      assignedTo,
      deadline,
      createdBy: req.user._id,
    });

    res.status(201).json(newTask);
  } catch (error) {
    console.error("Error in createTask controller", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

// Update an existing task
export async function updateTask(req, res) {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    // Authorization: assigned user, creator or admin only
    const isAssigned = task.assignedTo.some(
      (userId) => userId.toString() === req.user._id.toString()
    );
    if (
      req.user.role !== "admin" &&
      task.createdBy.toString() !== req.user._id.toString() &&
      !isAssigned
    ) {
      return res.status(403).json({ message: "Forbidden: Access denied" });
    }

    // Update allowed fields
    const allowedFields = ["name", "description", "status", "assignedTo", "deadline"];
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) task[field] = req.body[field];
    });

    await task.save();

    res.status(200).json(task);
  } catch (error) {
    console.error("Error in updateTask controller", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

// Delete a task
export async function deleteTask(req, res) {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    // Authorization: creator or admin only
    if (
      req.user.role !== "admin" &&
      task.createdBy.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: "Forbidden: Access denied" });
    }

    await task.deleteOne();

    res.status(200).json({ message: "Task deleted successfully" });
  } catch (error) {
    console.error("Error in deleteTask controller", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}
