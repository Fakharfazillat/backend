import express from "express";
import isAuthenticated from "../middlewares/isAuthenticated.js";
import upload from "../middlewares/upload.js";
import {
  getMyProfile,
  updateProfile,
  updateSkills,
  markProfileComplete,
} from "../controllers/candidate.controller.js";

const router = express.Router();

router.get("/profile", isAuthenticated, getMyProfile);
router.put(
  "/profile",
  isAuthenticated,
  upload.single("resume"),
  updateProfile,
);
router.put("/skills", isAuthenticated, updateSkills);
router.put("/complete", isAuthenticated, markProfileComplete);

export default router;