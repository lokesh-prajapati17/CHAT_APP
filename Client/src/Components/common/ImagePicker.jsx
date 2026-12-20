import { useRef } from "react";
import { IMAGE_TYPES, MAX_IMAGE_SIZE_MB } from "@/config";
import toastService from "@/services/toastService";

const getImageError = (file) => {
  if (!IMAGE_TYPES.includes(file.type))
    return "Please choose a JPG, PNG, WebP or GIF image";
  if (file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024)
    return `Image must be smaller than ${MAX_IMAGE_SIZE_MB} MB`;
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
    if (error)
      toastService.error(error, {
        title: "Photo not added",
        id: "image-picker",
      });
    else onPick(file);
  };

  return (
    <>
      <Trigger {...triggerProps} onClick={() => inputRef.current?.click()} />
      <input
        ref={inputRef}
        type="file"
        accept={IMAGE_TYPES.join(",")}
        hidden
        onChange={handleChange}
      />
    </>
  );
}
