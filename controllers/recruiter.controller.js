import RecruiterProfile from "../models/RecruiterProfile.js";
import Job from "../models/job.js";

// 1. GET MY PROFILE (Recruiter)
export const getRecruiterProfile = async (req, res) => {
  try {
    if (req.role !== "recruiter") {
      return res.status(403).json({
        success: false,
        message: "Only recruiters allowed",
      });
    }

    const profile = await RecruiterProfile.findOne({
      user: req.userId,
    });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Recruiter profile not found",
      });
    }

    return res.status(200).json({
      success: true,
      profile,
    });
  } catch (error) {
    console.error("Get recruiter profile error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

// 2. UPDATE RECRUITER PROFILE
export const updateRecruiterProfile = async (req, res) => {
  try {
    if (req.role !== "recruiter") {
      return res.status(403).json({
        success: false,
        message: "Only recruiters allowed",
      });
    }

    const {
      companyName,
      companyWebsite,
      companyDescription,
      companyLocation,
      companyLogo,
    } = req.body;

    const profile = await RecruiterProfile.findOne({
      user: req.userId,
    });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Recruiter profile not found",
      });
    }

    // Update fields
    if (companyName) profile.companyName = companyName;
    if (companyWebsite) profile.companyWebsite = companyWebsite;
    if (companyDescription) profile.companyDescription = companyDescription;
    if (companyLocation) profile.companyLocation = companyLocation;
    if (companyLogo) profile.companyLogo = companyLogo;

    await profile.save();

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      profile,
    });
  } catch (error) {
    console.error("Update recruiter profile error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};
// 3. GET MY JOBS (Recruiter)
export const getMyJobs = async (req, res) => {
  try {
    if (req.role !== "recruiter") {
      return res.status(403).json({
        success: false,
        message: "Only recruiters allowed",
      });
    }

    const recruiterProfile = await RecruiterProfile.findOne({
      user: req.userId,
    });

    if (!recruiterProfile) {
      return res.status(404).json({
        success: false,
        message: "Recruiter profile not found",
      });
    }

    const jobs = await Job.find({
      recruiter: recruiterProfile._id,
    });

    return res.status(200).json({
      success: true,
      jobs,
    });
  } catch (error) {
    console.error("Get my jobs error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

// 4. DELETE JOB (Recruiter)
export const deleteMyJob = async (req, res) => {
  try {
    if (req.role !== "recruiter") {
      return res.status(403).json({
        success: false,
        message: "Only recruiters allowed",
      });
    }

    const { jobId } = req.params;

    const recruiterProfile = await RecruiterProfile.findOne({
      user: req.userId,
    });

    const job = await Job.findById(jobId);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    // Ownership check
    if (
      job.recruiter.toString() !== recruiterProfile._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to delete this job",
      });
    }

    await job.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Job deleted successfully",
    });
  } catch (error) {
    console.error("Delete job error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};