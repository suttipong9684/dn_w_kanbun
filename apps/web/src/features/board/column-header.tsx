import type { Column } from "@kanbun/contracts";
import { useState } from "react";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { ConfirmDelete } from "@/shared/ui/confirm-delete";
import { OptionsMenu } from "@/shared/ui/options-menu";
import { EditColumnDialog } from "./edit-column-dialog";
import { useDeleteColumn, useUpdateColumn } from "./use-board";

type ColumnHeaderProps = { boardId: string; column: Column; isLast: boolean };

export function ColumnHeader({ boardId, column, isLast }: ColumnHeaderProps) {
  const { id, name, position } = column;
  const updateColumn = useUpdateColumn(boardId, id);
  const deleteColumn = useDeleteColumn(boardId, id);
  const [openDialog, setOpenDialog] = useState<"edit" | "delete" | null>(null);
  const close = () => setOpenDialog(null);

  return (
    <header className="flex items-start gap-2">
      <h2 id={`column-${id}`} className="min-w-0 flex-1 pl-1 font-heading text-xl leading-7 wrap-anywhere">
        {name}
      </h2>
      <OptionsMenu of={name}>
        <DropdownMenuItem onSelect={() => setOpenDialog("edit")}>Edit</DropdownMenuItem>
        <DropdownMenuItem
          disabled={position === 0}
          onSelect={() => updateColumn.mutate({ position: position - 1 })}
        >
          Move left
        </DropdownMenuItem>
        <DropdownMenuItem
          disabled={isLast}
          onSelect={() => updateColumn.mutate({ position: position + 1 })}
        >
          Move right
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onSelect={() => setOpenDialog("delete")}>
          Delete
        </DropdownMenuItem>
      </OptionsMenu>
      {openDialog === "edit" && (
        <EditColumnDialog boardId={boardId} column={column} onClose={close} />
      )}
      <ConfirmDelete
        what="column"
        name={name}
        consequence="All of its cards will be deleted too. This cannot be undone."
        isOpen={openDialog === "delete"}
        onOpenChange={close}
        onConfirm={() => deleteColumn.mutate()}
      />
    </header>
  );
}
