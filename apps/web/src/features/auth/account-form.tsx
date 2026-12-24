import type { ComponentProps, FormEvent, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useIsInteractive } from "@/shared/ui/use-is-interactive";

type AccountFormProps = {
  action: string;
  pendingAction: string;
  isPending: boolean;
  error: Error | null;
  onSubmit: (fields: FormData) => void;
  children: ReactNode;
};

export function AccountForm(props: AccountFormProps) {
  const { action, pendingAction, isPending, error, onSubmit, children } = props;
  const isInteractive = useIsInteractive();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit(new FormData(event.currentTarget));
  }

  return (
    <form onSubmit={submit} className="grid gap-4">
      {children}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error.message}
        </p>
      )}
      <Button type="submit" size="lg" disabled={!isInteractive || isPending}>
        {isPending ? pendingAction : action}
      </Button>
    </form>
  );
}

type FieldProps = ComponentProps<typeof Input> & { name: string; label: string; hint?: string };

export function Field({ name, label, hint, ...input }: FieldProps) {
  const hintId = `${name}-hint`;
  return (
    <div className="grid gap-2">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} required aria-describedby={hint && hintId} {...input} />
      {hint && (
        <p id={hintId} className="text-sm text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  );
}

export function UsernameField(props: Partial<FieldProps>) {
  return (
    <Field
      name="username"
      label="Username"
      autoComplete="username"
      autoCapitalize="none"
      spellCheck={false}
      autoFocus
      {...props}
    />
  );
}
