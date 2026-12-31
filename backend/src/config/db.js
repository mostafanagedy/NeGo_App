const mongoose = require("mongoose");

const buildUri = () => {
  if (process.env.MONGODB_URI) return process.env.MONGODB_URI;
  const { MONGODB_USER: user, MONGODB_PASS: pass, MONGODB_HOST: host } = process.env;
  if (user && pass && host) {
    return `mongodb+srv://${encodeURIComponent(user)}:${encodeURIComponent(pass)}@${host}/?retryWrites=true&w=majority`;
  }
  return undefined;
};

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(buildUri(), {
      dbName: process.env.MONGODB_DB || "nego_app",
    });

    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.log(error.message);

    process.exit(1);
  }
};

module.exports = connectDB;
