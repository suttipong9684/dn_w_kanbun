import type { FormEvent, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type EditDialogProps = {
  title: string;
  isSaving: boolean;
  onSave: (fields: FormData) => Promise<unknown>;
  onClose: () => void;
  children: ReactNode;
  extraAction?: ReactNode;
};

/** Stays open when saving fails, so nothing typed is lost. */
export function EditDialog({
  title,
  isSaving,
  onSave,
  onClose,
  children,
  extraAction,
}: EditDialogProps) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSave(new FormData(event.currentTarget)).then(onClose, () => {});
  }

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent aria-describedby={undefined}>
        <form onSubmit={submit} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
          </DialogHeader>
          {children}
          <DialogFooter>
            {extraAction}
            <Button type="submit" disabled={isSaving}>
              Save changes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
