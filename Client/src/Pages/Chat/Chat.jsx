import ForumIcon from "@mui/icons-material/ForumOutlined";
import useMediaQuery from "@mui/material/useMediaQuery";
import { EmptyState, SplitLayout } from "@/Components/common";
import { getDisplayName } from "@/utils/helpers";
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
      detailKey={activeContact?._id ?? "empty"}
      sidebarKey={chat.newChatOpen ? "new-chat" : "chats"}
      sidebarFrom={chat.newChatOpen ? "right" : "left"}
      sidebar={
        chat.newChatOpen ? (
          <NewChat
            onSelect={chat.openChat}
            onClose={() => chat.toggleNewChat(false)}
          />
        ) : (
          <>
            <SidebarHeader onNewChat={() => chat.toggleNewChat(true)} />
            <ContactList
              contacts={chat.contacts}
              loading={chat.loadingContacts}
              query={chat.chatQuery}
              onQueryChange={chat.changeChatQuery}
              activeContactId={activeContact?._id}
              typingIds={chat.typingIds}
              onSelect={chat.openChat}
            />
          </>
        )
      }
    >
      {activeContact ? (
        <ChatWindow
          contact={activeContact}
          online={chat.onlineIds.includes(activeContact._id)}
          typing={chat.typingIds.includes(activeContact._id)}
          messages={chat.messages}
          pinnedMessages={chat.pinnedMessages}
          loading={chat.loadingMessages}
          hasMore={chat.hasMoreMessages}
          olderPagesTried={chat.olderPagesTried}
          onLoadOlder={chat.loadOlder}
          currentUserId={user._id}
          onSend={chat.sendMessage}
          onForward={chat.forwardMessage}
          onReact={chat.reactToMessage}
          onToggleStar={chat.toggleStar}
          onDelete={chat.deleteMessage}
          onTyping={chat.notifyTyping}
          onTogglePin={chat.togglePin}
          onBack={isMobile ? chat.closeChat : undefined}
        />
      ) : (
        <EmptyState
          icon={ForumIcon}
          title={`Welcome, ${getDisplayName(user)}!`}
          description="Select a chat, or tap + to start a new one."
        />
      )}
    </SplitLayout>
  );
}
