import api from "./apiClient";

export const analyticsService = {
  async getOverview() {
    const { data } = await api.get("/analytics/summary");
    return data?.data || data;
  },

  async getTrends() {
    const { data } = await api.get("/analytics/chart");
    return data?.data || data;
  },

  async getCategories() {
    const { data } = await api.get("/analytics/expense-breakdown");
    return data?.data || data;
  },
};
