import api from "./api";

export const getStockHistory = async (params = {}) => {
  const response = await api.get("/stock-movements", {
    params,
  });

  return response.data.data;
};
export const getAllStockHistory = async (params = {}) => {
  // Ambil halaman pertama dengan filter yang sedang digunakan
  const firstPage = await getStockHistory({
    ...params,
    page: 1,
  });

  const allData = [...(firstPage.data || [])];

  // Ambil halaman berikutnya sampai seluruh data terkumpul
  for (let page = 2; page <= firstPage.last_page; page += 1) {
    const result = await getStockHistory({
      ...params,
      page,
    });

    allData.push(...(result.data || []));
  }

  return allData;
};
