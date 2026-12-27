import SvgIcon from "@mui/material/SvgIcon";

/** Thin line icons (1.8 stroke) from the chat design. */
function LineIcon({ children, sx, ...props }) {
  return (
    <SvgIcon
      {...props}
      sx={{
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.8,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        fontSize: 22,
        ...sx,
      }}
    >
      {children}
    </SvgIcon>
  );
}

export function ChatIcon(props) {
  return (
    <LineIcon {...props}>
      <path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.6-5.2A8.5 8.5 0 1 1 21 12z" />
    </LineIcon>
  );
}

export function StatusIcon(props) {
  return (
    <LineIcon {...props}>
      <circle cx="12" cy="12" r="9" strokeDasharray="4 3" />
      <circle cx="12" cy="12" r="4.5" />
    </LineIcon>
  );
}

export function CommunityIcon(props) {
  return (
    <LineIcon {...props}>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3.5 19a5.5 5.5 0 0 1 11 0" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M15.5 14.2A4.5 4.5 0 0 1 21 18.5" />
    </LineIcon>
  );
}

export function SettingsIcon(props) {
  return (
    <LineIcon {...props}>
      <path d="M4 7h9M19 7h1M4 17h1M11 17h9" />
      <circle cx="16" cy="7" r="2.8" />
      <circle cx="8" cy="17" r="2.8" />
    </LineIcon>
  );
}

export function MoonIcon(props) {
  return (
    <LineIcon {...props}>
      <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />
    </LineIcon>
  );
}

export function SunIcon(props) {
  return (
    <LineIcon {...props}>
      <circle cx="12" cy="12" r="4.5" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
    </LineIcon>
  );
}

export function UserIcon(props) {
  return (
    <LineIcon {...props}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
    </LineIcon>
  );
}

export function ImageIcon(props) {
  return (
    <LineIcon {...props}>
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <circle cx="8.5" cy="9.5" r="1.6" />
      <path d="M4 17.5l5-4.5 3.5 3 3.5-4 4.5 4.5" />
    </LineIcon>
  );
}

export function LogoutIcon(props) {
  return (
    <LineIcon {...props}>
      <path d="M10 4H6.5A2.5 2.5 0 0 0 4 6.5v11A2.5 2.5 0 0 0 6.5 20H10" />
      <path d="M15 8l4 4-4 4M19 12H9.5" />
    </LineIcon>
  );
}

export function SearchIcon(props) {
  return (
    <LineIcon {...props}>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </LineIcon>
  );
}

export function VideoIcon(props) {
  return (
    <LineIcon {...props}>
      <rect x="3" y="6" width="13" height="12" rx="2.5" />
      <path d="M16 10.5l5-3v9l-5-3z" />
    </LineIcon>
  );
}

export function EmojiIcon(props) {
  return (
    <LineIcon {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M8.5 14.5a4.5 4.5 0 0 0 7 0" />
      <path d="M9 9.5h.01M15 9.5h.01" />
    </LineIcon>
  );
}

export function AttachIcon(props) {
  return (
    <LineIcon {...props}>
      <path d="M21 11.5l-8.6 8.6a5 5 0 0 1-7.1-7.1l8.6-8.6a3.3 3.3 0 0 1 4.7 4.7l-8.6 8.6a1.7 1.7 0 0 1-2.4-2.4l7.9-7.9" />
    </LineIcon>
  );
}

export function MicIcon(props) {
  return (
    <LineIcon {...props}>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5.5 11a6.5 6.5 0 0 0 13 0" />
      <path d="M12 17.5V21" />
    </LineIcon>
  );
}

export function SendIcon(props) {
  return (
    <LineIcon {...props}>
      <path d="M4 12l16-8-6 16-2.5-6.5z" />
      <path d="M11.5 13.5L20 4" />
    </LineIcon>
  );
}

export function BackIcon(props) {
  return (
    <LineIcon {...props}>
      <path d="M15 5l-7 7 7 7" />
    </LineIcon>
  );
}

/** One tick: sent, not read yet. The same size as DoubleTickIcon, so the time does not move. */
export function TickIcon({ sx, ...props }) {
  return (
    <LineIcon
      viewBox="0 0 17 11"
      {...props}
      sx={{ width: 17, height: 11, strokeWidth: 1.7, ...sx }}
    >
      <path d="M4.5 6l3 3 6-7.5" />
    </LineIcon>
  );
}

/** Two ticks: read. */
export function DoubleTickIcon({ sx, ...props }) {
  return (
    <LineIcon
      viewBox="0 0 17 11"
      {...props}
      sx={{ width: 17, height: 11, strokeWidth: 1.7, ...sx }}
    >
      <path d="M1 6l3 3 6-7.5" />
      <path d="M7.5 8.5l1 .5 6.5-7.5" />
    </LineIcon>
  );
}

export function CloseIcon(props) {
  return (
    <LineIcon {...props}>
      <path d="M5.5 5.5l13 13M18.5 5.5l-13 13" />
    </LineIcon>
  );
}

export function ChevronIcon(props) {
  return (
    <LineIcon {...props}>
      <path d="M9 5l7 7-7 7" />
    </LineIcon>
  );
}

export function CheckIcon(props) {
  return (
    <LineIcon {...props}>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </LineIcon>
  );
}

export function ResetIcon(props) {
  return (
    <LineIcon {...props}>
      <path d="M4 4.5V10h5.5" />
      <path d="M4.6 10A8.2 8.2 0 1 1 4 14.5" />
    </LineIcon>
  );
}

export function StarIcon(props) {
  return (
    <LineIcon {...props}>
      <path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z" />
    </LineIcon>
  );
}

export function TimerIcon(props) {
  return (
    <LineIcon {...props}>
      <circle cx="12" cy="13.5" r="7.5" />
      <path d="M12 9.5v4l2.5 1.5M9.5 2.5h5" />
    </LineIcon>
  );
}

export function LinkIcon(props) {
  return (
    <LineIcon {...props}>
      <path d="M10 14a4 4 0 0 0 5.7 0l3.1-3.1a4 4 0 0 0-5.7-5.7L12 6.3" />
      <path d="M14 10a4 4 0 0 0-5.7 0l-3.1 3.1a4 4 0 0 0 5.7 5.7l1.1-1.1" />
    </LineIcon>
  );
}

export function FileIcon(props) {
  return (
    <LineIcon {...props}>
      <path d="M14 3H7.5A2.5 2.5 0 0 0 5 5.5v13A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V8z" />
      <path d="M14 3v5h5" />
    </LineIcon>
  );
}

export function ReplyIcon(props) {
  return (
    <LineIcon {...props}>
      <path d="M9 5.5L3.5 11 9 16.5" />
      <path d="M4 11h10a6.5 6.5 0 0 1 6.5 6.5v1" />
    </LineIcon>
  );
}

export function ForwardIcon(props) {
  return (
    <LineIcon {...props}>
      <path d="M15 5.5l5.5 5.5-5.5 5.5" />
      <path d="M20 11H10a6.5 6.5 0 0 0-6.5 6.5v1" />
    </LineIcon>
  );
}

export function CopyIcon(props) {
  return (
    <LineIcon {...props}>
      <rect x="8.5" y="8.5" width="12" height="12" rx="2.5" />
      <path d="M15.5 8.5V6A2.5 2.5 0 0 0 13 3.5H6A2.5 2.5 0 0 0 3.5 6v7A2.5 2.5 0 0 0 6 15.5h2.5" />
    </LineIcon>
  );
}

export function DownloadIcon(props) {
  return (
    <LineIcon {...props}>
      <path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19.5h14" />
    </LineIcon>
  );
}

export function TrashIcon(props) {
  return (
    <LineIcon {...props}>
      <path d="M4 6.5h16M9 6.5V4.5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
      <path d="M6 6.5l.8 11.7a2.3 2.3 0 0 0 2.3 2.3h5.8a2.3 2.3 0 0 0 2.3-2.3L18 6.5M10 11v5M14 11v5" />
    </LineIcon>
  );
}

export function PinIcon(props) {
  return (
    <LineIcon {...props}>
      <path d="M9 3.5h6M10 3.5v5.5L6.5 13v1.5h11V13L14 9V3.5M12 14.5V20.5" />
    </LineIcon>
  );
}
