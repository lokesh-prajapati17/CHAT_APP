import { getExtension } from "@/utils/helpers";

const MAX_TEXT_BYTES = 2 * 1024 * 1024;
const MAX_ROWS = 500; // per sheet

/** Formats the browser shows by itself: [type, mime]. */
const NATIVE = {
  pdf: ["pdf", "application/pdf"],
  mp3: ["audio", "audio/mpeg"],
  m4a: ["audio", "audio/mp4"],
  aac: ["audio", "audio/aac"],
  wav: ["audio", "audio/wav"],
  ogg: ["audio", "audio/ogg"],
  opus: ["audio", "audio/ogg"],
  flac: ["audio", "audio/flac"],
  svg: ["image", "image/svg+xml"],
  avif: ["image", "image/avif"],
  bmp: ["image", "image/bmp"],
  ico: ["image", "image/x-icon"],
  heic: ["image", "image/heic"], // Safari only
  m4v: ["video", "video/mp4"],
  ogv: ["video", "video/ogg"],
  mkv: ["video", "video/x-matroska"],
};

const openZip = async (blob) => (await import("jszip")).default.loadAsync(blob);

/** Formats that need a reader, downloaded the first time one is opened. */
const READERS = {
  docx: async (blob) => ({ type: "word", blob }),

  xlsx: async (blob) => {
    const { default: readExcelFile } = await import("read-excel-file/browser");
    const sheets = await readExcelFile(blob);
    return {
      type: "sheets",
      sheets: sheets.map(({ sheet, data }) => ({ name: sheet, rows: data.slice(0, MAX_ROWS), hidden: Math.max(0, data.length - MAX_ROWS) })),
    };
  },

  // The words on each slide, without the design
  pptx: async (blob) => {
    const zip = await openZip(blob);
    const numberOf = ({ name }) => Number(name.match(/\d+/)[0]);
    const slides = zip.file(/^ppt\/slides\/slide\d+\.xml$/).sort((a, b) => numberOf(a) - numberOf(b));
    const texts = await Promise.all(
      slides.map(async (slide, index) => {
        const xml = new DOMParser().parseFromString(await slide.async("string"), "text/xml");
        const lines = [...xml.getElementsByTagName("a:p")].map((line) => [...line.getElementsByTagName("a:t")].map((t) => t.textContent).join(""));
        return `Slide ${index + 1}\n${lines.filter(Boolean).join("\n")}`;
      }),
    );
    return { type: "text", text: texts.join("\n\n"), note: "Only the text of the slides is shown. Download the file to see the design." };
  },

  zip: async (blob) => {
    const names = Object.values((await openZip(blob)).files).filter(({ dir }) => !dir).map(({ name }) => name);
    return { type: "text", text: names.join("\n"), note: `${names.length} files inside` };
  },
};

/** Text of any kind: notes, CSV, JSON, code. Resolves to null for other contents. */
const readText = async (blob) => {
  try {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(await blob.arrayBuffer());
    return text.includes("\0") ? null : { type: "text", text };
  } catch {
    return null;
  }
};

/**
 * Gets a file ready to be shown. Resolves to { type, ... }, or null if there is no preview for it.
 * The type comes from the file's name, and a `src` must be revoked when it is no longer shown.
 */
export default async function loadPreview({ kind, name, size }, url, signal) {
  if (kind !== "file") return { type: kind, src: url }; // photos and videos need no preparation

  const extension = getExtension(name);
  const native = Object.hasOwn(NATIVE, extension) && NATIVE[extension];
  const reader = Object.hasOwn(READERS, extension) && READERS[extension];
  if (!native && !reader && size > MAX_TEXT_BYTES) return null;
  if (extension === "pdf" && !navigator.pdfViewerEnabled) return null; // most phones

  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error("File not found");
  const blob = await response.blob();

  if (native) {
    const [type, mime] = native;
    return { type, src: URL.createObjectURL(new Blob([blob], { type: mime })) };
  }
  return reader ? reader(blob) : readText(blob);
}
