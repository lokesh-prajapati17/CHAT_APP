import List from "@mui/material/List";
import Typography from "@mui/material/Typography";
import { Loader, MotionBox, Reveal } from "@/Components/atoms";
import { staggerDelay, transitions } from "@/theme/motion";
import ContactItem from "./ContactItem";

/** Scrolling list of people, with loading and empty states. */
export default function UserList({
  users,
  loading,
  emptyText,
  selectedIds = [],
  onSelect,
}) {
  return (
    <MotionBox
      layoutScroll
      sx={{
        flex: 1,
        minHeight: 0,
        overflowY: "auto",
        px: (theme) => theme.space.edge,
        pb: (theme) => theme.space.edge,
      }}
    >
      {loading ? (
        <Loader />
      ) : users.length === 0 ? (
        <Typography
          variant="body2"
          sx={{
            color: "text.secondary",
            mt: (theme) => theme.space.edge,
            textAlign: "center",
          }}
        >
          {emptyText}
        </Typography>
      ) : (
        <List
          disablePadding
          sx={{ display: "grid", gap: (theme) => theme.space.row }}
        >
          {/* `layout` slides a chat to its new place when a message moves it up */}
          {users.map((user, index) => (
            <Reveal
              key={user._id}
              from="below"
              delay={staggerDelay(index)}
              layout="position"
              layoutDependency={index}
              transition={{ ...transitions.smooth, layout: transitions.spring }}
            >
              <ContactItem
                contact={user}
                selected={selectedIds.includes(user._id)}
                onSelect={onSelect}
              />
            </Reveal>
          ))}
        </List>
      )}
    </MotionBox>
  );
}
