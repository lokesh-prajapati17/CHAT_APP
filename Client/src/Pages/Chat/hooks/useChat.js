import { useCallback, useEffect, useEffectEvent, useReducer } from "react";
import useAuth from "@/hooks/useAuth";
import { connectSocket } from "@/services/socketService";
import toastService from "@/services/toastService";
import chatApiServices from "../Services/chatApiServices";
import { SOCKET_EVENTS } from "../Services/constants";
import chatReducer, { initialChatState } from "../utils/chatReducer";

/** Runs a user's action. Resolves to true if it worked, or shows why it did not. */
const attempt = async (errorTitle, action) => {
  try {
    await action();
    return true;
  } catch (error) {
    toastService.apiError(error, { title: errorTitle });
    return false;
  }
};

/** Contacts, the open conversation and live updates for the signed-in user. */
export default function useChat() {
  const { user } = useAuth();
  const userId = user._id;
  const [state, dispatch] = useReducer(chatReducer, initialChatState);
  const { contacts, activeContact } = state;
  const activeContactId = activeContact?._id;

  const handleLoadError = (key) => (error) => {
    if (error.isCanceled) return;
    toastService.apiError(error);
    dispatch({ type: "loadFailed", key });
  };

  const getChats = useCallback(
    (config) =>
      chatApiServices
        .getChats(config)
        .then((chats) => dispatch({ type: "chatsLoaded", contacts: chats }))
        .catch(handleLoadError("loadingContacts")),
    [],
  );

  // A failure here only delays the ticks; opening the chat again retries it.
  const readMessages = useCallback(
    (contactId) =>
      chatApiServices
        .readMessages(contactId)
        .then(() => dispatch({ type: "contactRead", contactId }))
        .catch(() => {}),
    [],
  );

  useEffect(() => {
    const controller = new AbortController();
    getChats({ signal: controller.signal });
    return () => controller.abort();
  }, [getChats]);

  useEffect(() => {
    if (!activeContactId) return undefined;
    const controller = new AbortController();
    chatApiServices
      .getMessages(activeContactId, { signal: controller.signal })
      .then((messages) => {
        dispatch({ type: "messagesLoaded", messages });
        readMessages(activeContactId);
      })
      .catch(handleLoadError("loadingMessages"));
    return () => controller.abort();
  }, [activeContactId, readMessages]);

  const onNewMessage = useEffectEvent(async (message) => {
    dispatch({ type: "messageReceived", message });
    if (message.sender === activeContactId) await readMessages(message.sender);
    // First message from someone new: load them into the chat list.
    if (!contacts.some(({ _id }) => _id === message.sender)) getChats();
  });

  const onMessagesRead = useEffectEvent((payload) =>
    dispatch({ type: "messagesRead", ...payload }),
  );

  const onMessageReaction = useEffectEvent((payload) =>
    dispatch({ type: "messageChanged", ...payload }),
  );

  // Reloading the chats updates their last message and unread count.
  const onMessageDeleted = useEffectEvent(({ messageId }) => {
    dispatch({ type: "messageDeleted", messageId });
    getChats();
  });

  const onOnlineUsers = useEffectEvent((onlineIds) =>
    dispatch({ type: "onlineChanged", onlineIds }),
  );

  // Picks up whatever arrived while the connection was down.
  const onReconnect = useEffectEvent(() => getChats());

  useEffect(() => {
    const socket = connectSocket(userId);
    const listeners = {
      [SOCKET_EVENTS.NEW_MESSAGE]: (message) => onNewMessage(message),
      [SOCKET_EVENTS.MESSAGES_READ]: (payload) => onMessagesRead(payload),
      [SOCKET_EVENTS.MESSAGE_REACTION]: (payload) => onMessageReaction(payload),
      [SOCKET_EVENTS.MESSAGE_DELETED]: (payload) => onMessageDeleted(payload),
      [SOCKET_EVENTS.ONLINE_USERS]: (onlineIds) => onOnlineUsers(onlineIds),
    };
    const handleReconnect = () => onReconnect();

    Object.entries(listeners).forEach(([event, fn]) => socket.on(event, fn));
    socket.io.on("reconnect", handleReconnect);
    return () => {
      Object.entries(listeners).forEach(([event, fn]) => socket.off(event, fn));
      socket.io.off("reconnect", handleReconnect);
    };
  }, [userId]);

  const openChat = useCallback(
    (contact) => dispatch({ type: "chatOpened", contact }),
    [],
  );
  const closeChat = () => dispatch({ type: "chatClosed" });
  const toggleNewChat = (open) => dispatch({ type: "newChatToggled", open });

  /** `content` is { text, formats, replyTo, file }. */
  const sendMessage = (content) =>
    attempt("Message not sent", async () => {
      const message = await chatApiServices.sendMessage({
        to: activeContactId,
        ...content,
      });
      dispatch({ type: "messageSent", message, contact: activeContact });
    });

  const forwardMessage = (messageId, users) =>
    attempt("Message not forwarded", async () => {
      const messages = await chatApiServices.forwardMessage(
        messageId,
        users.map(({ _id }) => _id),
      );
      messages.forEach((message) =>
        dispatch({
          type: "messageSent",
          message,
          contact: users.find(({ _id }) => _id === message.receiver),
        }),
      );
      toastService.success("Message forwarded");
    });

  /** Choosing the emoji already used takes it back. */
  const reactToMessage = useCallback(
    ({ _id, reactions = [] }, emoji) =>
      attempt("Reaction not saved", async () => {
        const isSame = reactions.some((r) => r.user === userId && r.emoji === emoji);
        const changed = await chatApiServices.reactToMessage(_id, isSame ? null : emoji);
        dispatch({ type: "messageChanged", ...changed });
      }),
    [userId],
  );

  const toggleStar = ({ _id, starred }) =>
    attempt("Star not saved", async () => {
      const changed = await chatApiServices.starMessage(_id, !starred);
      dispatch({ type: "messageChanged", ...changed });
    });

  const deleteMessage = (messageId, everyone) =>
    attempt("Message not deleted", async () => {
      await chatApiServices.deleteMessage(messageId, everyone);
      dispatch({ type: everyone ? "messageDeleted" : "messageHidden", messageId });
      getChats();
    });

  return {
    ...state,
    user,
    openChat,
    closeChat,
    toggleNewChat,
    sendMessage,
    forwardMessage,
    reactToMessage,
    toggleStar,
    deleteMessage,
  };
}
