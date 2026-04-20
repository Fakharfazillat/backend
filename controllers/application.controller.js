import Application from "../models/Application.js";
import Job from "../models/job.js";
import CandidateProfile from "../models/CandidateProfile.js";
import RecruiterProfile from "../models/RecruiterProfile.js";

// 1. APPLY JOB (Candidate)
export const applyJob = async (req, res) => {
  try {
    // Role check
    if (req.role !== "candidate") {
      return res.status(403).json({
        success: false,
        message: "Only candidates can apply",
      });
    }

    const { jobId } = req.body;

    if (!jobId) {
      return res.status(400).json({
        success: false,
        message: "Job ID required",
      });
    }

    // Check job
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    // Prevent applying to inactive job
    if (!job.isActive) {
      return res.status(400).json({
        success: false,
        message: "Job is not active",
      });
    }

    // Get candidate profile
    const candidateProfile = await CandidateProfile.findOne({
      user: req.userId,
    });

    if (!candidateProfile) {
      return res.status(404).json({
        success: false,
        message: "Candidate profile not found",
      });
    }

    // Prevent duplicate apply
    const alreadyApplied = await Application.findOne({
      job: jobId,
      candidate: candidateProfile._id,
    });

    if (alreadyApplied) {
      return res.status(400).json({
        success: false,
        message: "Already applied to this job",
      });
    }

    // Create application
    const application = await Application.create({
      job: jobId,
      candidate: candidateProfile._id,
    });

    // Increase job count
    job.applicationsCount += 1;
    await job.save();

    return res.status(201).json({
      success: true,
      message: "Applied successfully",
      application,
    });
  } catch (error) {
    console.error("Apply job error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

// 2. GET MY APPLICATIONS (Candidate)
export const getMyApplications = async (req, res) => {
  try {
    if (req.role !== "candidate") {
      return res.status(403).json({
        success: false,
        message: "Only candidates can view applications",
      });
    }

    const candidateProfile = await CandidateProfile.findOne({
      user: req.userId,
    });

    if (!candidateProfile) {
      return res.status(404).json({
        success: false,
        message: "Candidate profile not found",
      });
    }

    const applications = await Application.find({
      candidate: candidateProfile._id,
    })
      .populate("job", "title location jobType");

    return res.status(200).json({
      success: true,
      applications,
    });
  } catch (error) {
    console.error("Get applications error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

// 3. GET APPLICANTS FOR A JOB (Recruiter)
export const getApplicantsForJob = async (req, res) => {
  try {
    if (req.role !== "recruiter") {
      return res.status(403).json({
        success: false,
        message: "Only recruiters can view applicants",
      });
    }

    const jobId = req.params.jobId;

    const recruiterProfile = await RecruiterProfile.findOne({
      user: req.userId,
    });

    if (!recruiterProfile) {
      return res.status(404).json({
        success: false,
        message: "Recruiter profile not found",
      });
    }

    const job = await Job.findById(jobId);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    // Ownership check
    if (!job.recruiter || !job.recruiter.equals(recruiterProfile._id)) {
      return res.status(403).json({
        success: false,
        message: "Not authorized",
      });
    }

    const applications = await Application.find({ job: jobId })
      .populate({
        path: "candidate",
        populate: {
          path: "user",
          select: "fullName email",
        },
      });

    return res.status(200).json({
      success: true,
      applications,
    });
  } catch (error) {
    console.error("Get applicants error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

// 4. UPDATE APPLICATION STATUS (Recruiter)
export const updateApplicationStatus = async (req, res) => {
  try {
    if (req.role !== "recruiter") {
      return res.status(403).json({
        success: false,
        message: "Only recruiters can update status",
      });
    }

    const { applicationId, status } = req.body;

    const validStatus = ["applied", "shortlisted", "interview", "rejected"];

    if (!validStatus.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status",
      });
    }

    const application = await Application.findById(applicationId).populate("job");

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    if (!application.job) {
      return res.status(400).json({
        success: false,
        message: "Job data missing",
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

    // Ownership check
    if (
      !application.job.recruiter ||
      !application.job.recruiter.equals(recruiterProfile._id)
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized",
      });
    }

    application.status = status;
    await application.save();

    return res.status(200).json({
      success: true,
      message: "Status updated successfully",
      application,
    });
  } catch (error) {
    console.error("Update status error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};