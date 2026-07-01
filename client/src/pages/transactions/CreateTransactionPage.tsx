// pages/transactions/CreateTransactionPage.tsx
import CreateTransactionForm from "./CreateTransactionForm";

export default function CreateTransactionPage() {
  return (
    <div className="p-6">
      <CreateTransactionForm
        onSuccess={() => {
          // навігація або toast опціонально
          console.log("Created!");
        }}
      />
    </div>
  );
}
