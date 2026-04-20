import express from "express";
import {
  createJob,
  getAllJobs,
  getJobById,
  deleteJob,
  updateJob,
} from "../controllers/job.controller.js";

import isAuthenticated from "../middlewares/isAuthenticated.js";
import authorizeRole from "../middlewares/authorizeRole.js";

const router = express.Router();

// Create job (recruiter only)
router.post(
  "/create",
  isAuthenticated,
  authorizeRole("recruiter"),
  createJob
);

// Get all jobs
router.get("/", getAllJobs);

// Get single job
router.get("/:id", getJobById);

// Update job (recruiter only)
router.put(
  "/:id",
  isAuthenticated,
  authorizeRole("recruiter"),
  updateJob
);

// Delete job
router.delete(
  "/:id",
  isAuthenticated,
  authorizeRole("recruiter"),
  deleteJob
);

export default router;