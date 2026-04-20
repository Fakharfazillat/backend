import express from "express";
import {
  applyJob,
  getMyApplications,
  getApplicantsForJob,
  updateApplicationStatus,
} from "../controllers/application.controller.js";

import isAuthenticated from "../middlewares/isAuthenticated.js";
import authorizeRole from "../middlewares/authorizeRole.js";

const router = express.Router();

// Apply job
router.post(
  "/apply",
  isAuthenticated,
  authorizeRole("candidate"),
  applyJob
);

// My applications
router.get(
  "/my",
  isAuthenticated,
  authorizeRole("candidate"),
  getMyApplications
);

// Recruiter view applicants
router.get(
  "/job/:jobId",
  isAuthenticated,
  authorizeRole("recruiter"),
  getApplicantsForJob
);

// Update status
router.put(
  "/status",
  isAuthenticated,
  authorizeRole("recruiter"),
  updateApplicationStatus
);

export default router;