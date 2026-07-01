import { useEffect } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { transactionService } from "../../services/transactionService";

type FormValues = {
  title: string;
  amount: string;
  type: "INCOME" | "EXPENSE";
  category: string;
  date: string;
  description?: string;
  paymentMethod?: string;
  isRecurring?: boolean;
  recurringInterval?: "DAILY" | "WEEKLY" | "MONTHLY" | "YEARLY" | "";
};

export default function EditTransactionForm({
  id,
  onSuccess,
}: {
  id: string | null;
  onSuccess: () => void;
}) {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { isSubmitting },
  } = useForm<FormValues>();

  const isRecurring = watch("isRecurring");

  // Load transaction data
  useEffect(() => {
    const load = async () => {
      if (!id) return;

      try {
        const tx = await transactionService.getById(id);

        reset({
          title: tx.title,
          amount: String(tx.amount),
          type: tx.type,
          category: tx.category,
          date: tx.date ? String(tx.date).slice(0, 10) : "",
          description: tx.description || "",
          paymentMethod: tx.paymentMethod || "",
          isRecurring: tx.isRecurring || false,
          recurringInterval: tx.recurringInterval || "",
        });
      } catch (error: any) {
        toast.error("Не вдалося завантажити транзакцію");
      }
    };

    load();
  }, [id, reset]);

  const onSubmit = async (data: FormValues) => {
    if (!id) return;

    try {
      const body = {
        title: data.title,
        amount: Number(data.amount),
        type: data.type,
        category: data.category,
        date: data.date,
        description: data.description || undefined,
        paymentMethod: data.paymentMethod || undefined,
        isRecurring: !!data.isRecurring,
        recurringInterval:
          data.isRecurring && data.recurringInterval
            ? data.recurringInterval
            : null,
      };

      await transactionService.update(id, body);

      toast.success("Транзакцію оновлено!");

      onSuccess();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Не вдалося оновити транзакцію");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-[#4a3d35]">
      <h2 className="text-xl font-semibold mb-2">Редагувати транзакцію</h2>

      {/* Назва */}
      <div>
        <label className="block mb-1 text-sm">Назва</label>
        <input
          {...register("title", { required: true })}
          className="w-full border border-[#d3c6bd] rounded px-3 py-2"
        />
      </div>

      {/* Сума + тип */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block mb-1 text-sm">Сума</label>
          <input
            type="number"
            step="0.01"
            {...register("amount", { required: true })}
            className="w-full border border-[#d3c6bd] rounded px-3 py-2"
          />
        </div>

        <div>
          <label className="block mb-1 text-sm">Тип</label>
          <select
            {...register("type")}
            className="w-full border border-[#d3c6bd] rounded px-3 py-2"
          >
            <option value="INCOME">Дохід</option>
            <option value="EXPENSE">Витрата</option>
          </select>
        </div>
      </div>

      {/* Категорія */}
      <div>
        <label className="block mb-1 text-sm">Категорія</label>
        <input
          {...register("category", { required: true })}
          className="w-full border border-[#d3c6bd] rounded px-3 py-2"
        />
      </div>

      {/* Дата + метод оплати */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block mb-1 text-sm">Дата</label>
          <input
            type="date"
            {...register("date")}
            className="w-full border border-[#d3c6bd] rounded px-3 py-2"
          />
        </div>

        <div>
          <label className="block mb-1 text-sm">Спосіб оплати</label>
          <select
            {...register("paymentMethod")}
            className="w-full border border-[#d3c6bd] rounded px-3 py-2"
          >
            <option value="">Не вказано</option>
            <option value="CASH">Готівка</option>
            <option value="CARD">Картка</option>
            <option value="TRANSFER">Переказ</option>
            <option value="OTHER">Інше</option>
          </select>
        </div>
      </div>

      {/* Опис */}
      <div>
        <label className="block mb-1 text-sm">Опис (необов'язково)</label>
        <textarea
          {...register("description")}
          className="w-full border border-[#d3c6bd] rounded px-3 py-2"
          rows={3}
        />
      </div>

      {/* Повторення */}
      <div className="border-t border-[#e6dbd4] pt-4 mt-2 space-y-2">
        <label className="inline-flex items-center gap-2 text-sm">
          <input type="checkbox" {...register("isRecurring")} />
          <span>Повторювана транзакція</span>
        </label>

        {isRecurring && (
          <div>
            <label className="block mb-1 text-sm">Інтервал повторення</label>
            <select
              {...register("recurringInterval")}
              className="w-full border border-[#d3c6bd] rounded px-3 py-2"
            >
              <option value="">Оберіть інтервал</option>
              <option value="DAILY">Щодня</option>
              <option value="WEEKLY">Щотижня</option>
              <option value="MONTHLY">Щомісяця</option>
              <option value="YEARLY">Щороку</option>
            </select>
          </div>
        )}
      </div>

      {/* Submit */}
      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-4 py-2 rounded bg-[#c49b86] hover:bg-[#b58974] text-white w-full"
        >
          Оновити
        </button>
      </div>
    </form>
  );
}
