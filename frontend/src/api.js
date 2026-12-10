import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  withCredentials: true,
});

export function getApiErrorMessage(error, fallback) {
  const data = error?.response?.data;
  const message = data?.errorMessage || data?.error || data?.message;

  return typeof message === "string" ? message : fallback;
}

export default api;
