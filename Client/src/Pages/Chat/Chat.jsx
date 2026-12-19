import { useRef } from "react";
import ForumIcon from "@mui/icons-material/ForumOutlined";
import useMediaQuery from "@mui/material/useMediaQuery";
import { EmptyState, SplitLayout } from "@/Components/common";
import ChatWindow from "./molecules/ChatWindow";
import ContactList from "./molecules/ContactList";
import SidebarHeader from "./molecules/SidebarHeader";
import useChat from "./hooks/useChat";

export default function Chat() {
  const chat = useChat();
  const { user, contacts, activeContactId } = chat;
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down("md"));
  const searchRef = useRef(null);
  const activeContact = contacts.find(({ _id }) => _id === activeContactId);

  return (
    <SplitLayout
      showDetail={Boolean(activeContact)}
      sidebar={
        <>
          <SidebarHeader onNewChat={() => searchRef.current?.focus()} />
          <ContactList
            contacts={contacts}
            loading={chat.loadingContacts}
            activeContactId={activeContactId}
            searchRef={searchRef}
            onSelect={chat.openChat}
          />
        </>
      }
    >
      {activeContact ? (
        <ChatWindow
          key={activeContactId}
          contact={activeContact}
          online={chat.onlineIds.includes(activeContactId)}
          messages={chat.messages}
          loading={chat.loadingMessages}
          currentUserId={user._id}
          onSend={chat.sendMessage}
          onBack={isMobile ? chat.closeChat : undefined}
        />
      ) : (
        <EmptyState
          icon={ForumIcon}
          title={`Welcome, ${user.username}!`}
          description="Select a contact to start messaging."
        />
      )}
    </SplitLayout>
  );
}
