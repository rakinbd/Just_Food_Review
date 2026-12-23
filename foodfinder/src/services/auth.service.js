import bcrypt from "bcryptjs";
import { User, Setting } from "@/models";
import { AppError } from "@/lib/errors";

const DUMMY_HASH = bcrypt.hashSync("timing-equaliser", 12);

export async function register({ password, username, role = "reviewer" }) {
  const settings = await Setting.findOne();
  if (settings && !settings.registrationOpen) throw new AppError("Registration is currently closed", 403);
  if (await User.exists({ username })) {
    throw new AppError("This username is already taken", 409);
  }
  return User.create({
    name: username,
    username,
    email: `${username}@reviewer.local`,
    role: role === "owner" ? "owner" : "reviewer",
    passwordHash: await bcrypt.hash(password, 12),
  });
}

export async function authenticate({ identifier, email, password, role }) {
  const loginKey = (identifier || email || "").trim().toLowerCase();
  const user = await User.findOne({
    $or: [{ email: loginKey }, { username: loginKey }],
  }).select("+passwordHash");
  const valid = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !valid) throw new AppError("Incorrect username/email or password", 401);
  if (user.suspended) throw new AppError("This account has been suspended", 403);
  if (user.role !== "admin" && user.role !== role) throw new AppError(`This account is registered as ${user.role === "owner" ? "an owner" : "a reviewer"}`, 403);
  return user;
}

export async function updateProfile(userId, { businessName, businessPhone, businessAddress, ...data }) {
  await User.findByIdAndUpdate(userId, { ...data, business: { name: businessName, phone: businessPhone, address: businessAddress } });
}

export async function changePassword(userId, { currentPassword, newPassword }) {
  const user = await User.findById(userId).select("+passwordHash");
  if (!(await bcrypt.compare(currentPassword, user.passwordHash))) throw new AppError("Current password is incorrect", 403);
  user.passwordHash = await bcrypt.hash(newPassword, 12);
  user.sessionVersion += 1; // signs out other devices
  await user.save();
  return user;
}
