import baseline from "./baseline";
import buttons from "./buttons";
import dataDisplay from "./dataDisplay";
import inputs from "./inputs";
import surfaces from "./surfaces";

/** All MUI component overrides, built from one set of colour tokens. `glass` is from ../glass.js. */
const componentOverrides = (t, glass) => ({
  ...baseline(t),
  ...buttons(t, glass),
  ...inputs(t),
  ...surfaces(t, glass),
  ...dataDisplay(t, glass),
});

export default componentOverrides;
