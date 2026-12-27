import { find } from "linkifyjs";
import { getAttachments } from "@/utils/helpers";

/**
 * Turns the editor's document into what a message stores: plain `text`, and the
 * `formats` of its parts as { mark, from, to }, such as { mark: "bold", from: 0, to: 5 }.
 * A list item is a line that starts with its bullet or number, with the mark "list".
 * So the text can be read without the formats too, as in the chat list or when copied.
 */
export const readDocument = (doc) => {
  const lines = [];
  const formats = [];
  let length = 0; // of the lines so far

  const addLine = (paragraph, prefix) => {
    const start = length;
    let line = prefix;
    paragraph.forEach(({ isText, text: content, marks }) => {
      const from = start + line.length;
      line += isText ? content : "\n"; // anything else is a line break
      if (!isText) return;
      marks.forEach(({ type }) =>
        formats.push({ mark: type.name, from, to: start + line.length }),
      );
    });
    if (prefix) formats.push({ mark: "list", from: start, to: start + line.length });
    lines.push(line);
    length += line.length + 1; // and the line break after it
  };

  const addBlock = (block, indent) => {
    if (block.type.name === "paragraph") return addLine(block, indent);
    block.forEach((item, _offset, index) => {
      const marker =
        block.type.name === "orderedList" ? `${block.attrs.start + index}.` : "•";
      item.forEach((child, _childOffset, childIndex) =>
        childIndex === 0
          ? addLine(child, `${indent}${marker} `)
          : addBlock(child, `${indent}    `),
      );
    });
  };
  doc.forEach((block) => addBlock(block, ""));
  let text = lines.join("\n");

  // Without the empty space around it, the text starts earlier.
  const start = text.length - text.trimStart().length;
  text = text.trim();
  const move = (position) =>
    Math.min(Math.max(position - start, 0), text.length);
  return {
    text,
    formats: formats
      .map(({ mark, from, to }) => ({ mark, from: move(from), to: move(to) }))
      .filter(({ from, to }) => from < to),
  };
};

/** Web and email addresses in a text, as { href, from, to }. */
export const findLinks = (text) =>
  find(text, null, { defaultProtocol: "https" })
    .filter(({ href }) => /^(https?|mailto):/i.test(href))
    .map(({ href, start, end }) => ({ href, from: start, to: end }));

/**
 * Cuts a message into blocks, and those where the look of the text changes:
 * [{ marker, parts: [{ text, marks, href }] }]. Only list items have a `marker`.
 */
export const splitMessage = (text, formats = []) => {
  const items = formats.filter(({ mark }) => mark === "list");
  const inline = formats.filter(({ mark }) => mark !== "list");
  const links = findLinks(text).filter(
    (link) =>
      !inline.some(
        ({ mark, from, to }) =>
          mark === "code" && from < link.to && link.from < to,
      ),
  );
  const cuts = [...inline, ...links].flatMap(({ from, to }) => [from, to]);

  const getParts = (start, end) => {
    const inside = cuts.filter((cut) => cut > start && cut < end);
    const points = [...new Set([start, ...inside, end])].sort((a, b) => a - b);
    return points.slice(0, -1).map((from, index) => {
      const covers = (range) => range.from <= from && from < range.to;
      return {
        text: text.slice(from, points[index + 1]),
        marks: inline.filter(covers).map(({ mark }) => mark),
        href: links.find(covers)?.href,
      };
    });
  };

  const blocks = [];
  let position = 0;
  items.forEach(({ from, to }) => {
    if (position < from) blocks.push({ parts: getParts(position, from) });
    const [marker] = text.slice(from, to).match(/^\s*\S*\s?/);
    blocks.push({ marker, parts: getParts(from + marker.length, to) });
    position = to + 1; // past the line break: an item is a line of its own
  });
  if (position < text.length)
    blocks.push({ parts: getParts(position, text.length) });
  return blocks;
};

/** What was shared in a chat, newest first: { media, links, docs }. Group notices have no text. */
export const getSharedContent = (messages) => {
  const newest = messages.filter(({ system }) => !system).toReversed();
  const files = newest.flatMap((message) =>
    getAttachments(message).map((attachment) => ({
      key: `${message._id}-${attachment.url}`,
      attachment,
    })),
  );
  return {
    media: files.filter(({ attachment }) => attachment.kind !== "file"),
    docs: files.filter(({ attachment }) => attachment.kind === "file"),
    links: newest.flatMap(({ _id, text, createdAt }) =>
      findLinks(text)
        .filter(({ href }) => href.startsWith("http"))
        .map(({ href, from }) => ({ key: `${_id}-${from}`, href, createdAt })),
    ),
  };
};
