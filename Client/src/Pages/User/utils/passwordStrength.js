import { PASSWORD_MIN_LENGTH } from "../Services/constants";

const LEVELS = [
  { label: "Weak", color: "error" },
  { label: "Fair", color: "warning" },
  { label: "Good", color: "info" },
  { label: "Strong", color: "success" },
];

/** { label, color, level } for a password. Too short is always weak. */
export const getPasswordStrength = (password) => {
  const isRepetitive = new Set(password).size < 4;
  const points = [
    password.length >= 12,
    /[a-z]/.test(password) && /[A-Z]/.test(password),
    /\d/.test(password) && /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;
  const score =
    password.length < PASSWORD_MIN_LENGTH || isRepetitive ? 0 : points;
  return { ...LEVELS[score], level: score + 1 };
};
