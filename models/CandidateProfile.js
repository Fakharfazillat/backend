import mongoose from "mongoose";

const candidateProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true
    },

    education: {
      degree: String,
      institute: String,
      year: Number
    },

    skills: {
      type: [String],
      default: []
    },

    experience: {
      years: Number,
      description: String
    },

    resumeUrl: {
      type: String
    },

    aiScore: {
      type: Number,
      default: 0
    },

    profileCompleted: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

export default mongoose.model("CandidateProfile", candidateProfileSchema);