import axios from "axios";
import Cookies from "js-cookie";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// Attach JWT to every request if present
api.interceptors.request.use((config) => {
  const token = Cookies.get("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Every backend response is wrapped in a BaseResponse envelope:
// { timestamp, status, statusCode, message, data }. Unwrap it here so
// every call site in the app can keep doing `const { data } = await api.get(...)`
// and get the actual payload, not the envelope.
api.interceptors.response.use(
  (response) => {
    // BaseResponse always includes statusCode; use that as the envelope
    // signature rather than checking for "data" specifically, since
    // @JsonInclude(NON_NULL) on the backend omits the "data" key entirely
    // for responses that never set a payload (e.g. DELETE endpoints).
    if (response.data && typeof response.data === "object" && "statusCode" in response.data) {
      response.data = response.data.data;
    }
    return response;
  },
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      "Something went wrong. Please try again.";
    return Promise.reject(new Error(message));
  }
);

export default api;
