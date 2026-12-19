import mongoose from "mongoose";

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
      required: [true, "Message text is required"],
      trim: true,
    },
    // Set when the receiver opens the conversation; null = unread
    readAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        delete ret.__v;
        return ret;
      },
    },
  }
);

messageSchema.index({ sender: 1, receiver: 1, createdAt: 1 });
messageSchema.index({ receiver: 1, createdAt: 1 });

/**
 * One entry per person `userId` has chatted with, keyed by that person's id:
 * { lastMessage, unreadCount }.
 */
messageSchema.statics.getConversationSummaries = async function (userId) {
  const me = new mongoose.Types.ObjectId(String(userId));
  const summaries = await this.aggregate([
    { $match: { $or: [{ sender: me }, { receiver: me }] } },
    { $sort: { createdAt: -1 } },
    {
      $group: {
        _id: { $cond: [{ $eq: ["$sender", me] }, "$receiver", "$sender"] },
        lastMessage: {
          $first: { _id: "$_id", sender: "$sender", text: "$text", createdAt: "$createdAt" },
        },
        unreadCount: {
          $sum: {
            $cond: [
              { $and: [{ $eq: ["$receiver", me] }, { $eq: [{ $ifNull: ["$readAt", null] }, null] }] },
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
