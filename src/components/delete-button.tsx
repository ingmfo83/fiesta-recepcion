"use client";

export default function DeleteButton({
  action,
  label = "Eliminar",
  confirmMessage = "¿Seguro que deseas eliminar este registro?",
}: {
  action: () => Promise<void>;
  label?: string;
  confirmMessage?: string;
}) {
  return (
    <form
      action={async () => {
        if (confirm(confirmMessage)) {
          await action();
        }
      }}
    >
      <button type="submit" className="text-red-600 hover:text-red-800 text-sm">
        {label}
      </button>
    </form>
  );
}