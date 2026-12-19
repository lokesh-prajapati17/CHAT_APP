import { useRef } from "react";
import { toast } from "react-toastify";
import { MAX_IMAGE_SIZE_MB } from "@/config";

const getImageError = (file) => {
  if (!file.type.startsWith("image/")) return "Please choose an image file";
  if (file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024) return `Image must be smaller than ${MAX_IMAGE_SIZE_MB} MB`;
  return null;
};

/** Opens the file dialog from any control: <ImagePicker Trigger={Button} onPick={...} {...buttonProps} /> */
export default function ImagePicker({ Trigger, onPick, ...triggerProps }) {
  const inputRef = useRef(null);

  const handleChange = (event) => {
    const file = event.target.files?.[0];
    event.target.value = ""; // lets the same file be picked again
    if (!file) return;
    const error = getImageError(file);
    if (error) toast.error(error);
    else onPick(file);
  };

  return (
    <>
      <Trigger {...triggerProps} onClick={() => inputRef.current?.click()} />
      <input ref={inputRef} type="file" accept="image/*" hidden onChange={handleChange} />
    </>
  );
}
