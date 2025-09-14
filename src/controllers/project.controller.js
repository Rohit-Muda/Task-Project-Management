import mongoose from "mongoose";
import Project from "../models/project.model.js";

export async function getProjects(req, res) {
  try {
    let projects;
    if (req.user.role === 'admin') {
      projects = await Project.find();
    } else {
      projects = await Project.find({
        $or: [
          { projectManagers: req.user._id },
          { teamMembers: req.user._id }
        ]
      });
    }
    res.status(200).json(projects);
  } catch (error) {
    console.error("Error in getProjects controller", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export async function getProjectById(req, res) {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });

    const isManager = project.projectManagers.map(String).includes(req.user._id.toString());
    const isMember = project.teamMembers.map(String).includes(req.user._id.toString());
    if (!isManager && !isMember && req.user.role !== 'admin') {
      return res.status(403).json({ message: "Access denied" });
    }

    res.status(200).json(project);
  } catch (error) {
    console.error("Error in getProjectById controller", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export async function createProject(req, res) {
  try {
    const { name, description, status, projectManagers, teamMembers, deadline } = req.body;

    if (!name || !description || !status || !projectManagers || !teamMembers || !deadline) {
      return res.status(400).json({ message: "All fields are required" });
    }
    if (new Date(deadline) < Date.now()) {
      return res.status(400).json({ message: "Deadline must be in the future" });
    }
    if (projectManagers.length < 1) {
      return res.status(400).json({ message: "Project must have at least one project manager" });
    }
    if (teamMembers.length < 1) {
      return res.status(400).json({ message: "Project must have at least one team member" });
    }
    if (!projectManagers.every(id => mongoose.Types.ObjectId.isValid(id))) {
      return res.status(400).json({ message: "Project managers must be valid user ids" });
    }
    if (!teamMembers.every(id => mongoose.Types.ObjectId.isValid(id))) {
      return res.status(400).json({ message: "Team members must be valid user ids" });
    }
    const existingProject = await Project.findOne({ name });
    if (existingProject) {
      return res.status(400).json({ message: "Project name already exists" });
    }
    const newProject = await Project.create({
      name,
      description,
      status,
      projectManagers,
      teamMembers,
      deadline,
      createdBy: req.user._id
    });
    res.status(201).json(newProject);
  } catch (error) {
    console.log('Error in createProject controller', error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export async function updateProject(req, res) {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });

    const isManager = project.projectManagers.map(String).includes(req.user._id.toString());
    if (!isManager && req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied" });
    }

    const { name, description, status, projectManagers, teamMembers, deadline } = req.body;
    // Repeat validation as createProject...

    const updatedProject = await Project.findByIdAndUpdate(
      req.params.id,
      { name, description, status, projectManagers, teamMembers, deadline },
      { new: true }
    );
    res.status(200).json(updatedProject);
  } catch (error) {
    console.log('Error in updateProject controller', error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export async function deleteProject(req, res) {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });
    const isManager = project.projectManagers.map(String).includes(req.user._id.toString());
    if (!isManager && req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied" });
    }
    await project.deleteOne();
    res.status(200).json({ message: "Project deleted successfully!" });
  } catch (error) {
    console.log('Error in deleteProject controller', error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}
