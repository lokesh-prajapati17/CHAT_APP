import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import Box from "@mui/material/Box";
import useMediaQuery from "@mui/material/useMediaQuery";
import useAuth from "@/hooks/useAuth";
import { connectSocket } from "@/services/socketService";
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
  const [activeContact, setActiveContact] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [unread, setUnread] = useState({});

  // The socket listener is registered once, so it reads the open chat from a ref.
  const activeContactIdRef = useRef(null);
  useEffect(() => {
    activeContactIdRef.current = activeContact?._id ?? null;
  }, [activeContact]);

  // Contacts
  useEffect(() => {
    const controller = new AbortController();
    chatApiServices
      .getContacts(user._id, { signal: controller.signal })
      .then(setContacts)
      .catch((error) => !error.isCanceled && toast.error(error.message))
      .finally(() => !controller.signal.aborted && setLoadingContacts(false));
    return () => controller.abort();
  }, [user._id]);

  // Conversation with the selected contact
  useEffect(() => {
    if (!activeContact) return undefined;
    const controller = new AbortController();
    chatApiServices
      .getConversation({ from: user._id, to: activeContact._id }, { signal: controller.signal })
      .then(setMessages)
      .catch((error) => !error.isCanceled && toast.error(error.message))
      .finally(() => !controller.signal.aborted && setLoadingMessages(false));
    return () => controller.abort();
  }, [user._id, activeContact]);

  // Real-time incoming messages
  useEffect(() => {
    const socket = connectSocket(user._id);
    const handleNewMessage = (message) => {
      if (message.sender === activeContactIdRef.current) {
        setMessages((prev) => [...prev, message]);
      } else {
        setUnread((prev) => ({ ...prev, [message.sender]: (prev[message.sender] || 0) + 1 }));
      }
    };
    socket.on(SOCKET_EVENTS.NEW_MESSAGE, handleNewMessage);
    return () => socket.off(SOCKET_EVENTS.NEW_MESSAGE, handleNewMessage);
  }, [user._id]);

  const handleSelectContact = useCallback(
    (contact) => {
      setUnread((prev) => ({ ...prev, [contact._id]: 0 }));
      if (contact._id === activeContactIdRef.current) return;
      setMessages([]);
      setLoadingMessages(true);
      setActiveContact(contact);
    },
    []
  );

  /** Resolves to true when the message was sent, so the input can clear itself. */
  const handleSend = async (text) => {
    try {
      const message = await chatApiServices.sendMessage({ from: user._id, to: activeContact._id, text });
      setMessages((prev) => [...prev, message]);
      return true;
    } catch (error) {
      toast.error(error.message);
      return false;
    }
  };

  const showSidebar = !isMobile || !activeContact;
  const showChat = !isMobile || Boolean(activeContact);

  return (
    <Box sx={{ display: "flex", height: "100%" }}>
      {showSidebar && (
        <Box
          component="aside"
          sx={{
            width: { xs: "100%", md: SIDEBAR_WIDTH },
            flexShrink: 0,
            display: "flex",
            flexDirection: "column",
            borderRight: 1,
            borderColor: "divider",
            bgcolor: "background.paper",
          }}
        >
          <SidebarHeader />
          <ContactList
            contacts={contacts}
            loading={loadingContacts}
            activeContactId={activeContact?._id}
            unread={unread}
            onSelect={handleSelectContact}
          />
        </Box>
      )}
      {showChat && (
        <Box component="section" sx={{ flex: 1, minWidth: 0 }}>
          {activeContact ? (
            <ChatWindow
              contact={activeContact}
              messages={messages}
              loading={loadingMessages}
              currentUserId={user._id}
              onSend={handleSend}
              onBack={isMobile ? () => setActiveContact(null) : undefined}
            />
          ) : (
            <Welcome username={user.username} />
          )}
        </Box>
      )}
    </Box>
  );
}
