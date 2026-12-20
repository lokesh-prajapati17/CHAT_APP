import { useEffect, useState } from "react";
import useDebounce from "@/hooks/useDebounce";
import userApiServices from "../Services/userApiServices";
import { USERNAME_RULE } from "../Services/constants";

const CHECK_DELAY_MS = 400;

const isSame = (a, b) => a.toLowerCase() === b.toLowerCase();

/**
 * "checking", "available" or "taken" while typing; null when there is nothing to say,
 * as for `ownUsername`, the one the user already has.
 */
export default function useUsernameStatus(input, ownUsername = "") {
  const username = input.trim();
  const settled = useDebounce(username, CHECK_DELAY_MS);
  const [result, setResult] = useState({ username: "", status: null });
  const isValid = USERNAME_RULE.isValidSync(username);

  useEffect(() => {
    if (!USERNAME_RULE.isValidSync(settled) || isSame(settled, ownUsername))
      return undefined;
    const controller = new AbortController();
    userApiServices
      .isUsernameAvailable(settled, { signal: controller.signal })
      .then((available) =>
        setResult({
          username: settled,
          status: available ? "available" : "taken",
        }),
      )
      // Only a hint: the server checks again on submit.
      .catch(
        (error) =>
          !error.isCanceled && setResult({ username: settled, status: null }),
      );
    return () => controller.abort();
  }, [settled, ownUsername]);

  if (!isValid || isSame(username, ownUsername)) return null;
  return result.username === username ? result.status : "checking";
}
