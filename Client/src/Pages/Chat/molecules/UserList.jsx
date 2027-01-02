import List from "@mui/material/List";
import Typography from "@mui/material/Typography";
import { MotionBox, Reveal } from "@/Components/atoms";
import { staggerDelay, transitions } from "@/theme/motion";
import ContactItem from "./ContactItem";
import ContactListSkeleton from "./ContactListSkeleton";

/** Scrolling list of people and groups, with loading and empty states. `typing` maps chat ids to typers. */
export default function UserList({
  users,
  loading,
  emptyText,
  selectedIds = [],
  typing = {},
  onlineIds = [],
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
        <ContactListSkeleton />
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
          sx={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1fr)", // long messages are cut off instead of widening the list
            gap: (theme) => theme.space.item,
          }}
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
                online={onlineIds.includes(user._id)}
                typers={typing[user._id]}
                onSelect={onSelect}
              />
            </Reveal>
          ))}
        </List>
      )}
    </MotionBox>
  );
}
