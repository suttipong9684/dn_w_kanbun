"use client";

import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type AddFormProps = {
  label: string;
  action: string;
  maxLength: number;
  isPending: boolean;
  onAdd: (text: string) => Promise<unknown>;
  className?: string;
};

/** One text field that empties itself only once the text is saved. */
export function AddForm({ label, action, maxLength, isPending, onAdd, className }: AddFormProps) {
  const id = useId();
  const [text, setText] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (text.trim() === "" || isPending) return;
    const wasAdded = await onAdd(text).then(
      () => true,
      () => false,
    );
    if (wasAdded) setText("");
  }

  return (
    <form onSubmit={submit} className={cn("flex gap-2", className)}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Input
        id={id}
        value={text}
        maxLength={maxLength}
        placeholder={label}
        onChange={(event) => setText(event.target.value)}
      />
      <Button type="submit" variant="candy" disabled={isPending}>
        {action}
      </Button>
    </form>
  );
}
