import axios, { type AxiosError } from "axios";
import Cookies from "js-cookie";

export const ADMIN_TOKEN_COOKIE = "traktivo_admin_token";

const api = axios.create({
  baseURL: "/",
  withCredentials: false,
});

api.interceptors.request.use((config) => {
  const token = Cookies.get(ADMIN_TOKEN_COOKIE);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401 && typeof window !== "undefined") {
      Cookies.remove(ADMIN_TOKEN_COOKIE, { path: "/" });

      if (window.location.pathname !== "/login") {
        window.location.assign("/login");
      }
    }

    return Promise.reject(error);
  },
);

export default api;
