import { useCallback, useEffect, useEffectEvent, useReducer } from "react";
import useAuth from "@/hooks/useAuth";
import { connectSocket } from "@/services/socketService";
import toastService from "@/services/toastService";
import chatApiServices from "../Services/chatApiServices";
import { SOCKET_EVENTS } from "../Services/constants";
import chatReducer, { initialChatState } from "../utils/chatReducer";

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

  /** Resolves to true when the message was sent, so the input can clear itself. */
  const sendMessage = async (text) => {
    try {
      const message = await chatApiServices.sendMessage({
        to: activeContactId,
        text,
      });
      dispatch({ type: "messageSent", message, contact: activeContact });
      return true;
    } catch (error) {
      toastService.apiError(error, { title: "Message not sent" });
      return false;
    }
  };

  return { ...state, user, openChat, closeChat, toggleNewChat, sendMessage };
}
