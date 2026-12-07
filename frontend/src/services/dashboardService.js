import api from "./api";

export const getDashboard = async (months = 6) => {
  const response = await api.get("/dashboard", {
    params: {
      months,
    },
  });

  return response.data.data;
};
