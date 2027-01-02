import mongoose from "mongoose";

const attachmentSchema = new mongoose.Schema(
  {
    kind: { type: String, enum: ["image", "video", "file"], required: true },
    url: { type: String, required: true },
    name: String,
    size: Number,
  },
  { _id: false }
);

/** What happened in a group, shown in the chat as a notice: "Riya added Aman". */
export const SYSTEM_ACTIONS = [
  "created", "added", "removed", "left", "promoted", "demoted",
  "renamed", "description", "photo", "settings",
];

const systemSchema = new mongoose.Schema(
  {
    action: { type: String, enum: SYSTEM_ACTIONS, required: true },
    targets: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }], // the people it was done to
    value: String, // a new name, or a setting such as "sendMessages:admins"
  },
  { _id: false }
);

/** The files of a message, also of one sent when a message could only have one. */
export const getAttachments = ({ attachment, attachments }) =>
  attachments?.length ? attachments : [attachment].filter(Boolean);

const messageSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // A message goes to one person (`receiver`) or to a group (`group`).
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      required: [
        function () {
          return !this.group;
        },
        "Receiver is required",
      ],
    },
    group: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Group",
      default: null,
    },
    // Set on group notices, sent by whoever did it
    system: {
      type: systemSchema,
      default: undefined,
    },
    text: {
      type: String,
      required: [
        function () {
          return !getAttachments(this).length && !this.system;
        },
        "Message text is required",
      ],
      trim: true,
      // Browsers send form data with "\r\n", which would move the positions in `formats`
      set: (text) => text?.replaceAll?.("\r\n", "\n"),
    },
    // How parts of the text look, as positions in it
    formats: [
      {
        _id: false,
        mark: { type: String, enum: ["bold", "italic", "underline", "strike", "code", "list"], required: true },
        from: { type: Number, min: 0, required: true },
        to: { type: Number, min: 0, required: true },
      },
    ],
    attachments: [attachmentSchema],
    // Only in messages sent before there could be several files: read them with getAttachments
    attachment: {
      type: attachmentSchema,
      default: undefined,
    },
    // Set when the receiver opens the conversation; null = unread
    readAt: {
      type: Date,
      default: null,
    },
    replyTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Message",
      default: null,
    },
    forwarded: {
      type: Boolean,
      default: false,
    },
    // At most one per person
    reactions: [
      {
        _id: false,
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        emoji: String,
      },
    ],
    // Pinned for both people in the chat; null = not pinned
    pinnedAt: {
      type: Date,
      default: null,
    },
    // Private: never sent to clients, which get `starred` for themselves instead
    starredBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    // Deleted for everyone: the message stays, without its content
    deleted: {
      type: Boolean,
      default: false,
    },
    // Private: people who deleted it only for themselves
    deletedFor: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        delete ret.__v;
        delete ret.starredBy;
        delete ret.deletedFor;
        return ret;
      },
    },
  }
);

messageSchema.index({ sender: 1, receiver: 1, createdAt: 1 });
messageSchema.index({ receiver: 1, createdAt: 1 });
messageSchema.index({ group: 1, createdAt: -1, _id: -1 });
// Find whether a file is still used, when its message is deleted
messageSchema.index({ "attachments.url": 1 }, { sparse: true });
messageSchema.index({ "attachment.url": 1 }, { sparse: true });

/**
 * Marks the messages `me` deleted for themselves as `hidden` and sorts them last, newest first
 * otherwise. So the first message of a chat is its newest visible one, if there is any.
 */
const visibleFirst = (me) => [
  { $set: { hidden: { $in: [me, { $ifNull: ["$deletedFor", []] }] } } },
  { $sort: { hidden: 1, createdAt: -1 } },
];

/**
 * One entry per person `userId` has chatted with, keyed by that person's id:
 * { lastMessage, unreadCount, lastActivityAt }. Newest first. `unreadOnly` leaves out read
 * conversations. A cleared chat stays, with `lastMessage` null.
 */
messageSchema.statics.getConversationSummaries = async function (userId, { unreadOnly = false } = {}) {
  const me = new mongoose.Types.ObjectId(String(userId));
  const summaries = await this.aggregate([
    { $match: { $or: [{ sender: me }, { receiver: me }], group: null } },
    ...visibleFirst(me),
    {
      $group: {
        _id: { $cond: [{ $eq: ["$sender", me] }, "$receiver", "$sender"] },
        lastMessage: {
          $first: {
            $cond: [
              "$hidden",
              null,
              {
                _id: "$_id",
                sender: "$sender",
                text: "$text",
                attachments: "$attachments",
                attachment: "$attachment",
                deleted: "$deleted",
                createdAt: "$createdAt",
              },
            ],
          },
        },
        lastActivityAt: { $max: "$createdAt" },
        unreadCount: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $not: ["$hidden"] },
                  { $eq: ["$receiver", me] },
                  { $eq: [{ $ifNull: ["$readAt", null] }, null] },
                  { $ne: ["$deleted", true] },
                ],
              },
              1,
              0,
            ],
          },
        },
      },
    },
    ...(unreadOnly ? [{ $match: { unreadCount: { $gt: 0 } } }] : []),
    { $sort: { lastActivityAt: -1 } },
  ]);
  return new Map(summaries.map(({ _id, ...summary }) => [String(_id), summary]));
};

/**
 * Like getConversationSummaries, for groups: `groups` is [{ _id, lastReadAt }], the signed-in
 * user's groups with when they last read each. Keyed by group id. Notices are never unread.
 */
messageSchema.statics.getGroupSummaries = async function (userId, groups) {
  if (!groups.length) return new Map();
  const me = new mongoose.Types.ObjectId(String(userId));
  const lastRead = Object.fromEntries(groups.map(({ _id, lastReadAt }) => [String(_id), lastReadAt]));
  const summaries = await this.aggregate([
    { $match: { group: { $in: groups.map(({ _id }) => _id) } } },
    ...visibleFirst(me),
    {
      $group: {
        _id: "$group",
        lastMessage: {
          $first: {
            $cond: [
              "$hidden",
              null,
              {
                _id: "$_id",
                sender: "$sender",
                text: "$text",
                attachments: "$attachments",
                attachment: "$attachment",
                deleted: "$deleted",
                system: "$system",
                createdAt: "$createdAt",
              },
            ],
          },
        },
        lastActivityAt: { $max: "$createdAt" },
        unreadCount: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $not: ["$hidden"] },
                  { $ne: ["$sender", me] },
                  { $ne: ["$deleted", true] },
                  { $eq: [{ $ifNull: ["$system", null] }, null] },
                  { $gt: ["$createdAt", { $getField: { field: { $toString: "$group" }, input: { $literal: lastRead } } }] },
                ],
              },
              1,
              0,
            ],
          },
        },
      },
    },
  ]);
  return new Map(summaries.map(({ _id, ...summary }) => [String(_id), summary]));
};

const Message = mongoose.model("Message", messageSchema);

export default Message;
