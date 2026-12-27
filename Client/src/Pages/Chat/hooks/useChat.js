import {
  useCallback,
  useEffect,
  useEffectEvent,
  useReducer,
  useRef,
  useState,
} from "react";
import useAuth from "@/hooks/useAuth";
import useDebounce from "@/hooks/useDebounce";
import { connectSocket } from "@/services/socketService";
import toastService from "@/services/toastService";
import chatApiServices from "../Services/chatApiServices";
import {
  JUMP_PAGE_SIZE,
  SEARCH_DELAY_MS,
  SOCKET_EVENTS,
  TYPING_EXPIRE_MS,
  TYPING_IDLE_MS,
  TYPING_REFRESH_MS,
} from "../Services/constants";
import chatReducer, { initialChatState } from "../utils/chatReducer";

const ALL_CHATS = { search: "", filter: "all" };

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
  const [chatQuery, setChatQuery] = useState(ALL_CHATS);
  const search = useDebounce(chatQuery.search.trim(), SEARCH_DELAY_MS);
  const { filter } = chatQuery;
  const chatsRequest = useRef({ query: ALL_CHATS, controller: null }); // the newest one

  const handleLoadError = (key) => (error) => {
    if (error.isCanceled) return;
    toastService.apiError(error);
    dispatch({ type: "loadFailed", key });
  };

  // Without a `query` it reloads the list on screen. Cancels the request before it.
  const getChats = useCallback((query = chatsRequest.current.query) => {
    chatsRequest.current.controller?.abort();
    const controller = new AbortController();
    chatsRequest.current = { query, controller };
    return chatApiServices
      .getChats(query, { signal: controller.signal })
      .then((chats) => dispatch({ type: "chatsLoaded", contacts: chats }))
      .catch(handleLoadError("loadingContacts"));
  }, []);

  // A failure here only delays the ticks; opening the chat again retries it.
  const readMessages = useCallback(
    (contactId) =>
      chatApiServices
        .readMessages(contactId)
        .then(() => {
          dispatch({ type: "contactRead", contactId });
          if (chatsRequest.current.query.filter === "unread") getChats();
        })
        .catch(() => {}),
    [getChats],
  );

  useEffect(() => {
    getChats({ search, filter });
    return () => chatsRequest.current.controller.abort();
  }, [getChats, search, filter]);

  const olderRequest = useRef(null); // the AbortController of the older page being loaded

  useEffect(() => {
    if (!activeContactId) return undefined;
    const controller = new AbortController();
    chatApiServices
      .getMessages(activeContactId, {}, { signal: controller.signal })
      .then(({ messages, hasMore, pinned }) => {
        dispatch({ type: "messagesLoaded", messages, hasMore, pinned });
        readMessages(activeContactId);
      })
      .catch(handleLoadError("loadingMessages"));
    return () => {
      controller.abort();
      olderRequest.current?.abort();
      olderRequest.current = null;
    };
  }, [activeContactId, readMessages]);

  /**
   * Loads the page before the oldest message, or with `untilId` pages until that message is there
   * (for a jump to a pinned or quoted one). Resolves to whether `untilId` is loaded.
   */
  const loadOlder = useCallback(
    async (untilId) => {
      const has = (list) => list.some(({ _id }) => _id === untilId);
      if (untilId && has(state.messages)) return true;
      if (!state.hasMoreMessages) return false;
      if (olderRequest.current) {
        if (!untilId) return false; // the scroll is loading one already
        olderRequest.current.abort(); // a jump takes over from it
      }
      const contactId = activeContactId;
      const controller = new AbortController();
      olderRequest.current = controller;
      let before = state.messages[0]._id;
      try {
        for (;;) {
          const { messages, hasMore } = await chatApiServices.getMessages(
            contactId,
            { before, limit: untilId && JUMP_PAGE_SIZE },
            { signal: controller.signal },
          );
          dispatch({ type: "olderMessagesLoaded", contactId, messages, hasMore });
          if (!untilId || has(messages)) return Boolean(untilId);
          if (!hasMore) return false;
          before = messages[0]._id;
        }
      } catch (error) {
        if (!error.isCanceled) {
          toastService.apiError(error);
          dispatch({ type: "olderMessagesFailed" });
        }
        return false;
      } finally {
        if (olderRequest.current === controller) olderRequest.current = null;
      }
    },
    [state.messages, state.hasMoreMessages, activeContactId],
  );

  /** For new messages of people not in the list: the server knows if they belong in it now. */
  const addToChats = (userIds) => {
    if (userIds.some((id) => contacts.every(({ _id }) => _id !== id)))
      getChats();
  };

  const typingTimers = useRef(new Map()); // contact id -> when their typing is dropped

  /** Typing stops on its own unless the contact keeps sending it. */
  const setTyping = (from, typing) => {
    clearTimeout(typingTimers.current.get(from));
    typingTimers.current.delete(from);
    if (typing) {
      typingTimers.current.set(
        from,
        setTimeout(() => setTyping(from, false), TYPING_EXPIRE_MS),
      );
    }
    dispatch({ type: "typingChanged", from, typing });
  };

  useEffect(() => {
    const timers = typingTimers.current;
    return () => timers.forEach(clearTimeout);
  }, []);

  const onNewMessage = useEffectEvent(async (message) => {
    setTyping(message.sender, false);
    dispatch({ type: "messageReceived", message });
    if (message.sender === activeContactId) await readMessages(message.sender);
    addToChats([message.sender]);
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

  const onTyping = useEffectEvent(({ from, typing }) =>
    setTyping(from, typing),
  );

  const onPinsChanged = useEffectEvent(({ by, pinned }) =>
    dispatch({ type: "pinsChanged", contactId: by, pinned }),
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
      [SOCKET_EVENTS.MESSAGE_REACTION]: (payload) => onMessageReaction(payload),
      [SOCKET_EVENTS.MESSAGE_DELETED]: (payload) => onMessageDeleted(payload),
      [SOCKET_EVENTS.ONLINE_USERS]: (onlineIds) => onOnlineUsers(onlineIds),
      [SOCKET_EVENTS.TYPING]: (payload) => onTyping(payload),
      [SOCKET_EVENTS.PINS_CHANGED]: (payload) => onPinsChanged(payload),
    };
    const handleReconnect = () => onReconnect();

    Object.entries(listeners).forEach(([event, fn]) => socket.on(event, fn));
    socket.io.on("reconnect", handleReconnect);
    return () => {
      Object.entries(listeners).forEach(([event, fn]) => socket.off(event, fn));
      socket.io.off("reconnect", handleReconnect);
    };
  }, [userId]);

  // What the signed-in user told the other side about their own typing.
  const typingSent = useRef({ to: null, at: 0, idleTimer: null });

  const stopTyping = useCallback(() => {
    const { to, idleTimer } = typingSent.current;
    clearTimeout(idleTimer);
    typingSent.current = { to: null, at: 0, idleTimer: null };
    if (to)
      connectSocket(userId).emit(SOCKET_EVENTS.TYPING, { to, typing: false });
  }, [userId]);

  /** Called as the user types in the open chat; `typing` false once the input is empty. */
  const notifyTyping = useCallback(
    (typing) => {
      if (!typing || !activeContactId) {
        stopTyping();
        return;
      }
      const sent = typingSent.current;
      const now = Date.now();
      if (!sent.to || now - sent.at >= TYPING_REFRESH_MS) {
        connectSocket(userId).emit(SOCKET_EVENTS.TYPING, {
          to: activeContactId,
          typing: true,
        });
        sent.to = activeContactId;
        sent.at = now;
      }
      clearTimeout(sent.idleTimer);
      sent.idleTimer = setTimeout(stopTyping, TYPING_IDLE_MS);
    },
    [activeContactId, userId, stopTyping],
  );

  // Leaving the chat, or the page, ends the typing there.
  useEffect(() => stopTyping, [activeContactId, stopTyping]);

  const openChat = useCallback(
    (contact) => dispatch({ type: "chatOpened", contact }),
    [],
  );
  const closeChat = () => dispatch({ type: "chatClosed" });
  const toggleNewChat = (open) => {
    if (open) setChatQuery(ALL_CHATS); // so the new chat is in the list afterwards
    dispatch({ type: "newChatToggled", open });
  };
  const changeChatQuery = (patch) =>
    setChatQuery((prev) => ({ ...prev, ...patch }));

  /** `content` is { text, formats, replyTo, file }. */
  const sendMessage = (content) =>
    attempt("Message not sent", async () => {
      stopTyping();
      const message = await chatApiServices.sendMessage({
        to: activeContactId,
        ...content,
      });
      dispatch({ type: "messageSent", message, contact: activeContact });
      addToChats([activeContactId]);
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
      addToChats(users.map(({ _id }) => _id));
      toastService.success("Message forwarded");
    });

  /** Choosing the emoji already used takes it back. */
  const reactToMessage = useCallback(
    ({ _id, reactions = [] }, emoji) =>
      attempt("Reaction not saved", async () => {
        const isSame = reactions.some(
          (r) => r.user === userId && r.emoji === emoji,
        );
        const changed = await chatApiServices.reactToMessage(
          _id,
          isSame ? null : emoji,
        );
        dispatch({ type: "messageChanged", ...changed });
      }),
    [userId],
  );

  const toggleStar = ({ _id, starred }) =>
    attempt("Star not saved", async () => {
      const changed = await chatApiServices.starMessage(_id, !starred);
      dispatch({ type: "messageChanged", ...changed });
    });

  const togglePin = (messageId, pinned) =>
    attempt(
      pinned ? "Message not pinned" : "Message not unpinned",
      async () => {
        const contactId = activeContactId;
        const result = await chatApiServices.pinMessage(messageId, pinned);
        dispatch({ type: "pinsChanged", contactId, ...result });
      },
    );

  const deleteMessage = (messageId, everyone) =>
    attempt("Message not deleted", async () => {
      await chatApiServices.deleteMessage(messageId, everyone);
      dispatch({
        type: everyone ? "messageDeleted" : "messageHidden",
        messageId,
      });
      getChats();
    });

  return {
    ...state,
    user,
    chatQuery,
    changeChatQuery,
    openChat,
    closeChat,
    toggleNewChat,
    sendMessage,
    forwardMessage,
    reactToMessage,
    toggleStar,
    deleteMessage,
    loadOlder,
    notifyTyping,
    togglePin,
  };
}
