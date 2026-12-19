import ForumIcon from "@mui/icons-material/ForumOutlined";
import useMediaQuery from "@mui/material/useMediaQuery";
import { EmptyState, SplitLayout } from "@/Components/common";
import ChatWindow from "./molecules/ChatWindow";
import ContactList from "./molecules/ContactList";
import NewChat from "./molecules/NewChat";
import SidebarHeader from "./molecules/SidebarHeader";
import useChat from "./hooks/useChat";

export default function Chat() {
  const chat = useChat();
  const { user, activeContact } = chat;
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down("md"));

  return (
    <SplitLayout
      showDetail={Boolean(activeContact)}
      sidebar={
        chat.newChatOpen ? (
          <NewChat
            userId={user._id}
            onSelect={chat.openChat}
            onClose={() => chat.toggleNewChat(false)}
          />
        ) : (
          <>
            <SidebarHeader onNewChat={() => chat.toggleNewChat(true)} />
            <ContactList
              contacts={chat.contacts}
              loading={chat.loadingContacts}
              activeContactId={activeContact?._id}
              onSelect={chat.openChat}
            />
          </>
        )
      }
    >
      {activeContact ? (
        <ChatWindow
          key={activeContact._id}
          contact={activeContact}
          online={chat.onlineIds.includes(activeContact._id)}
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
          description="Select a chat, or tap + to start a new one."
        />
      )}
    </SplitLayout>
  );
}
