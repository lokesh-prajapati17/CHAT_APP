// Shared by the contact and group info panels.

export const cardSx = {
  border: 1,
  borderColor: "divider",
  borderRadius: 1,
  bgcolor: "chat.surface",
  overflow: "hidden",
};

export const rowSx = {
  display: "flex",
  alignItems: "center",
  justifyContent: "flex-start",
  textAlign: "left",
  gap: 1.5,
  width: "100%",
  minHeight: 52,
  px: 2,
  "&:hover": { bgcolor: "action.hover" },
};

export const labelSx = { flex: 1, minWidth: 0, fontSize: 14.5, fontWeight: 600 };

/** Rows of a card, with a line between them. */
export const listCardSx = {
  ...cardSx,
  "& > * + *": { borderTop: 1, borderColor: "divider" },
};

export const dialogPaperSx = { borderRadius: 1, bgcolor: "chat.panel" };
