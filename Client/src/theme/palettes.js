/**
 * The themes people can choose in Settings, each with a dark and a light version.
 * The key is what gets saved. Keep text at 4.5:1 or more against its background (WCAG AA).
 * glass.js turns these colours into the see-through panels, edges and frame of the app.
 *
 * gradient    background inside the frame, from the top left to the bottom right
 * glow        three soft lights over `gradient`: top right, bottom left, and a smaller
 *             one top left. Together they make the app's aurora background
 * grain       false leaves out the aurora's fine grain, which dulls very light glass
 * panel       dialogs, toasts and other panels that float over the page
 * inBubble    received messages, and menus
 * field       see-through cards and inputs
 * active      selected cards, and rows under the pointer
 * fill        gradient of the send button, main buttons, the open page and unread counts
 * onFill      text on `fill`
 * accent      coloured text such as "online", unread times and links
 * onAccent    text on `accent`
 * bubble      gradient of sent messages; bubbleLine is their edge
 * page        around the frame
 * rail        gradient of the band behind the navigation
 * sheen       shiny gradient of the name above a chat
 * rim         gradient of the frame's edge
 * avatar      background and text of pictures without a photo
 */
export const themes = {
  mint: {
    label: "Mint Gold",
    dark: {
      gradient: ["#0F241D", "#0F241D", "#143F32"],
      panel: "#1B342B",
      inBubble: "#254136",
      field: "rgba(160,230,198,0.08)",
      active: "rgba(160,230,198,0.15)",
      text: "#E3F1EA",
      muted: "#C6D9CF",
      fill: ["#FFCB2E", "#FFCB2E"],
      onFill: "#2B2300",
      accent: "#A4EFCF",
      onAccent: "#0F241D",
      glow: [
        "rgba(31,90,69,0.55)",
        "rgba(23,71,58,0.3)",
        "rgba(31,90,69,0.18)",
      ],
      bubble: ["#1A4233", "#215E47"],
      bubbleLine: "#4FAE86",
      page: "#0A1713",
      rail: ["#1F5A45", "#17473A"],
      sheen: ["#1F5241", "#2A6B54", "#1B4A3B", "#266049"],
      rim: ["#7FAE9B", "#2D4A3F", "#5FE3D8", "#2F6F62", "#1C3029"],
      avatar: ["#A6E5C9", "#1F3D30"],
    },
    light: {
      grain: false,
      gradient: ["#F4FBF7", "#F4FBF7", "#D3F3E3"],
      panel: "#FFFFFF",
      inBubble: "#FFFFFF",
      field: "rgba(255,255,255,0.55)",
      active: "rgba(255,255,255,0.74)",
      text: "#26332C",
      muted: "#506058",
      fill: ["#FFC800", "#FFC800"],
      onFill: "#2B2300",
      accent: "#17634A",
      onAccent: "#F4FBF7",
      glow: [
        "rgba(169,230,203,0.34)",
        "rgba(147,218,185,0.18)",
        "rgba(169,230,203,0.08)",
      ],
      bubble: ["#D3F3E4", "#C4EFDB"],
      bubbleLine: "#7CCBA6",
      page: "#DCF3E7",
      rail: ["#A9E6CB", "#93DAB9"],
      sheen: ["#C6EEDB", "#A3E1C6", "#D6F4E6", "#B2E7CE"],
      rim: ["#FFFFFF", "#A9B5AF", "#7DF3EA", "#D9FFF8", "#74877D"],
      avatar: ["#A6E5C9", "#1F3D30"],
    },
  },
  lilac: {
    label: "Lilac Coral",
    dark: {
      gradient: ["#231B2B", "#231B2B", "#3E2F4B"],
      panel: "#32293C",
      inBubble: "#3F354B",
      field: "rgba(222,201,255,0.08)",
      active: "rgba(222,201,255,0.15)",
      text: "#EFEAF7",
      muted: "#D6D0E2",
      fill: ["#FF9B8A", "#FF9B8A"],
      onFill: "#3D0D05",
      accent: "#E5D3FF",
      onAccent: "#231B2B",
      glow: [
        "rgba(86,68,109,0.55)",
        "rgba(71,53,84,0.3)",
        "rgba(86,68,109,0.18)",
      ],
      bubble: ["#3F3250", "#594772"],
      bubbleLine: "#A589D1",
      page: "#17111B",
      rail: ["#56446D", "#473554"],
      sheen: ["#503E62", "#675280", "#483858", "#5B4975"],
      rim: ["#AB99BF", "#483E54", "#F2B0F4", "#72567D", "#2F2736"],
      avatar: ["#DFC9FE", "#3A3149"],
    },
    light: {
      grain: false,
      gradient: ["#FAF8FE", "#FAF8FE", "#EEE5FE"],
      panel: "#FFFFFF",
      inBubble: "#FFFFFF",
      field: "rgba(255,255,255,0.55)",
      active: "rgba(255,255,255,0.74)",
      text: "#312D39",
      muted: "#5E5967",
      fill: ["#FF8472", "#FF8472"],
      onFill: "#3D0D05",
      accent: "#5F487A",
      onAccent: "#FAF8FE",
      glow: [
        "rgba(224,203,254,0.34)",
        "rgba(210,187,247,0.18)",
        "rgba(224,203,254,0.08)",
      ],
      bubble: ["#EFE5FF", "#EADCFF"],
      bubbleLine: "#C2AAEB",
      page: "#F0E8FD",
      rail: ["#E0CBFE", "#D2BBF7"],
      sheen: ["#E9DCFF", "#DBC6F9", "#F0E7FF", "#E1CFFD"],
      rim: ["#FFFFFF", "#B3AFBA", "#FEC6FD", "#FDF1FF", "#847E90"],
      avatar: ["#DFC9FE", "#3A3149"],
    },
  },
  ocean: {
    label: "Ocean Amber",
    dark: {
      gradient: ["#12212D", "#12212D", "#1D3950"],
      panel: "#1E303E",
      inBubble: "#293D4C",
      field: "rgba(170,219,254,0.08)",
      active: "rgba(170,219,254,0.15)",
      text: "#E3EFF8",
      muted: "#C5D6E2",
      fill: ["#FFB54D", "#FFB54D"],
      onFill: "#331C00",
      accent: "#BCE2FE",
      onAccent: "#12212D",
      glow: [
        "rgba(38,82,113,0.55)",
        "rgba(35,64,90,0.3)",
        "rgba(38,82,113,0.18)",
      ],
      bubble: ["#1D3D52", "#265675"],
      bubbleLine: "#51A2D4",
      page: "#0D151D",
      rail: ["#265271", "#23405A"],
      sheen: ["#274B66", "#326285", "#24435D", "#295977"],
      rim: ["#83A7C4", "#304657", "#B0CBFE", "#456489", "#1F2D39"],
      avatar: ["#ACDCFE", "#20394A"],
    },
    light: {
      grain: false,
      gradient: ["#F4FAFE", "#F4FAFE", "#D6EEFF"],
      panel: "#FFFFFF",
      inBubble: "#FFFFFF",
      field: "rgba(255,255,255,0.55)",
      active: "rgba(255,255,255,0.74)",
      text: "#253139",
      muted: "#505E68",
      fill: ["#FFA62E", "#FFA62E"],
      onFill: "#331C00",
      accent: "#225A7E",
      onAccent: "#F4FAFE",
      glow: [
        "rgba(175,221,255,0.34)",
        "rgba(147,208,250,0.18)",
        "rgba(175,221,255,0.08)",
      ],
      bubble: ["#D7EEFE", "#CAE8FE"],
      bubbleLine: "#7BC1ED",
      page: "#DBF0FE",
      rail: ["#AFDDFF", "#93D0FA"],
      sheen: ["#C9E8FF", "#A6D8FD", "#DAEFFF", "#B4DFFE"],
      rim: ["#FFFFFF", "#A9B3BB", "#CBDCFE", "#F0F6FF", "#738490"],
      avatar: ["#ACDCFE", "#20394A"],
    },
  },
  champagne: {
    label: "Champagne Emerald",
    dark: {
      gradient: ["#241F13", "#241F13", "#3E351F"],
      panel: "#342D1F",
      inBubble: "#413A29",
      field: "rgba(232,209,168,0.08)",
      active: "rgba(232,209,168,0.15)",
      text: "#F1ECE4",
      muted: "#DAD3C7",
      fill: ["#6FDCAE", "#6FDCAE"],
      onFill: "#06281C",
      accent: "#F0D9AE",
      onAccent: "#241F13",
      glow: [
        "rgba(91,76,44,0.55)",
        "rgba(70,61,36,0.3)",
        "rgba(91,76,44,0.18)",
      ],
      bubble: ["#433822", "#5F4F2E"],
      bubbleLine: "#B29460",
      page: "#16140C",
      rail: ["#5B4C2C", "#463D24"],
      sheen: ["#52462B", "#6C5B38", "#4A3F26", "#625131"],
      rim: ["#AEA185", "#4A4231", "#D2CE8E", "#6A6241", "#2F2B1F"],
      avatar: ["#E6D2AD", "#3E3523"],
    },
    light: {
      grain: false,
      gradient: ["#FBF9F4", "#FBF9F4", "#F4E9D5"],
      panel: "#FFFFFF",
      inBubble: "#FFFFFF",
      field: "rgba(255,255,255,0.55)",
      active: "rgba(255,255,255,0.74)",
      text: "#342F27",
      muted: "#605B51",
      fill: ["#0F6B4F", "#0F6B4F"],
      onFill: "#FFFFFF",
      accent: "#64522C",
      onAccent: "#FBF9F4",
      glow: [
        "rgba(231,212,176,0.34)",
        "rgba(220,197,155,0.18)",
        "rgba(231,212,176,0.08)",
      ],
      bubble: ["#F4E9D6", "#F0E1C8"],
      bubbleLine: "#CEB486",
      page: "#F4EBDD",
      rail: ["#E7D4B0", "#DCC59B"],
      sheen: ["#EFE2C9", "#E2CFAA", "#F4EBD8", "#E8D7B7"],
      rim: ["#FFFFFF", "#B5B1AA", "#E1E0A4", "#F9F7E1", "#888175"],
      avatar: ["#E6D2AD", "#3E3523"],
    },
  },
};

/**
 * Accents work in every theme: they replace its button colour and the matching text colour.
 * [button, text on it, coloured text, text on that]
 */
const accent = (label, light, dark) => {
  const toColors = ([fill, onFill, text, onText]) => ({
    fill: [fill, fill],
    onFill,
    accent: text,
    onAccent: onText,
  });
  return { label, light: toColors(light), dark: toColors(dark) };
};

export const accents = {
  theme: { label: "Match theme" },
  gold: accent(
    "Gold",
    ["#FFC800", "#2B2300", "#6B4E00", "#FFFFFF"],
    ["#FFCB2E", "#2B2300", "#FFDB73", "#2B2300"],
  ),
  amber: accent(
    "Amber",
    ["#FFA62E", "#331C00", "#7A4300", "#FFFFFF"],
    ["#FFB54D", "#331C00", "#FFCB85", "#331C00"],
  ),
  coral: accent(
    "Coral",
    ["#FF8472", "#3D0D05", "#96301C", "#FFFFFF"],
    ["#FF9B8A", "#3D0D05", "#FFBDB1", "#3D0D05"],
  ),
  rose: accent(
    "Rose",
    ["#C93A63", "#FFFFFF", "#98264A", "#FFFFFF"],
    ["#FF9DB9", "#3B0A1B", "#FFBDD0", "#3B0A1B"],
  ),
  violet: accent(
    "Violet",
    ["#6B52E8", "#FFFFFF", "#4E33CD", "#FFFFFF"],
    ["#B5A6FF", "#1B1140", "#CFC5FF", "#1B1140"],
  ),
  sapphire: accent(
    "Sapphire",
    ["#2563EB", "#FFFFFF", "#1B49CC", "#FFFFFF"],
    ["#8DBBFF", "#071B3D", "#B4D2FF", "#071B3D"],
  ),
  teal: accent(
    "Teal",
    ["#0E7490", "#FFFFFF", "#0B5C73", "#FFFFFF"],
    ["#69DDE6", "#05262B", "#A0EAF0", "#05262B"],
  ),
  emerald: accent(
    "Emerald",
    ["#0F6B4F", "#FFFFFF", "#0C5F46", "#FFFFFF"],
    ["#6FDCAE", "#06281C", "#A2EBCB", "#06281C"],
  ),
  graphite: accent(
    "Graphite",
    ["#2B3230", "#FFFFFF", "#2B3230", "#FFFFFF"],
    ["#EDF1EF", "#1A1F1D", "#EDF1EF", "#1A1F1D"],
  ),
};
