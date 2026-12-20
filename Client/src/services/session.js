import axios from "axios";
import { API_BASE_URL } from "@/config";

// The access token stays in memory only. The refresh token is an httpOnly
// cookie, so scripts can never read it.
const REFRESH_URL = `${API_BASE_URL}/api/auth/refresh`;
const RENEW_BEFORE_MS = 30 * 1000;

let session = null; // { accessToken, expiresAt }
let refreshing = null; // shared, so parallel calls refresh only once
let handleEnded = () => {};

/** `onEnded` runs when the server no longer accepts the session. */
export const onSessionEnded = (onEnded) => {
  handleEnded = onEnded;
};

export const startSession = ({ accessToken, expiresIn }) => {
  session = { accessToken, expiresAt: Date.now() + expiresIn * 1000 };
};

export const clearSession = () => {
  session = null;
};

const requestRefresh = async () => {
  try {
    const { data } = await axios.post(REFRESH_URL, null, {
      withCredentials: true,
      timeout: 20000,
      skipAuth: true, // tells ApiServices not to retry this one
    });
    startSession(data.data);
    return data.data;
  } catch (error) {
    if (error.response?.status === 401) {
      clearSession();
      handleEnded();
    }
    throw error;
  }
};

/** Gets a new access token. Resolves to { user, accessToken, expiresIn }. */
export const refreshSession = () => {
  refreshing ??= requestRefresh().finally(() => {
    refreshing = null;
  });
  return refreshing;
};

/** A token that is valid right now, refreshed first when it is about to expire. */
export const getAccessToken = async () => {
  if (session && session.expiresAt - Date.now() > RENEW_BEFORE_MS)
    return session.accessToken;
  return (await refreshSession()).accessToken;
};
