import type { BoardSummary } from "@kanbun/contracts";
import Link from "next/link";
import { useState } from "react";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { ConfirmDelete } from "@/shared/ui/confirm-delete";
import { OptionsMenu } from "@/shared/ui/options-menu";
import { RenameBoardDialog } from "./rename-board-dialog";
import { useDeleteBoard } from "./use-boards";

export function BoardRow({ board: { id, name } }: { board: BoardSummary }) {
  const deleteBoard = useDeleteBoard(id);
  const [openDialog, setOpenDialog] = useState<"rename" | "delete" | null>(null);
  const close = () => setOpenDialog(null);

  return (
    <li className="candy flex items-start gap-1 rounded-2xl bg-candy pr-2 shadow-[0_4px_0_var(--candy-deep)] transition-transform hover:-translate-y-0.5 motion-reduce:transition-none">
      <Link
        href={`/boards/${id}`}
        className="min-h-24 min-w-0 flex-1 rounded-2xl px-5 py-4 font-heading text-xl wrap-anywhere hover:underline"
      >
        {name}
      </Link>
      <div className="pt-3">
        <OptionsMenu of={name}>
        <DropdownMenuItem onSelect={() => setOpenDialog("rename")}>Rename</DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onSelect={() => setOpenDialog("delete")}>
          Delete
        </DropdownMenuItem>
      </OptionsMenu>
      </div>
      {openDialog === "rename" && <RenameBoardDialog boardId={id} name={name} onClose={close} />}
      <ConfirmDelete
        what="board"
        name={name}
        consequence="All of its columns and cards will be deleted too. This cannot be undone."
        isOpen={openDialog === "delete"}
        onOpenChange={close}
        onConfirm={() => deleteBoard.mutate()}
      />
    </li>
  );
}
