import { useState } from "react";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Typography from "@mui/material/Typography";
import { FileIcon, ImageIcon, LinkIcon } from "@/Components/atoms/Icons";
import { SwapPane } from "@/Components/atoms";
import { EmptyState, SegmentedControl } from "@/Components/common";
import { formatListTime } from "@/utils/helpers";
import MessageAttachment from "./MessageAttachment";

const TABS = [
  { key: "media", label: "Media", Icon: ImageIcon },
  { key: "links", label: "Links", Icon: LinkIcon },
  { key: "docs", label: "Docs", Icon: FileIcon },
];
const fullSx = { width: "100%", my: 0 };

function LinkRow({ href, createdAt }) {
  return (
    <ButtonBase
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      sx={{
        justifyContent: "flex-start",
        gap: 1.25,
        width: "100%",
        p: 1.25,
        borderRadius: 1,
        textAlign: "left",
        bgcolor: "chat.surface",
        "&:hover": { bgcolor: "chat.active" },
      }}
    >
      <LinkIcon sx={{ flexShrink: 0, fontSize: 20, color: "primary.main" }} />
      <Box component="span" sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          component="span"
          noWrap
          sx={{ display: "block", fontSize: 14, fontWeight: 700 }}
        >
          {new URL(href).hostname.replace(/^www\./, "")}
        </Typography>
        <Typography
          component="span"
          noWrap
          sx={{ display: "block", fontSize: 12.5, color: "text.secondary" }}
        >
          {href}
        </Typography>
      </Box>
      <Typography
        component="span"
        sx={{ flexShrink: 0, fontSize: 12, color: "text.secondary" }}
      >
        {formatListTime(createdAt)}
      </Typography>
    </ButtonBase>
  );
}

/** Everything shared in a chat. `shared` comes from getSharedContent. */
export default function SharedContent({ shared }) {
  const [{ tab, from }, setState] = useState({ tab: "media", from: "right" });
  const { label, Icon } = TABS.find(({ key }) => key === tab);
  const items = shared[tab];

  // The new tab comes from the side its button is on
  const changeTab = (key) => {
    const indexOf = (wanted) => TABS.findIndex((item) => item.key === wanted);
    setState({
      tab: key,
      from: indexOf(key) > indexOf(tab) ? "right" : "left",
    });
  };

  return (
    <Box
      sx={{
        flex: 1,
        minHeight: 0,
        display: "flex",
        flexDirection: "column",
        gap: 2,
        p: 2,
      }}
    >
      <SegmentedControl
        label="Kind"
        options={TABS}
        value={tab}
        onChange={changeTab}
      />
      <SwapPane paneKey={tab} from={from}>
        <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto" }}>
          {items.length === 0 && (
            <EmptyState
              icon={Icon}
              description={`No ${label.toLowerCase()} in this chat yet`}
            />
          )}
          <Box
            sx={{
              display: "grid",
              gap: 1,
              gridTemplateColumns:
                tab === "media"
                  ? "repeat(3, minmax(0, 1fr))"
                  : "minmax(0, 1fr)",
            }}
          >
            {tab === "links"
              ? items.map(({ key, ...link }) => <LinkRow key={key} {...link} />)
              : items.map(({ key, attachment }) => (
                  <MessageAttachment
                    key={key}
                    attachment={attachment}
                    sx={
                      tab === "media" ? { ...fullSx, aspectRatio: "1" } : fullSx
                    }
                  />
                ))}
          </Box>
        </Box>
      </SwapPane>
    </Box>
  );
}
