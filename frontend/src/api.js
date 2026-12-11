import axios from "axios";
import { API_BASE_URL } from "./config";

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

export function getApiErrorMessage(error, fallback) {
  const data = error?.response?.data;
  const message = data?.errorMessage || data?.error || data?.message;

  return typeof message === "string" ? message : fallback;
}

export default api;
