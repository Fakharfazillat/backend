import Job from "../models/job.js";
import RecruiterProfile from "../models/RecruiterProfile.js";

// 1. CREATE JOB (Recruiter only)
export const createJob = async (req, res) => {
  try {
    // Extra safety
    if (req.role !== "recruiter") {
      return res.status(403).json({
        success: false,
        message: "Only recruiters can post jobs",
      });
    }

    const {
      title,
      description,
      skillsRequired,
      location,
      jobType,
      experienceLevel,
      salaryRange,
      deadline,
    } = req.body;

    // Validation
    if (!title || !description || !skillsRequired || !location || !jobType) {
      return res.status(400).json({
        success: false,
        message: "Required fields missing",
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

    const job = await Job.create({
      recruiter: recruiterProfile._id,
      title,
      description,
      skillsRequired,
      location,
      jobType,
      experienceLevel,
      salaryRange,
      deadline,
    });

    return res.status(201).json({
      success: true,
      message: "Job posted successfully",
      job,
    });
  } catch (error) {
    console.error("Create job error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error creating job",
    });
  }
};

// 2. GET ALL JOBS (Public / Candidate)
export const getAllJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ isActive: true }).populate(
      "recruiter",
      "companyName",
    );

    return res.status(200).json({
      success: true,
      jobs,
    });
  } catch (error) {
    console.error("Get jobs error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error fetching jobs",
    });
  }
};

// 3. GET SINGLE JOB
export const getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate(
      "recruiter",
      "companyName companyLocation",
    );

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    return res.status(200).json({
      success: true,
      job,
    });
  } catch (error) {
    console.error("Get job error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

// 4. DELETE JOB (Recruiter only)
export const deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    // Only owner recruiter can delete
    if (job.recruiter.toString() !== req.userId) {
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

// 5. UPDATE JOB (Recruiter only)
export const updateJob = async (req, res) => {
  try {
    // Extra safety
    if (req.role !== "recruiter") {
      return res.status(403).json({
        success: false,
        message: "Only recruiters can update jobs",
      });
    }

    const jobId = req.params.id;
    const {
      title,
      description,
      skillsRequired,
      location,
      jobType,
      experienceLevel,
      salaryRange,
      deadline,
    } = req.body;

    const job = await Job.findById(jobId);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    // Only owner recruiter can update
    if (job.recruiter.toString() !== req.userId) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this job",
      });
    }

    // Update fields if provided
    if (title !== undefined) job.title = title;
    if (description !== undefined) job.description = description;
    if (skillsRequired !== undefined) job.skillsRequired = skillsRequired;
    if (location !== undefined) job.location = location;
    if (jobType !== undefined) job.jobType = jobType;
    if (experienceLevel !== undefined) job.experienceLevel = experienceLevel;
    if (salaryRange !== undefined) job.salaryRange = salaryRange;
    if (deadline !== undefined) job.deadline = deadline;

    await job.save();

    return res.status(200).json({
      success: true,
      message: "Job updated successfully",
      job,
    });
  } catch (error) {
    console.error("Update job error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error updating job",
    });
  }
};
