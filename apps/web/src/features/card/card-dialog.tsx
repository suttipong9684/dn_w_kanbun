import type { Card } from "@kanbun/contracts";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ConfirmDelete } from "@/shared/ui/confirm-delete";
import { EditDialog } from "@/shared/ui/edit-dialog";
import { useDeleteCard, useEditCard } from "./use-cards";

type CardDialogProps = { boardId: string; card: Card; onClose: () => void };

export function CardDialog({ boardId, card, onClose }: CardDialogProps) {
  const editCard = useEditCard(boardId, card.id);
  const deleteCard = useDeleteCard(boardId, card.id);
  const [isConfirming, setIsConfirming] = useState(false);

  const save = (fields: FormData) =>
    editCard.mutateAsync({
      title: String(fields.get("title")),
      description: String(fields.get("description")),
    });

  return (
    <>
      <EditDialog
        title="Edit card"
        isSaving={editCard.isPending}
        onSave={save}
        onClose={onClose}
        extraAction={
          <Button type="button" variant="destructive" onClick={() => setIsConfirming(true)}>
            Delete card
          </Button>
        }
      >
        <div className="grid gap-2">
          <Label htmlFor="card-title">Title</Label>
          <Input id="card-title" name="title" defaultValue={card.title} maxLength={200} required />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="card-description">Description</Label>
          <Textarea
            id="card-description"
            name="description"
            defaultValue={card.description}
            maxLength={5000}
            rows={6}
          />
        </div>
      </EditDialog>
      <ConfirmDelete
        what="card"
        name={card.title}
        consequence="This cannot be undone."
        isOpen={isConfirming}
        onOpenChange={setIsConfirming}
        onConfirm={() => deleteCard.mutate(undefined, { onSuccess: onClose })}
      />
    </>
  );
}
