import { useEffect, useState } from "react";
import useDebounce from "@/hooks/useDebounce";
import userApiServices from "../Services/userApiServices";
import { USERNAME_RULE } from "../Services/constants";

const CHECK_DELAY_MS = 400;

/** "checking", "available" or "taken" while typing; null when there is nothing to say. */
export default function useUsernameStatus(input) {
  const username = input.trim();
  const settled = useDebounce(username, CHECK_DELAY_MS);
  const [result, setResult] = useState({ username: "", status: null });
  const isValid = USERNAME_RULE.isValidSync(username);

  useEffect(() => {
    if (!USERNAME_RULE.isValidSync(settled)) return undefined;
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
  }, [settled]);

  if (!isValid) return null;
  return result.username === username ? result.status : "checking";
}
