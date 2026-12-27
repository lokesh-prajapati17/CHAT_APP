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

const messageSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    text: {
      type: String,
      required: [
        function () {
          return !this.attachment;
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
    attachment: {
      type: attachmentSchema,
      default: null,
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
// Finds whether a file is still used, when its message is deleted
messageSchema.index({ "attachment.url": 1 }, { sparse: true });

/**
 * One entry per person `userId` has chatted with, keyed by that person's id:
 * { lastMessage, unreadCount }. Newest first. `unreadOnly` leaves out read conversations.
 */
messageSchema.statics.getConversationSummaries = async function (userId, { unreadOnly = false } = {}) {
  const me = new mongoose.Types.ObjectId(String(userId));
  const summaries = await this.aggregate([
    { $match: { $or: [{ sender: me }, { receiver: me }], deletedFor: { $ne: me } } },
    { $sort: { createdAt: -1 } },
    {
      $group: {
        _id: { $cond: [{ $eq: ["$sender", me] }, "$receiver", "$sender"] },
        lastMessage: {
          $first: {
            _id: "$_id",
            sender: "$sender",
            text: "$text",
            attachment: "$attachment",
            deleted: "$deleted",
            createdAt: "$createdAt",
          },
        },
        unreadCount: {
          $sum: {
            $cond: [
              {
                $and: [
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
    { $sort: { "lastMessage.createdAt": -1 } },
  ]);
  return new Map(summaries.map(({ _id, ...summary }) => [String(_id), summary]));
};

const Message = mongoose.model("Message", messageSchema);

export default Message;
