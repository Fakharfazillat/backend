import CandidateProfile from "../models/CandidateProfile.js";
import cloudinary from "../utils/cloudinary.js";

// 1. GET MY PROFILE
export const getMyProfile = async (req, res) => {
  try {
    if (req.role !== "candidate") {
      return res.status(403).json({
        success: false,
        message: "Only candidates can access profile",
      });
    }

    const profile = await CandidateProfile.findOne({
      user: req.userId,
    }).populate("user", "fullName email");

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Profile not found",
      });
    }

    return res.status(200).json({
      success: true,
      profile,
    });
  } catch (error) {
    console.error("Get profile error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

// 2. UPDATE PROFILE
export const updateProfile = async (req, res) => {
  try {
    if (req.role !== "candidate") {
      return res.status(403).json({
        success: false,
        message: "Only candidates can update profile",
      });
    }

    const { education, experience } = req.body;

    const profile = await CandidateProfile.findOne({
      user: req.userId,
    });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Profile not found",
      });
    }

    // FILE UPLOAD LOGIC
    if (req.file) {
      const result = await cloudinary.uploader.upload_stream(
        { resource_type: "auto" },
        async (error, result) => {
          if (error) {
            return res.status(500).json({
              success: false,
              message: "File upload failed",
            });
          }

          profile.resumeUrl = result.secure_url;

          if (education) profile.education = education;
          if (experience) profile.experience = experience;

          await profile.save();

          return res.status(200).json({
            success: true,
            message: "Profile updated with resume",
            profile,
          });
        },
      );

      result.end(req.file.buffer);
      return;
    }

    // Without file
    if (education) profile.education = education;
    if (experience) profile.experience = experience;

    await profile.save();

    return res.status(200).json({
      success: true,
      message: "Profile updated",
      profile,
    });
  } catch (error) {
    console.error("Update profile error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};
// 3. ADD / UPDATE SKILLS
export const updateSkills = async (req, res) => {
  try {
    if (req.role !== "candidate") {
      return res.status(403).json({
        success: false,
        message: "Only candidates can update skills",
      });
    }

    const { skills } = req.body;

    if (!skills || !Array.isArray(skills)) {
      return res.status(400).json({
        success: false,
        message: "Skills must be an array",
      });
    }

    const profile = await CandidateProfile.findOne({
      user: req.userId,
    });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Profile not found",
      });
    }

    profile.skills = skills;

    await profile.save();

    return res.status(200).json({
      success: true,
      message: "Skills updated successfully",
      profile,
    });
  } catch (error) {
    console.error("Update skills error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

// 4. MARK PROFILE COMPLETE
export const markProfileComplete = async (req, res) => {
  try {
    if (req.role !== "candidate") {
      return res.status(403).json({
        success: false,
        message: "Only candidates allowed",
      });
    }

    const profile = await CandidateProfile.findOne({
      user: req.userId,
    });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Profile not found",
      });
    }

    // Simple validation before marking complete
    if (!profile.skills.length || !profile.education || !profile.experience) {
      return res.status(400).json({
        success: false,
        message: "Complete all profile fields first",
      });
    }

    profile.profileCompleted = true;
    await profile.save();

    return res.status(200).json({
      success: true,
      message: "Profile marked as complete",
      profile,
    });
  } catch (error) {
    console.error("Profile complete error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};
