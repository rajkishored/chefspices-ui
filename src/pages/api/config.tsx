import axios from "axios";

export const baseURL = `https://api.hikoki-powertools.co.in/api/`;

const axiosInstance = axios.create({
  baseURL: baseURL,
  timeout: 20000,
});

axiosInstance.interceptors.request.use((config) => {
  const token =
    sessionStorage.getItem("authToken") ||
    localStorage.getItem("authToken") ||
    "";
  config.params = config.params || {};
  if (!!token && config.headers.Brearer === undefined) {
    config.headers.Token = `${token}`;
  }
  return config;
});
export default axiosInstance;
