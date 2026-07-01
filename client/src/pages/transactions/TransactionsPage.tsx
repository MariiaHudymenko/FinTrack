import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import { transactionService } from "../../services/transactionService";
import CreateTransactionForm from "./CreateTransactionForm";
import Modal from "../../components/ui/Modal";
import EditTransactionForm from "./EditTransactionForm";
import { format } from "date-fns";

type Filters = {
  search: string;
  type: string;
  category: string;
  from: string;
  to: string;
  pageNumber: number;
  pageSize: number;
};

export default function TransactionsPage() {
  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [pagination, setPagination] = useState<any>(null);

  const [filters, setFilters] = useState<Filters>({
    search: "",
    type: "",
    category: "",
    from: "",
    to: "",
    pageNumber: 1,
    pageSize: 10,
  });

  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await transactionService.getAll(filters);
      setTransactions(res.transactions);
      setPagination(res.pagination);
    } catch (e: any) {
      console.error(e);
      toast.error("Не вдалося завантажити транзакції");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    filters.pageNumber,
    filters.pageSize,
    filters.search,
    filters.type,
    filters.category,
    filters.from,
    filters.to,
  ]);

  const onChangeFilter = (field: keyof Filters, value: string | number) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
      pageNumber: 1,
    }));
  };

  const toggleSelect = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selected.length === transactions.length) {
      setSelected([]);
    } else {
      setSelected(transactions.map((t) => t._id));
    }
  };

  const deleteSelected = async () => {
    if (!selected.length) return;
    if (!confirm("Видалити вибрані транзакції?")) return;

    try {
      await transactionService.deleteMany(selected);
      toast.success("Транзакції видалені");
      setSelected([]);
      fetchData();
    } catch (e) {
      toast.error("Не вдалося видалити");
    }
  };

  const handleDuplicate = async (id: string) => {
    try {
      await transactionService.duplicate(id);
      toast.success("Створено дублікат транзакції");
      fetchData();
    } catch (e) {
      toast.error("Не вдалося створити дублікат");
    }
  };

  const handleUploadReceipt = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const data = await transactionService.scanReceipt(file);
      toast.success(
        `AI розпізнав чек: категорія — ${data.category || "невідома"}`
      );
      fetchData();
    } catch (err) {
      toast.error("Не вдалося розпізнати чек");
    } finally {
      e.target.value = "";
    }
  };

  const openEditModal = (id: string) => {
    setEditingId(id);
    setEditOpen(true);
  };

  if (loading) return <p>Завантаження...</p>;

  return (
    <div className="space-y-6 text-[#4a3d35]">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Транзакції</h1>
          <p className="text-sm text-[#8e7a72]">
            Переглядайте, фільтруйте та керуйте усіма операціями
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <label className="cursor-pointer bg-[#f1e0d6] hover:bg-[#e7cfc1] text-[#4a3d35] px-4 py-2 rounded-lg text-sm border border-[#e0c7bb]">
            Завантажити чек (AI)
            <input
              type="file"
              className="hidden"
              onChange={handleUploadReceipt}
            />
          </label>

          <button
            onClick={() => setCreateOpen(true)}
            className="bg-[#c49b86] hover:bg-[#b58974] text-white px-4 py-2 rounded-lg text-sm"
          >
            + Нова транзакція
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-[#e8ded8] grid grid-cols-1 md:grid-cols-6 gap-4">
        <input
          placeholder="Пошук за назвою"
          className="border border-[#decac0] px-3 py-2 rounded-lg text-sm"
          value={filters.search}
          onChange={(e) => onChangeFilter("search", e.target.value)}
        />

        <select
          className="border border-[#decac0] px-3 py-2 rounded-lg text-sm"
          value={filters.type}
          onChange={(e) => onChangeFilter("type", e.target.value)}
        >
          <option value="">Тип</option>
          <option value="INCOME">Дохід</option>
          <option value="EXPENSE">Витрата</option>
        </select>

        <input
          placeholder="Категорія"
          className="border border-[#decac0] px-3 py-2 rounded-lg text-sm"
          value={filters.category}
          onChange={(e) => onChangeFilter("category", e.target.value)}
        />

        <input
          type="date"
          className="border border-[#decac0] px-3 py-2 rounded-lg text-sm"
          value={filters.from}
          onChange={(e) => onChangeFilter("from", e.target.value)}
        />

        <input
          type="date"
          className="border border-[#decac0] px-3 py-2 rounded-lg text-sm"
          value={filters.to}
          onChange={(e) => onChangeFilter("to", e.target.value)}
        />

        <button
          onClick={deleteSelected}
          className="bg-[#f3d0c5] hover:bg-[#ecb9aa] text-[#5e3c33] px-3 py-2 rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={!selected.length}
        >
          Видалити вибрані
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-[#e8ded8] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#f7eee8] text-[#6d5a54]">
              <tr>
                <th className="p-3 w-10">
                  <input
                    type="checkbox"
                    checked={
                      transactions.length > 0 &&
                      selected.length === transactions.length
                    }
                    onChange={toggleSelectAll}
                  />
                </th>
                <th className="p-3">Дата</th>
                <th className="p-3">Назва</th>
                <th className="p-3">Категорія</th>
                <th className="p-3">Тип</th>
                <th className="p-3">Сума</th>
                <th className="p-3">Метод</th>
                <th className="p-3 text-right">Дії</th>
              </tr>
            </thead>

            <tbody>
              {transactions.map((t) => (
                <tr
                  key={t._id}
                  className="border-t border-[#f0e3dc] hover:bg-[#fbf5f1] transition-colors"
                >
                  <td className="p-3">
                    <input
                      type="checkbox"
                      checked={selected.includes(t._id)}
                      onChange={() => toggleSelect(t._id)}
                    />
                  </td>
                  <td className="p-3">
                    {t.date ? format(new Date(t.date), "dd.MM.yyyy") : "-"}
                  </td>
                  <td className="p-3 font-medium">{t.title}</td>
                  <td className="p-3">{t.category}</td>
                  <td className="p-3">
                    {t.type === "INCOME" ? (
                      <span className="px-2 py-1 rounded-full text-xs font-semibold bg-[#e1f3d4] text-[#4c7b2e]">
                        Дохід
                      </span>
                    ) : (
                      <span className="px-2 py-1 rounded-full text-xs font-semibold bg-[#fbe0d7] text-[#b43421]">
                        Витрата
                      </span>
                    )}
                  </td>
                  <td className="p-3 font-semibold">
                    {t.type === "INCOME" ? "+" : "-"}${Math.abs(t.amount)}
                  </td>
                  <td className="p-3 text-xs text-[#8e7a72]">
                    {t.paymentMethod || "—"}
                  </td>
                  <td className="p-3">
                    <div className="flex justify-end gap-3 text-xs">
                      <button
                        onClick={() => handleDuplicate(t._id)}
                        className="text-[#8b6f63] hover:underline"
                      >
                        Дублікат
                      </button>
                      <button
                        onClick={() => openEditModal(t._id)}
                        className="text-[#4a3d35] hover:underline"
                      >
                        Редагувати
                      </button>
                      <button
                        onClick={async () => {
                          if (!confirm("Видалити транзакцію?")) return;
                          try {
                            await transactionService.delete(t._id);
                            toast.success("Транзакцію видалено");
                            fetchData();
                          } catch {
                            toast.error("Помилка видалення");
                          }
                        }}
                        className="text-red-500 hover:underline"
                      >
                        Видалити
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {transactions.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="p-6 text-center text-[#8e7a72] text-sm"
                  >
                    Транзакцій ще немає. Додайте першу!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex justify-center gap-3 mt-4 text-sm">
          <button
            disabled={filters.pageNumber <= 1}
            onClick={() => onChangeFilter("pageNumber", filters.pageNumber - 1)}
            className="px-3 py-2 border border-[#decac0] rounded-lg disabled:opacity-50"
          >
            Назад
          </button>

          <span className="px-3 py-2 text-[#6d5a54]">
            Сторінка {filters.pageNumber} з {pagination.totalPages}
          </span>

          <button
            disabled={filters.pageNumber >= pagination.totalPages}
            onClick={() => onChangeFilter("pageNumber", filters.pageNumber + 1)}
            className="px-3 py-2 border border-[#decac0] rounded-lg disabled:opacity-50"
          >
            Далі
          </button>
        </div>
      )}

      {/* Create modal */}
      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Нова транзакція"
      >
        <CreateTransactionForm
          onSuccess={() => {
            setCreateOpen(false);
            fetchData();
          }}
        />
      </Modal>

      {/* Edit modal */}
      <Modal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        title="Редагувати транзакцію"
      >
        {editingId && (
          <EditTransactionForm
            id={editingId}
            onSuccess={() => {
              setEditOpen(false);
              fetchData();
            }}
          />
        )}
      </Modal>
    </div>
  );
}
