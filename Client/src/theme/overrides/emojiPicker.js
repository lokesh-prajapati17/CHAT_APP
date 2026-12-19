import { radius } from "../tokens";

/** CSS variables that give emoji-picker-react the app's colours. Pass as its `style` prop. */
const emojiPickerStyle = (t) => ({
  "--epr-bg-color": t.paper,
  "--epr-category-label-bg-color": t.paper,
  "--epr-emoji-variation-picker-bg-color": t.paper,
  "--epr-skin-tone-picker-menu-color": t.paper,
  "--epr-picker-border-color": t.line,
  "--epr-preview-border-color": t.line,
  "--epr-picker-border-radius": `${radius}px`,
  "--epr-text-color": t.muted,
  "--epr-category-label-text-color": t.muted,
  "--epr-preview-text-color": t.muted,
  "--epr-search-input-text-color": t.text,
  "--epr-search-input-placeholder-color": t.muted,
  "--epr-search-input-bg-color": t.surface,
  "--epr-search-input-bg-color-active": t.inputFocus,
  "--epr-search-border-color": t.line,
  "--epr-search-border-color-active": t.accent,
  "--epr-highlight-color": t.accent,
  "--epr-category-icon-active-color": t.accent,
  "--epr-category-icon-inactive-color": t.muted,
  "--epr-hover-bg-color": t.accentSoft,
  "--epr-focus-bg-color": t.accentSoft,
  "--epr-hover-bg-color-reduced-opacity": t.accentSoft,
  "--epr-font-family": "inherit",
  border: 0,
});

export default emojiPickerStyle;
