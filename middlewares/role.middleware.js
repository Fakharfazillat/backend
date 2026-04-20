export const isRecruiter = (req, res, next) => {
  if (req.role !== "recruiter") {
    return res.status(403).json({
      success: false,
      message: "Access denied: Recruiters only",
    });
  }
  next();
};

export const isCandidate = (req, res, next) => {
  if (req.role !== "candidate") {
    return res.status(403).json({
      success: false,
      message: "Access denied: Candidates only",
    });
  }
  next();
};

export const isAdmin = (req, res, next) => {
  if (req.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Access denied: Admin only",
    });
  }
  next();
};