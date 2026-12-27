import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { Logo, Reveal } from "@/Components/atoms";
import MessageBubble from "@/Pages/Chat/molecules/MessageBubble";

const SENT_AT = new Date().toISOString();
const SAMPLE_CHAT = [
  { _id: "1", text: "Are we still on for dinner tonight?", createdAt: SENT_AT },
  {
    _id: "2",
    text: "Yes! 7:30 at the usual place",
    createdAt: SENT_AT,
    readAt: SENT_AT,
    fromSelf: true,
  },
  { _id: "3", text: "Perfect, see you there 🎉", createdAt: SENT_AT },
];

/** Left half of the login and register card on wide screens: the app at a glance. */
export default function AuthShowcase({ animated }) {
  return (
    <Box
      sx={{
        display: { xs: "none", md: "flex" },
        flexDirection: "column",
        justifyContent: "space-between",
        gap: 4,
        p: 4,
        borderRight: 1,
        borderColor: "divider",
        // See-through wallpapers show the theme's aurora under them
        background: ({ palette: { chat } }) =>
          [chat.wallpaper, chat.baseLocal].filter((layer) => layer !== "transparent").join(", "),
      }}
    >
      <Logo />
      <Box aria-hidden>
        {SAMPLE_CHAT.map(({ fromSelf = false, ...message }, index) => (
          <Reveal
            key={message._id}
            from={fromSelf ? "right" : "left"}
            delay={0.25 + index * 0.25}
            disabled={!animated}
          >
            <MessageBubble message={message} fromSelf={fromSelf} />
          </Reveal>
        ))}
      </Box>
      <Box>
        <Typography variant="h5" component="p">
          Stay close to your people
        </Typography>
        <Typography sx={{ mt: 1, color: "text.secondary" }}>
          Messages arrive instantly, and you can see when they have been read.
        </Typography>
      </Box>
    </Box>
  );
}
