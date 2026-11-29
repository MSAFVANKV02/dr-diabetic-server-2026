import jwt from "jsonwebtoken";

export const generateToken = async (payload) => {
  const { expiresIn } = await getJwtExpiry(payload.id);

  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn,
  });
};

export const getJwtExpiry = async (userId) => {
  const settings = await Settings.findOne();

  // fallback default
  if (!settings) {
    return {
      expiresIn: "8h",
      cookieMaxAge: 8 * 60 * 60 * 1000,
    };
  }

  const attendanceSettings = getUserAttendanceSettings(settings, userId);

  const jwtExpiry = attendanceSettings.jwtExpiry || {};

  const expiryType = jwtExpiry.type || settings.jwtExpiryType || "hour";

  // ==========================
  // HOUR BASED
  // ==========================

  if (expiryType === "hour") {
    const hours = jwtExpiry.hours || settings.jwtExpiryHours || 8;

    return {
      expiresIn: `${hours}h`,
      cookieMaxAge: hours * 60 * 60 * 1000,
    };
  }

  // ==========================
  // TIME BASED
  // ==========================

  const now = new Date();

  const endTime = jwtExpiry.endTime || settings.endTime || "18:00";

  const [endHour, endMinute] = endTime.split(":").map(Number);

  const expiryDate = new Date();

  expiryDate.setHours(endHour);
  expiryDate.setMinutes(endMinute);
  expiryDate.setSeconds(0);

  // If time passed -> next day
  if (expiryDate <= now) {
    expiryDate.setDate(expiryDate.getDate() + 1);
  }

  const diffMs = expiryDate.getTime() - now.getTime();

  const expiresInSeconds = Math.floor(diffMs / 1000);

  return {
    expiresIn: expiresInSeconds,
    cookieMaxAge: diffMs,
  };
};
