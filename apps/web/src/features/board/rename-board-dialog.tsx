import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EditDialog } from "@/shared/ui/edit-dialog";
import { useRenameBoard } from "./use-boards";

type RenameBoardDialogProps = { boardId: string; name: string; onClose: () => void };

export function RenameBoardDialog({ boardId, name, onClose }: RenameBoardDialogProps) {
  const renameBoard = useRenameBoard(boardId);

  return (
    <EditDialog
      title="Rename board"
      isSaving={renameBoard.isPending}
      onSave={(fields) => renameBoard.mutateAsync(String(fields.get("name")))}
      onClose={onClose}
    >
      <div className="grid gap-2">
        <Label htmlFor="board-name">Name</Label>
        <Input id="board-name" name="name" defaultValue={name} maxLength={100} required />
      </div>
    </EditDialog>
  );
}
