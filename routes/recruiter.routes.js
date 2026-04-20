import express from "express";
import isAuthenticated from "../middlewares/isAuthenticated.js";
import {
  getRecruiterProfile,
  updateRecruiterProfile,
  getMyJobs,
  deleteMyJob,
} from "../controllers/recruiter.controller.js";

const router = express.Router();

// Profile
router.get("/profile", isAuthenticated, getRecruiterProfile);
router.put("/profile", isAuthenticated, updateRecruiterProfile);

// Jobs
router.get("/jobs", isAuthenticated, getMyJobs);
router.delete("/jobs/:jobId", isAuthenticated, deleteMyJob);

export default router;