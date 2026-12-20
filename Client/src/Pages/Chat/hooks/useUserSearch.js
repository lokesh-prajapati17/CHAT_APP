import { useEffect, useState } from "react";
import useDebounce from "@/hooks/useDebounce";
import toastService from "@/services/toastService";
import chatApiServices from "../Services/chatApiServices";
import { SEARCH_DELAY_MS } from "../Services/constants";

/** Everything a search for people needs: the box, and the props of a UserList. */
export default function useUserSearch() {
  const [{ search, users, loading }, setState] = useState({
    search: "",
    users: [],
    loading: true,
  });
  const updateState = (patch) => setState((prev) => ({ ...prev, ...patch }));
  const term = useDebounce(search.trim(), SEARCH_DELAY_MS);

  // A newer search cancels the one before it.
  useEffect(() => {
    const controller = new AbortController();
    chatApiServices
      .getUsers(term, { signal: controller.signal })
      .then((found) => updateState({ users: found, loading: false }))
      .catch((error) => {
        if (error.isCanceled) return;
        toastService.apiError(error);
        updateState({ users: [], loading: false });
      });
    return () => controller.abort();
  }, [term]);

  return {
    search,
    setSearch: (value) => updateState({ search: value }),
    results: {
      users,
      loading,
      emptyText: term ? `No one found for "${term}"` : "No other users yet",
    },
  };
}
