export const initialChatState = {
  contacts: [],
  messages: [],
  onlineIds: [],
  activeContactId: null,
  loadingContacts: true,
  loadingMessages: false,
};

const updateContact = (contacts, contactId, update) =>
  contacts.map((contact) =>
    contact._id === contactId ? { ...contact, ...update(contact) } : contact,
  );

/** One handler per thing that can happen in the chat. */
const handlers = {
  usersLoaded: (state, { contacts }) => ({
    ...state,
    contacts,
    loadingContacts: false,
  }),

  messagesLoaded: (state, { messages }) => ({
    ...state,
    messages,
    loadingMessages: false,
  }),

  /** `key` is the loading flag to clear. */
  loadFailed: (state, { key }) => ({ ...state, [key]: false }),

  chatOpened: (state, { contactId }) =>
    contactId === state.activeContactId
      ? state
      : {
          ...state,
          activeContactId: contactId,
          messages: [],
          loadingMessages: true,
        },

  chatClosed: (state) => ({ ...state, activeContactId: null }),

  messageReceived: (state, { message }) => {
    const isOpen = message.sender === state.activeContactId;
    return {
      ...state,
      messages: isOpen ? [...state.messages, message] : state.messages,
      contacts: updateContact(state.contacts, message.sender, (contact) => ({
        lastMessage: message,
        unreadCount: isOpen ? 0 : contact.unreadCount + 1,
      })),
    };
  },

  // The user may have switched chats while the message was being sent.
  messageSent: (state, { message }) => ({
    ...state,
    messages:
      message.receiver === state.activeContactId
        ? [...state.messages, message]
        : state.messages,
    contacts: updateContact(state.contacts, message.receiver, () => ({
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
    by === state.activeContactId
      ? {
          ...state,
          messages: state.messages.map((message) =>
            message.receiver === by && !message.readAt
              ? { ...message, readAt }
              : message,
          ),
        }
      : state,

  onlineChanged: (state, { onlineIds }) => ({ ...state, onlineIds }),
};

export default function chatReducer(state, { type, ...payload }) {
  return handlers[type](state, payload);
}
