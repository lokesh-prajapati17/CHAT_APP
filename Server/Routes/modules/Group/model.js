import mongoose from "mongoose";

export const SETTING_VALUES = ["all", "admins"]; // who may do it
export const MAX_GROUP_MEMBERS = 256;
export const MAX_GROUP_NAME = 100;
export const MAX_GROUP_DESCRIPTION = 500;

/** Fills in what the client shows of members and former members (old messages need their names). */
const PERSON_FIELDS = "fullName username avatarImage about";
export const WITH_PEOPLE = [
  { path: "members.user", select: PERSON_FIELDS },
  { path: "pastMembers", select: PERSON_FIELDS },
];

const memberSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    // One owner (the creator, until they leave); admins manage members and settings.
    role: { type: String, enum: ["owner", "admin", "member"], default: "member" },
    addedAt: { type: Date, default: Date.now },
    // Messages up to here are read by this member: gives unread counts and read ticks.
    lastReadAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const setting = (fallback) => ({ type: String, enum: SETTING_VALUES, default: fallback });

const groupSchema = new mongoose.Schema(
  {
    // The controller checks and trims these, within the limits above.
    name: { type: String, required: true },
    description: { type: String, default: "" },
    avatarImage: { type: String, default: "" },
    members: [memberSchema],
    // People who left or were removed: their old messages still show their names.
    pastMembers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    settings: {
      editInfo: setting("all"),
      sendMessages: setting("all"),
      addMembers: setting("admins"),
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        delete ret.__v;
        ret.isGroup = true;
        return ret;
      },
    },
  },
);

groupSchema.index({ "members.user": 1 });

/** The member entry of `userId`, or undefined. Works with populated members too. */
groupSchema.methods.memberOf = function (userId) {
  return this.members.find(({ user }) => String(user?._id ?? user) === String(userId));
};

groupSchema.methods.isAdmin = function (userId) {
  return ["owner", "admin"].includes(this.memberOf(userId)?.role);
};

/** Whether `userId` may do what `setting` (editInfo, sendMessages, addMembers) controls. */
groupSchema.methods.allows = function (userId, setting) {
  return this.settings[setting] === "all" ? Boolean(this.memberOf(userId)) : this.isAdmin(userId);
};

/** Ids of the members, as strings, without `exceptId`. */
groupSchema.methods.memberIds = function (exceptId) {
  return this.members
    .map(({ user }) => String(user?._id ?? user))
    .filter((id) => id !== String(exceptId));
};

groupSchema.methods.withPeople = function () {
  return this.populate(WITH_PEOPLE);
};

const Group = mongoose.model("Group", groupSchema);

export default Group;
