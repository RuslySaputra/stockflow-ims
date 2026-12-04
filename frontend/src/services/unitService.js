import api from "./api";

export const getUnits = async () => {
  const response = await api.get("/units");
  return response.data.data;
};
