import axios from "axios";

const API = axios.create({
  baseURL: "http://127.0.0.1:8000",
});

export const getCities = () => API.get("/cities");
export const getNodes = (city) => API.get(`/nodes/${city}`);
export const getNodeData = (city, node) =>
  API.get(`/node-data/${city}/${node}`);
