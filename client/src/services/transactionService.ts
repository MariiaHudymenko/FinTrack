import api from "./apiClient";

export const transactionService = {
  async getAll(params: Record<string, unknown>) {
    const res = await api.get("/transaction/all", { params });
    return res.data;
  },

  async getById(id: string) {
    const res = await api.get(`/transaction/${id}`);
    return res.data?.transaction || res.data;
  },

  async create(data: any) {
    const res = await api.post("/transaction/create", data);
    return res.data;
  },

  async update(id: string, data: any) {
    const res = await api.put(`/transaction/update/${id}`, data);
    return res.data;
  },

  async delete(id: string) {
    const res = await api.delete(`/transaction/delete/${id}`);
    return res.data;
  },

  async deleteMany(ids: string[]) {
    const res = await api.delete(`/transaction/bulk-delete`, {
      data: { transactionIds: ids },
    });
    return res.data;
  },

  async duplicate(id: string) {
    const res = await api.post(`/transaction/duplicate/${id}`);
    return res.data;
  },

  async scanReceipt(file: File) {
    const formData = new FormData();
    formData.append("receipt", file);

    const res = await api.post("/transaction/scan-receipt", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    return res.data?.data || res.data;
  },
};
