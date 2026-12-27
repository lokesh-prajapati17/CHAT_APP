import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Typography from "@mui/material/Typography";
import { ThemeProvider } from "@mui/material/styles";
import ChatHeader from "@/Pages/Chat/molecules/ChatHeader";
import ChatInput from "@/Pages/Chat/molecules/ChatInput";
import ContactItem from "@/Pages/Chat/molecules/ContactItem";
import MessageBubble from "@/Pages/Chat/molecules/MessageBubble";

const todayAt = (hours, minutes) =>
  new Date(new Date().setHours(hours, minutes, 0, 0)).toISOString();

const CONTACT = { _id: "riya", fullName: "Riya Sharma" };
const MESSAGES = [
  {
    _id: "1",
    text: "Dark variant ready hai, check karo",
    createdAt: todayAt(10, 12),
  },
  {
    _id: "2",
    text: "Wow, ye toh premium lag raha hai",
    createdAt: todayAt(10, 13),
    readAt: todayAt(10, 14),
    fromSelf: true,
  },
  {
    _id: "3",
    text: "Accent gold rakha hai, subtle hai na?",
    createdAt: todayAt(10, 15),
  },
  {
    _id: "4",
    text: "Perfect. Isi ko final karte hain",
    createdAt: todayAt(10, 16),
    readAt: todayAt(10, 17),
    fromSelf: true,
  },
];
const CHAT = {
  _id: "team",
  fullName: "Team Product",
  lastMessage: {
    sender: "team",
    text: "Aman: QA sign-off ke baad prod push",
    createdAt: todayAt(9, 52),
  },
  unreadCount: 5,
};

const cardSx = {
  overflow: "hidden",
  border: 1,
  borderColor: "divider",
  borderRadius: 1.5,
  color: "text.primary",
  background: (theme) => theme.palette.chat.panel,
};

/** Sample chat drawn with `theme`, so a look can be judged before it is saved. */
export default function LivePreview({ theme, themeName }) {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: (t) => t.space.edge,
        height: "100%",
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Typography
          component="h3"
          sx={{
            fontSize: 12.5,
            fontWeight: 700,
            letterSpacing: "0.1em",
            color: "text.secondary",
          }}
        >
          LIVE PREVIEW
        </Typography>
        <Chip
          size="small"
          label={themeName}
          sx={{
            letterSpacing: 0,
            color: theme.palette.primary.main,
            bgcolor: theme.palette.chat.paper,
          }}
        />
      </Box>
      <ThemeProvider theme={theme}>
        {/* The real chat components, but nothing in here can be clicked or focused */}
        <Box
          inert
          sx={{
            flex: 1,
            minHeight: 0,
            display: "flex",
            flexDirection: "column",
            gap: (t) => t.space.edge,
          }}
        >
          <Box
            sx={{
              ...cardSx,
              background: (t) => t.palette.chat.baseLocal,
              flex: 1,
              minHeight: 0,
              display: "flex",
              flexDirection: "column",
              boxShadow: (t) => `0 16px 40px ${t.palette.chat.shadow(0.16)}`,
            }}
          >
            <ChatHeader
              contact={CONTACT}
              online
              searchOpen={false}
              infoOpen={false}
            />
            <Box
              sx={{
                flex: 1,
                minHeight: 0,
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                justifyContent: "flex-end",
                p: (t) => t.space.edge,
                background: (t) => t.palette.chat.wallpaper,
                "&& > div > div": { maxWidth: "88%" }, // the preview is narrow, so bubbles use more of it
              }}
            >
              <Chip
                label="TODAY"
                size="small"
                sx={{
                  alignSelf: "center",
                  mb: 1,
                  fontSize: 11.5,
                  bgcolor: "background.paper",
                }}
              />
              {MESSAGES.map(({ fromSelf = false, ...message }) => (
                <MessageBubble
                  key={message._id}
                  message={message}
                  fromSelf={fromSelf}
                />
              ))}
            </Box>
            <ChatInput />
          </Box>
          <Box sx={{ ...cardSx, flexShrink: 0 }}>
            <ContactItem contact={CHAT} selected={false} />
          </Box>
        </Box>
      </ThemeProvider>
    </Box>
  );
}
