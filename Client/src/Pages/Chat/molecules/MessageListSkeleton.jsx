import Box from "@mui/material/Box";
import Skeleton from "@mui/material/Skeleton";
import { appearLate } from "@/theme/motion";
import { bubbleRadius } from "@/theme/tokens";

// Oldest first. `out` are the user's own.
const BUBBLES = [
  { side: "in", width: 210, height: 52 },
  { side: "in", width: 290, height: 74 },
  { side: "out", width: 240, height: 52 },
  { side: "in", width: 170, height: 52 },
  { side: "out", width: 310, height: 94 },
  { side: "out", width: 190, height: 52 },
  { side: "in", width: 260, height: 74 },
];

/** The shape of a conversation, while it loads. */
export default function MessageListSkeleton() {
  return (
    <Box
      role="status"
      aria-label="Loading messages"
      sx={{
        height: "100%",
        boxSizing: "border-box",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end", // like the messages, next to the input
        gap: (theme) => theme.space.item,
        p: (theme) => theme.space.edge,
        ...appearLate,
      }}
    >
      {BUBBLES.map(({ side, width, height }) => (
        <Skeleton
          key={width}
          variant="rectangular"
          width={width}
          height={height}
          sx={{
            flexShrink: 0,
            maxWidth: "85%",
            alignSelf: side === "out" ? "flex-end" : "flex-start",
            borderRadius: bubbleRadius[side],
          }}
        />
      ))}
    </Box>
  );
}
