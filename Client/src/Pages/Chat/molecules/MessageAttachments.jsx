import Box from "@mui/material/Box";
import MessageAttachment from "./MessageAttachment";

const TRACKS = 6; // of the photo grid: divides into rows of 1, 2 and 3

/** Tracks each photo takes. A row that would not be full comes first, with larger photos. */
const getSpan = (index, count) => {
  const perRow = count > 4 ? 3 : 2;
  const first = count % perRow;
  return TRACKS / (index < first ? first : perRow);
};

/** Everything sent with one message: photos and videos in a grid, then the files in a list. */
export default function MessageAttachments({ attachments }) {
  if (attachments.length === 1)
    return <MessageAttachment attachment={attachments[0]} />;

  const media = attachments.filter(({ kind }) => kind !== "file");
  const files = attachments.filter(({ kind }) => kind === "file");

  return (
    <Box sx={{ display: "grid", gap: 0.5, width: 280, maxWidth: "100%", my: 0.5 }}>
      {media.length > 0 && (
        <Box
          sx={{
            display: "grid",
            gap: 0.5,
            gridTemplateColumns: `repeat(${TRACKS}, minmax(0, 1fr))`,
          }}
        >
          {media.map((attachment, index) => {
            const span = getSpan(index, media.length);
            return (
              <MessageAttachment
                key={attachment.url}
                attachment={attachment}
                sx={{
                  width: "100%",
                  my: 0,
                  gridColumn: `span ${span}`,
                  aspectRatio: span === TRACKS ? "2" : "1",
                }}
              />
            );
          })}
        </Box>
      )}
      {files.map((attachment) => (
        <MessageAttachment
          key={attachment.url}
          attachment={attachment}
          sx={{ width: "100%", my: 0 }}
        />
      ))}
    </Box>
  );
}
