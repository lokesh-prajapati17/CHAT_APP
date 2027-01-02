import ForumIcon from "@mui/icons-material/ForumOutlined";
import useMediaQuery from "@mui/material/useMediaQuery";
import { AppButton } from "@/Components/atoms";
import { EmptyState, SplitLayout } from "@/Components/common";
import { getDisplayName } from "@/utils/helpers";
import ChatWindow from "./molecules/ChatWindow";
import ContactList from "./molecules/ContactList";
import NewChat from "./molecules/NewChat";
import NewGroup from "./molecules/NewGroup";
import SidebarHeader from "./molecules/SidebarHeader";
import useChat from "./hooks/useChat";

export default function Chat() {
  const chat = useChat();
  const { user, activeContact } = chat;
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down("md"));
  const sidebars = {
    chats: (
      <>
        <SidebarHeader onNewChat={() => chat.showSidebar("newChat")} />
        <ContactList
          contacts={chat.contacts}
          loading={chat.loadingContacts}
          query={chat.chatQuery}
          onQueryChange={chat.changeChatQuery}
          activeContactId={activeContact?._id}
          typing={chat.typing}
          onlineIds={chat.onlineIds}
          onSelect={chat.openChat}
        />
      </>
    ),
    newChat: (
      <NewChat
        onSelect={chat.openChat}
        onNewGroup={() => chat.showSidebar("newGroup")}
        onClose={() => chat.showSidebar("chats")}
      />
    ),
    newGroup: (
      <NewGroup onCreate={chat.createGroup} onClose={() => chat.showSidebar("newChat")} />
    ),
  };

  return (
    <SplitLayout
      showDetail={Boolean(activeContact)}
      detailKey={activeContact?._id ?? "empty"}
      sidebarKey={chat.sidebar}
      sidebarFrom={chat.sidebar === "chats" ? "left" : "right"}
      sidebar={sidebars[chat.sidebar]}
    >
      {activeContact ? (
        <ChatWindow
          contact={activeContact}
          online={chat.onlineIds.includes(activeContact._id)}
          typers={chat.typing[activeContact._id]}
          contacts={chat.contacts}
          groupActions={chat.groupActions}
          onOpenChat={chat.openChat}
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
          onClearChat={chat.clearChat}
          onTyping={chat.notifyTyping}
          onTogglePin={chat.togglePin}
          onBack={isMobile ? chat.closeChat : undefined}
        />
      ) : (
        <EmptyState
          icon={ForumIcon}
          title={`Welcome, ${getDisplayName(user)}!`}
          description="Choose a chat from the list, or start a new one."
          action={
            <AppButton onClick={() => chat.showSidebar("newChat")}>
              New chat
            </AppButton>
          }
        />
      )}
    </SplitLayout>
  );
}
