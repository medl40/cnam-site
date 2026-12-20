import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;
export const STATIC_PREVIEW = process.env.REACT_APP_STATIC_PREVIEW === "true";
export const http = axios.create({ baseURL: API });

export const authed = async (getToken) => ({ headers: { Authorization: `Bearer ${await getToken()}` } });

export const asList = (res) => (Array.isArray(res?.data) ? res.data : []);
