import { useParams } from "react-router-dom";
import EditTransactionForm from "./EditTransactionForm";

export default function EditTransactionPage() {
  const { id } = useParams<{ id: string }>();

  return (
    <div className="p-6">
      <EditTransactionForm
        id={id || null}
        onSuccess={() => {
          console.log("Updated!");
        }}
      />
    </div>
  );
}
