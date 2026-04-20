import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import User from "./models/user.model.js";
import dns from "dns";

dotenv.config();

// Fix DNS issue for MongoDB Atlas
dns.setServers(["1.1.1.1", "8.8.8.8"]);

const createAdmins = async () => {
  await mongoose.connect(process.env.MONGO_URI);

  const admins = [
    {
      fullName: "Fakhar Fazillat",
      email: "fakharfazillat00@gmail.com",
      password: "admin123",
    },
    {
      fullName: "Shehrbano",
      email: "shehrbano519@gmail.com",
      password: "admin123",
    },
    {
      fullName: "Shahzad Akbar",
      email: "shahzadakbar369@gmail.com",
      password: "admin123",
    },
  ];

  for (let admin of admins) {
    const existing = await User.findOne({ email: admin.email });

    if (existing) {
      console.log(`${admin.email} already exists`);
      continue;
    }

    const hashedPassword = await bcrypt.hash(admin.password, 10);

    await User.create({
      fullName: admin.fullName,
      email: admin.email.toLowerCase(),
      password: hashedPassword,
      role: "admin",
      isVerified: true,
    });

    console.log(`${admin.email} created`);
  }

  process.exit();
};

createAdmins();