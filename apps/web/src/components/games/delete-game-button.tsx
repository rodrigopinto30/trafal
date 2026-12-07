"use client";

import { Trash2Icon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { Input } from "@/components/ui/input";
import { useLocale } from "@/i18n/client";
import { localizePath } from "@/i18n/path";
import { deleteGameAction } from "@/lib/games/delete-actions";
import { titleConfirms } from "@/lib/games/delete-rules";

export type DeleteGameLabels = {
  button: string;
  title: string;
  text: string;
  confirmLabel: string;
  confirm: string;
  deleting: string;
  cancel: string;
  close: string;
  deleted: string;
};

type Props = { gameId: string; title: string; labels: DeleteGameLabels };

/**
 * The owner's «Delete game» button. It asks to type the game's name before enabling the final button, because nothing can be
 * recovered afterwards; the server checks the name again. When it is done, the person lands on their profile.
 */
export function DeleteGameButton({ gameId, title, labels }: Props) {
  const locale = useLocale();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [message, setMessage] = useState<string | undefined>();
  const [pending, startTransition] = useTransition();

  function onOpenChange(next: boolean) {
    if (pending) return;
    setOpen(next);
    setTyped("");
    setMessage(undefined);
  }

  function remove() {
    setMessage(undefined);
    startTransition(async () => {
      const result = await deleteGameAction(gameId, typed, locale);
      if (!result.ok) {
        setMessage(result.message);
        return;
      }
      setOpen(false);
      toast.success(labels.deleted);
      router.push(localizePath(locale, result.profilePath));
    });
  }

  return (
    <>
      <Button type="button" variant="destructive" onClick={() => onOpenChange(true)}>
        <Trash2Icon aria-hidden="true" />
        {labels.button}
      </Button>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent closeLabel={labels.close} className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle>{labels.title}</DialogTitle>
            <DialogDescription>{labels.text}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            {message ? <FormMessage>{message}</FormMessage> : null}
            <Field id={`delete-game-${gameId}`} label={labels.confirmLabel}>
              {(control) => <Input {...control} value={typed} autoComplete="off" disabled={pending} onChange={(event) => setTyped(event.target.value)} />}
            </Field>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={pending}>
              {labels.cancel}
            </Button>
            <Button type="button" variant="destructive" onClick={remove} disabled={pending || !titleConfirms(typed, title)}>
              {pending ? labels.deleting : labels.confirm}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
