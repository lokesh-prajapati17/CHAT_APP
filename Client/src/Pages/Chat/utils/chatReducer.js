/** Messages that arrive while the chat is open animate in; loaded history does not. */
const asNew = (message) => ({ ...message, isNew: true });

/** What is left of a message that was deleted for everyone. */
const DELETED = {
  text: "",
  formats: [],
  attachments: [],
  attachment: null,
  deleted: true,
  replyTo: null,
  forwarded: false,
  starred: false,
  reactions: [],
};

export const initialChatState = {
  contacts: [], // what the server found for the search and filter, newest first
  messages: [], // the pages loaded so far, oldest first
  pinnedMessages: [], // of the open chat, oldest pin first; may not be loaded in `messages`
  hasMoreMessages: false, // whether older messages are still on the server
  olderPagesTried: 0, // goes up after each older page, loaded or not
  onlineIds: [],
  typing: {}, // chat id -> ids of the people typing in it right now
  activeContact: null, // a person (maybe with no messages yet) or a group (`isGroup`)
  sidebar: "chats", // or "newChat", "newGroup"
  loadingContacts: true,
  loadingMessages: false,
};

const updateContact = (contacts, contactId, update) =>
  contacts.map((contact) =>
    contact._id === contactId ? { ...contact, ...update(contact) } : contact,
  );

/** Like `updateContact`, but also moves the contact to the top. */
const moveToTop = (contacts, contactId, update) => {
  const contact = contacts.find(({ _id }) => _id === contactId);
  if (!contact) return contacts;
  return [
    { ...contact, ...update(contact) },
    ...contacts.filter((other) => other !== contact),
  ];
};

const isActive = (state, contactId) => state.activeContact?._id === contactId;

/** The chat a message belongs to, for the signed-in user. */
export const getChatId = (message, currentUserId) =>
  message.group ??
  (message.sender === currentUserId ? message.receiver : message.sender);

/** Like `updateContact`, for the open chat. */
const updateActive = (state, contactId, update) =>
  isActive(state, contactId)
    ? { ...state.activeContact, ...update(state.activeContact) }
    : state.activeContact;

/** One handler per thing that can happen in the chat. */
const handlers = {
  chatsLoaded: (state, { contacts }) => ({
    ...state,
    contacts,
    loadingContacts: false,
  }),

  messagesLoaded: (state, { messages, hasMore, pinned }) => ({
    ...state,
    messages,
    pinnedMessages: pinned,
    hasMoreMessages: hasMore,
    loadingMessages: false,
  }),

  /** An older page of `contactId`'s chat: ignored if another chat is open now. */
  olderMessagesLoaded: (state, { contactId, messages, hasMore }) =>
    isActive(state, contactId)
      ? {
          ...state,
          messages: [...messages, ...state.messages],
          hasMoreMessages: hasMore,
          olderPagesTried: state.olderPagesTried + 1,
        }
      : state,

  olderMessagesFailed: (state) => ({
    ...state,
    olderPagesTried: state.olderPagesTried + 1,
  }),

  /** `key` is the loading flag to clear. */
  loadFailed: (state, { key }) => ({ ...state, [key]: false }),

  /** `sidebar` is "chats", "newChat" or "newGroup". */
  sidebarChanged: (state, { sidebar }) => ({ ...state, sidebar }),

  chatOpened: (state, { contact }) => ({
    ...state,
    sidebar: "chats",
    ...(!isActive(state, contact._id) && {
      activeContact: contact,
      messages: [],
      pinnedMessages: [],
      hasMoreMessages: false,
      loadingMessages: true,
    }),
  }),

  chatClosed: (state) => ({ ...state, activeContact: null }),

  /** `chatId` is the person or group it came in. Group notices never count as unread. */
  messageReceived: (state, { message, chatId, fromSelf }) => {
    const isOpen = isActive(state, chatId);
    // The page loading as it arrived may have brought it already.
    if (isOpen && state.messages.some(({ _id }) => _id === message._id)) return state;
    const counts = !isOpen && !fromSelf && !message.system;
    return {
      ...state,
      messages: isOpen ? [...state.messages, asNew(message)] : state.messages,
      contacts: moveToTop(state.contacts, chatId, (contact) => ({
        lastMessage: message,
        unreadCount: contact.unreadCount + (counts ? 1 : 0),
      })),
    };
  },

  // The user may have switched chats while the message was being sent.
  messageSent: (state, { message, contact }) => ({
    ...state,
    messages: isActive(state, contact._id)
      ? [...state.messages, asNew(message)]
      : state.messages,
    contacts: moveToTop(state.contacts, contact._id, () => ({
      lastMessage: message,
    })),
  }),

  /** The signed-in user read this contact's messages. */
  contactRead: (state, { contactId }) => ({
    ...state,
    contacts: updateContact(state.contacts, contactId, () => ({
      unreadCount: 0,
    })),
  }),

  /** A contact read the signed-in user's messages. In a group, member `by` read up to `readAt`. */
  messagesRead: (state, { by, readAt, group }) => {
    if (!group) {
      if (!isActive(state, by)) return state;
      return {
        ...state,
        messages: state.messages.map((message) =>
          message.receiver === by && !message.readAt ? { ...message, readAt } : message,
        ),
      };
    }
    const update = (chat) => ({
      members: chat.members.map((member) =>
        member.user._id === by ? { ...member, lastReadAt: readAt } : member,
      ),
    });
    return {
      ...state,
      activeContact: updateActive(state, group, update),
      contacts: updateContact(state.contacts, group, update),
    };
  },

  /** A group changed: its list entry keeps its last message and unread count. */
  groupUpdated: (state, { group }) => ({
    ...state,
    activeContact: updateActive(state, group._id, () => group),
    contacts: updateContact(state.contacts, group._id, () => group),
  }),

  /** The signed-in user left the group or was removed from it. */
  groupRemoved: (state, { groupId }) => ({
    ...state,
    contacts: state.contacts.filter(({ _id }) => _id !== groupId),
    activeContact: isActive(state, groupId) ? null : state.activeContact,
  }),

  /** A reaction or star changed: `changes` holds the new values. */
  messageChanged: (state, { messageId, ...changes }) => ({
    ...state,
    messages: state.messages.map((message) =>
      message._id === messageId ? { ...message, ...changes } : message,
    ),
  }),

  /** The pins of `contactId`'s chat changed: ignored if another chat is open. */
  pinsChanged: (state, { contactId, pinned }) =>
    isActive(state, contactId) ? { ...state, pinnedMessages: pinned } : state,

  /** Deleted only for the signed-in user. */
  messageHidden: (state, { messageId }) => ({
    ...state,
    messages: state.messages.filter(({ _id }) => _id !== messageId),
    pinnedMessages: state.pinnedMessages.filter(({ _id }) => _id !== messageId),
  }),

  /** The signed-in user cleared the chat. Messages that came in after `clearedAt` stay. */
  chatCleared: (state, { contactId, clearedAt }) => {
    if (!isActive(state, contactId)) return state;
    const isAfter = ({ createdAt }) => new Date(createdAt) > new Date(clearedAt);
    const messages = state.messages.filter(isAfter);
    return {
      ...state,
      messages,
      pinnedMessages: state.pinnedMessages.filter(({ _id }) =>
        messages.some((message) => message._id === _id),
      ),
      hasMoreMessages: false,
    };
  },

  /** Deleted for everyone, so replies stop quoting its text too. */
  messageDeleted: (state, { messageId }) => ({
    ...state,
    pinnedMessages: state.pinnedMessages.filter(({ _id }) => _id !== messageId),
    messages: state.messages.map((message) => {
      if (message._id === messageId) return { ...message, ...DELETED };
      if (message.replyTo?._id !== messageId) return message;
      return {
        ...message,
        replyTo: { ...message.replyTo, text: "", deleted: true },
      };
    }),
  }),

  // Someone who went offline has stopped typing too.
  onlineChanged: (state, { onlineIds }) => ({
    ...state,
    onlineIds,
    typing: Object.fromEntries(
      Object.entries(state.typing)
        .map(([chatId, ids]) => [chatId, ids.filter((id) => onlineIds.includes(id))])
        .filter(([, ids]) => ids.length),
    ),
  }),

  /** `from` started or stopped typing in chat `chatId`. */
  // The same news again (typing goes on being sent) changes nothing.
  typingChanged: (state, { chatId, from, typing }) => {
    const typers = state.typing[chatId] ?? [];
    if (typing === typers.includes(from)) return state;
    const next = { ...state.typing, [chatId]: typing ? [...typers, from] : typers.filter((id) => id !== from) };
    if (!next[chatId].length) delete next[chatId];
    return { ...state, typing: next };
  },
};

export default function chatReducer(state, { type, ...payload }) {
  return handlers[type](state, payload);
}
