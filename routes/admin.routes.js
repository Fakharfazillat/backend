import express from "express";
import { createAdmin } from "../controllers/admin.controller.js";
import isAuthenticated from "../middlewares/isAuthenticated.js";
import authorizeRole from "../middlewares/authorizeRole.js";

const router = express.Router();

// Only admin can create admin
router.post(
  "/create-admin",
  isAuthenticated,
  authorizeRole("admin"),
  createAdmin
);

export default router;