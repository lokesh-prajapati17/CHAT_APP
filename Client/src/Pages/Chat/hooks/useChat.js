import { useCallback, useEffect, useEffectEvent, useReducer } from "react";
import { toast } from "react-toastify";
import useAuth from "@/hooks/useAuth";
import { connectSocket } from "@/services/socketService";
import chatApiServices from "../Services/chatApiServices";
import { SOCKET_EVENTS } from "../Services/constants";
import chatReducer, { initialChatState } from "../utils/chatReducer";

/** Contacts, the open conversation and live updates for the signed-in user. */
export default function useChat() {
  const { user } = useAuth();
  const userId = user._id;
  const [state, dispatch] = useReducer(chatReducer, initialChatState);
  const { contacts, activeContactId, loadingContacts } = state;

  const handleLoadError = (key) => (error) => {
    if (error.isCanceled) return;
    toast.error(error.message);
    dispatch({ type: "loadFailed", key });
  };

  const getUsers = useCallback(
    (config) =>
      chatApiServices
        .getUsers(userId, config)
        .then((users) => dispatch({ type: "usersLoaded", contacts: users }))
        .catch(handleLoadError("loadingContacts")),
    [userId],
  );

  // A failure here only delays the ticks; opening the chat again retries it.
  const readMessages = useCallback(
    (contactId) =>
      chatApiServices
        .readMessages({ userId, contactId })
        .then(() => dispatch({ type: "contactRead", contactId }))
        .catch(() => {}),
    [userId],
  );

  useEffect(() => {
    const controller = new AbortController();
    getUsers({ signal: controller.signal });
    return () => controller.abort();
  }, [getUsers]);

  useEffect(() => {
    if (!activeContactId) return undefined;
    const controller = new AbortController();
    chatApiServices
      .getMessages(
        { from: userId, to: activeContactId },
        { signal: controller.signal },
      )
      .then((messages) => {
        dispatch({ type: "messagesLoaded", messages });
        readMessages(activeContactId);
      })
      .catch(handleLoadError("loadingMessages"));
    return () => controller.abort();
  }, [userId, activeContactId, readMessages]);

  const onNewMessage = useEffectEvent((message) => {
    dispatch({ type: "messageReceived", message });
    if (message.sender === activeContactId) readMessages(message.sender);
  });

  const onMessagesRead = useEffectEvent((payload) =>
    dispatch({ type: "messagesRead", ...payload }),
  );

  // Reload the list only when someone who just signed up is missing from it.
  const onOnlineUsers = useEffectEvent((onlineIds) => {
    dispatch({ type: "onlineChanged", onlineIds });
    const knownIds = new Set([userId, ...contacts.map(({ _id }) => _id)]);
    if (!loadingContacts && onlineIds.some((id) => !knownIds.has(id))) {
      getUsers();
    }
  });

  // Picks up whatever arrived while the connection was down.
  const onReconnect = useEffectEvent(() => getUsers());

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
    (contactId) => dispatch({ type: "chatOpened", contactId }),
    [],
  );
  const closeChat = useCallback(() => dispatch({ type: "chatClosed" }), []);

  /** Resolves to true when the message was sent, so the input can clear itself. */
  const sendMessage = async (text) => {
    try {
      const message = await chatApiServices.sendMessage({
        from: userId,
        to: activeContactId,
        text,
      });
      dispatch({ type: "messageSent", message });
      return true;
    } catch (error) {
      toast.error(error.message);
      return false;
    }
  };

  return { ...state, user, openChat, closeChat, sendMessage };
}
