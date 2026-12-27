/** Messages that arrive while the chat is open animate in; loaded history does not. */
const asNew = (message) => ({ ...message, isNew: true });

/** What is left of a message that was deleted for everyone. */
const DELETED = {
  text: "",
  formats: [],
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
  typingIds: [], // people typing to the signed-in user right now
  activeContact: null, // may be someone with no messages yet
  newChatOpen: false,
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

  newChatToggled: (state, { open }) => ({ ...state, newChatOpen: open }),

  chatOpened: (state, { contact }) => ({
    ...state,
    newChatOpen: false,
    ...(!isActive(state, contact._id) && {
      activeContact: contact,
      messages: [],
      pinnedMessages: [],
      hasMoreMessages: false,
      loadingMessages: true,
    }),
  }),

  chatClosed: (state) => ({ ...state, activeContact: null }),

  messageReceived: (state, { message }) => {
    const isOpen = isActive(state, message.sender);
    return {
      ...state,
      messages: isOpen ? [...state.messages, asNew(message)] : state.messages,
      contacts: moveToTop(state.contacts, message.sender, (contact) => ({
        lastMessage: message,
        unreadCount: isOpen ? 0 : contact.unreadCount + 1,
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

  /** A contact read the signed-in user's messages. */
  messagesRead: (state, { by, readAt }) =>
    isActive(state, by)
      ? {
          ...state,
          messages: state.messages.map((message) =>
            message.receiver === by && !message.readAt
              ? { ...message, readAt }
              : message,
          ),
        }
      : state,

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
    typingIds: state.typingIds.filter((id) => onlineIds.includes(id)),
  }),

  typingChanged: (state, { from, typing }) => {
    const others = state.typingIds.filter((id) => id !== from);
    if (!typing && others.length === state.typingIds.length) return state;
    return { ...state, typingIds: typing ? [...others, from] : others };
  },
};

export default function chatReducer(state, { type, ...payload }) {
  return handlers[type](state, payload);
}
