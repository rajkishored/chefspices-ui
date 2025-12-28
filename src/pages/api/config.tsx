import axios from "axios";

export const baseURL = `http://localhost:5000/api/`;

const axiosInstance = axios.create({
  baseURL: baseURL,
  timeout: 20000,
});

axiosInstance.interceptors.request.use((config) => {
  const token =
    sessionStorage.getItem("authToken") ||
    localStorage.getItem("authToken") ||
    "";
    // alert(token)  
  config.params = config.params || {};
  if (!!token && config.headers.Brearer === undefined) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
export default axiosInstance;
