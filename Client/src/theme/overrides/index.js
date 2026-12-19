import baseline from "./baseline";
import buttons from "./buttons";
import dataDisplay from "./dataDisplay";
import inputs from "./inputs";
import surfaces from "./surfaces";

/** All MUI component overrides, built from one set of colour tokens. */
const componentOverrides = (t) => ({
  ...baseline(t),
  ...buttons(t),
  ...inputs(t),
  ...surfaces(t),
  ...dataDisplay(t),
});

export default componentOverrides;
