import axios from "axios";

const BASE_URL = process.env.REACT_APP_API_URL;

const getToken = () =>
  localStorage.getItem("authToken") || localStorage.getItem("token");

export const API = axios.create({
  baseURL: BASE_URL,
});

API.interceptors.request.use((req) => {
  const token = getToken();
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

export const AUTH_API = axios.create({
  baseURL: BASE_URL,
});

AUTH_API.interceptors.request.use((req) => {
  const token = getToken();
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});