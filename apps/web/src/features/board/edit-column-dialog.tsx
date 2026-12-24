import type { Column } from "@kanbun/contracts";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EditDialog } from "@/shared/ui/edit-dialog";
import { useUpdateColumn } from "./use-board";

type EditColumnDialogProps = { boardId: string; column: Column; onClose: () => void };

export function EditColumnDialog({ boardId, column, onClose }: EditColumnDialogProps) {
  const updateColumn = useUpdateColumn(boardId, column.id);

  function save(fields: FormData) {
    const limit = String(fields.get("cardLimit"));
    return updateColumn.mutateAsync({
      name: String(fields.get("name")),
      cardLimit: limit === "" ? null : Number(limit),
    });
  }

  return (
    <EditDialog
      title="Edit column"
      isSaving={updateColumn.isPending}
      onSave={save}
      onClose={onClose}
    >
      <div className="grid gap-2">
        <Label htmlFor="column-name">Name</Label>
        <Input id="column-name" name="name" defaultValue={column.name} maxLength={100} required />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="card-limit">Card limit</Label>
        <Input
          id="card-limit"
          name="cardLimit"
          type="number"
          min={1}
          max={1000}
          step={1}
          defaultValue={column.cardLimit ?? ""}
          aria-describedby="card-limit-help"
        />
        <p id="card-limit-help" className="text-sm text-muted-foreground">
          Leave empty for no limit.
        </p>
      </div>
    </EditDialog>
  );
}
