import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import Box from "@mui/material/Box";
import useMediaQuery from "@mui/material/useMediaQuery";
import useAuth from "@/hooks/useAuth";
import { connectSocket } from "@/services/socketService";
import ProfileDialog from "@/Pages/User/molecules/ProfileDialog";
import NavRail, { BottomNav } from "./molecules/NavRail";
import SidebarHeader from "./molecules/SidebarHeader";
import ContactList from "./molecules/ContactList";
import ChatWindow from "./molecules/ChatWindow";
import Welcome from "./molecules/Welcome";
import chatApiServices from "./Services/chatApiServices";
import { SIDEBAR_WIDTH, SOCKET_EVENTS } from "./Services/constants";

export default function Chat() {
  const { user } = useAuth();
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down("md"));

  const [contacts, setContacts] = useState([]);
  const [loadingContacts, setLoadingContacts] = useState(true);
  const [activeContactId, setActiveContactId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [onlineIds, setOnlineIds] = useState([]);
  const [profileOpen, setProfileOpen] = useState(false);
  const searchRef = useRef(null);

  const activeContact = contacts.find((c) => c._id === activeContactId) ?? null;

  // The socket listeners are registered once, so they read the open chat from a ref.
  const activeContactIdRef = useRef(null);
  useEffect(() => {
    activeContactIdRef.current = activeContactId;
  }, [activeContactId]);

  const updateContact = useCallback((contactId, update) => {
    setContacts((prev) =>
      prev.map((c) => (c._id === contactId ? { ...c, ...update(c) } : c)),
    );
  }, []);

  const loadContacts = useCallback(
    (config) =>
      chatApiServices
        .getContacts(user._id, config)
        .then(setContacts)
        .catch((error) => !error.isCanceled && toast.error(error.message)),
    [user._id],
  );

  // A failure here only delays the ticks; opening the chat again retries it.
  const markRead = useCallback(
    (contactId) =>
      chatApiServices
        .markRead({ userId: user._id, contactId })
        .then(() => updateContact(contactId, () => ({ unreadCount: 0 })))
        .catch(() => {}),
    [user._id, updateContact],
  );

  // Contacts
  useEffect(() => {
    const controller = new AbortController();
    loadContacts({ signal: controller.signal }).finally(
      () => !controller.signal.aborted && setLoadingContacts(false),
    );
    return () => controller.abort();
  }, [loadContacts]);

  // Conversation with the selected contact
  useEffect(() => {
    if (!activeContactId) return undefined;
    const controller = new AbortController();
    chatApiServices
      .getConversation(
        { from: user._id, to: activeContactId },
        { signal: controller.signal },
      )
      .then((conversation) => {
        setMessages(conversation);
        markRead(activeContactId);
      })
      .catch((error) => !error.isCanceled && toast.error(error.message))
      .finally(() => !controller.signal.aborted && setLoadingMessages(false));
    return () => controller.abort();
  }, [user._id, activeContactId, markRead]);

  // Real-time updates
  useEffect(() => {
    const socket = connectSocket(user._id);

    const handleNewMessage = (message) => {
      const isOpen = message.sender === activeContactIdRef.current;
      if (isOpen) {
        setMessages((prev) => [...prev, message]);
        markRead(message.sender);
      }
      setContacts((prev) => {
        if (!prev.some((c) => c._id === message.sender)) return prev;
        return prev.map((c) =>
          c._id === message.sender
            ? {
                ...c,
                lastMessage: message,
                unreadCount: isOpen ? 0 : (c.unreadCount || 0) + 1,
              }
            : c,
        );
      });
    };

    const handleMessagesRead = ({ by, readAt }) => {
      if (by !== activeContactIdRef.current) return;
      setMessages((prev) =>
        prev.map((m) =>
          m.receiver === by && !m.readAt ? { ...m, readAt } : m,
        ),
      );
    };

    // Someone we don't have in the list yet has just signed up: refresh it.
    const handleOnlineUsers = (ids) => {
      setOnlineIds(ids);
      loadContacts();
    };

    socket.on(SOCKET_EVENTS.NEW_MESSAGE, handleNewMessage);
    socket.on(SOCKET_EVENTS.MESSAGES_READ, handleMessagesRead);
    socket.on(SOCKET_EVENTS.ONLINE_USERS, handleOnlineUsers);
    return () => {
      socket.off(SOCKET_EVENTS.NEW_MESSAGE, handleNewMessage);
      socket.off(SOCKET_EVENTS.MESSAGES_READ, handleMessagesRead);
      socket.off(SOCKET_EVENTS.ONLINE_USERS, handleOnlineUsers);
    };
  }, [user._id, loadContacts, markRead]);

  const handleSelectContact = useCallback((contact) => {
    if (contact._id === activeContactIdRef.current) return;
    setMessages([]);
    setLoadingMessages(true);
    setActiveContactId(contact._id);
  }, []);

  /** Resolves to true when the message was sent, so the input can clear itself. */
  const handleSend = async (text) => {
    const contactId = activeContactId;
    try {
      const message = await chatApiServices.sendMessage({
        from: user._id,
        to: contactId,
        text,
      });
      // The user may have switched chats while the request was running.
      if (activeContactIdRef.current === contactId)
        setMessages((prev) => [...prev, message]);
      updateContact(contactId, () => ({ lastMessage: message }));
      return true;
    } catch (error) {
      toast.error(error.message);
      return false;
    }
  };

  const openProfile = () => setProfileOpen(true);
  const showSidebar = !isMobile || !activeContact;
  const showChat = !isMobile || Boolean(activeContact);

  return (
    <>
      <Box sx={{ display: "flex", height: "100%", overflow: "hidden", bgcolor: "chat.panel" }}>
        {!isMobile && <NavRail onOpenProfile={openProfile} />}
        {showSidebar && (
          <Box
            component="aside"
            sx={{
              width: { xs: "100%", md: SIDEBAR_WIDTH },
              flexShrink: 0,
              display: "flex",
              flexDirection: "column",
              borderRight: isMobile ? 0 : 1,
              borderColor: "divider",
            }}
          >
            <SidebarHeader
              onNewChat={() => searchRef.current?.focus()}
              onOpenProfile={openProfile}
            />
            <ContactList
              contacts={contacts}
              loading={loadingContacts}
              activeContactId={activeContactId}
              searchRef={searchRef}
              onSelect={handleSelectContact}
            />
            {isMobile && <BottomNav />}
          </Box>
        )}
        {showChat && (
          <Box component="section" sx={{ flex: 1, minWidth: 0 }}>
            {activeContact ? (
              <ChatWindow
                key={activeContactId}
                contact={activeContact}
                online={onlineIds.includes(activeContactId)}
                messages={messages}
                loading={loadingMessages}
                currentUserId={user._id}
                onSend={handleSend}
                onBack={isMobile ? () => setActiveContactId(null) : undefined}
              />
            ) : (
              <Welcome username={user.username} />
            )}
          </Box>
        )}
      </Box>
      <ProfileDialog open={profileOpen} onClose={() => setProfileOpen(false)} />
    </>
  );
}
