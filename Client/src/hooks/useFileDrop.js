import { useEffect, useEffectEvent, useState } from "react";

// Browsers repeat "dragover" at least every 550 ms, also while the mouse is still.
const DRAG_ENDED_MS = 700;

const hasFiles = ({ dataTransfer }) =>
  Boolean(dataTransfer?.types.includes("Files"));

/** The dropped files. Folders cannot be read as one, so they are only counted. */
const readDrop = ({ items }) => {
  const entries = [...items].filter(({ kind }) => kind === "file");
  const files = entries
    .filter((item) => !item.webkitGetAsEntry?.()?.isDirectory)
    .map((item) => item.getAsFile())
    .filter(Boolean);
  return { files, skipped: entries.length - files.length };
};

/**
 * Lets files be dropped on the element of `ref`. Returns true while they are held over it.
 * Beside the element a drop does nothing; the browser would leave the app to open the file.
 * `onDrop` gets { files, skipped }, where `skipped` is the number of folders.
 */
export default function useFileDrop(ref, onDrop) {
  const [isOver, setIsOver] = useState(false);
  const handleDrop = useEffectEvent(onDrop);

  useEffect(() => {
    let timer;
    // Not every browser reports a cancelled drag, so it also ends when the events stop.
    const show = (over) => {
      clearTimeout(timer);
      setIsOver(over);
      if (over) timer = setTimeout(() => setIsOver(false), DRAG_ENDED_MS);
    };
    const isInside = ({ target }) => Boolean(ref.current?.contains(target));

    // Caught before anything else, such as the message editor, handles the files.
    const take = (event) => {
      event.preventDefault();
      event.stopPropagation();
    };
    const onDrag = (event) => {
      if (!hasFiles(event)) return;
      take(event);
      const inside = isInside(event);
      event.dataTransfer.dropEffect = inside ? "copy" : "none";
      show(inside);
    };
    const onLeave = (event) => {
      if (!event.relatedTarget) show(false); // left the window
    };
    const onDropped = (event) => {
      if (!hasFiles(event)) return;
      take(event);
      show(false);
      if (isInside(event)) handleDrop(readDrop(event.dataTransfer));
    };

    const listeners = {
      dragenter: onDrag,
      dragover: onDrag,
      dragleave: onLeave,
      drop: onDropped,
    };
    Object.entries(listeners).forEach(([type, listener]) =>
      window.addEventListener(type, listener, true),
    );
    return () => {
      clearTimeout(timer);
      Object.entries(listeners).forEach(([type, listener]) =>
        window.removeEventListener(type, listener, true),
      );
    };
  }, [ref]);

  return isOver;
}
