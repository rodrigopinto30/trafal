"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { CommentForm } from "@/components/games/comment-form";
import { ReportDialog } from "@/components/reports/report-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { Textarea } from "@/components/ui/textarea";
import { useTranslations } from "@/i18n/client";
import { deleteCommentAction, setCommentHelpfulAction, updateCommentAction } from "@/lib/games/comment-actions";
import { COMMENT_BODY_MAX, COMMENT_ERROR_KEYS, type CommentErrorKey, type CommentTarget } from "@/lib/validation/comment-rules";

type Props = {
  commentId: string;
  body: string;
  authorName: string;
  isReply: boolean;
  isOwn: boolean;
  canMarkHelpful: boolean;
  helpful: boolean;
  target: CommentTarget;
  targetId: string;
  signedIn: boolean;
  loginHref: string;
};

function isErrorKey(value: string): value is CommentErrorKey {
  return (COMMENT_ERROR_KEYS as readonly string[]).includes(value);
}

/**
 * What a person can do with a comment: reply to it (only top-level comments get replies) and, when it is theirs, edit it or
 * delete it. Everything is enforced by the database; hiding the buttons from other people is a courtesy.
 */
export function CommentActions({ commentId, body, authorName, isReply, isOwn, canMarkHelpful, helpful, target, targetId, signedIn, loginHref }: Props) {
  const t = useTranslations("comments");
  const tc = useTranslations("common");
  const router = useRouter();
  const [replying, setReplying] = useState(false);
  const [dialog, setDialog] = useState<"edit" | "delete" | null>(null);
  const [text, setText] = useState(body);
  const [message, setMessage] = useState<string | undefined>();
  const [pending, startTransition] = useTransition();

  const describe = (key: string) => t(`errors.${isErrorKey(key) ? key : "generic"}`);

  function closeDialog(open: boolean) {
    if (open) return;
    setDialog(null);
    setText(body);
    setMessage(undefined);
  }

  function save() {
    setMessage(undefined);
    startTransition(async () => {
      const result = await updateCommentAction({ id: commentId, body: text });
      if (result.ok) {
        setDialog(null);
        toast.success(t("saved"));
        router.refresh();
        return;
      }
      setMessage(describe(result.error));
    });
  }

  function toggleHelpful() {
    startTransition(async () => {
      const result = await setCommentHelpfulAction({ id: commentId, helpful: !helpful });
      if (result.ok) {
        router.refresh();
        return;
      }
      toast.error(describe(result.error));
    });
  }

  function remove() {
    setMessage(undefined);
    startTransition(async () => {
      const result = await deleteCommentAction(commentId);
      if (result.ok) {
        setDialog(null);
        toast.success(t("deleted"));
        router.refresh();
        return;
      }
      setMessage(describe(result.error));
    });
  }

  return (
    <div className="mt-1 grid gap-3">
      <div className="flex flex-wrap items-center gap-x-2">
        {isReply ? null : (
          <Button type="button" variant="outline" aria-expanded={replying} onClick={() => setReplying((open) => !open)}>
            {t("reply")}
          </Button>
        )}
        {canMarkHelpful ? (
          <Button type="button" variant="outline" className={helpful ? "border-cyan/70 bg-cyan/15 text-cyan" : undefined} aria-pressed={helpful} disabled={pending} onClick={toggleHelpful}>
            {helpful ? t("helpfulOn") : t("helpful")}
          </Button>
        ) : null}
        {isOwn ? (
          <>
            <Button type="button" variant="outline" onClick={() => setDialog("edit")}>
              {t("edit")}
            </Button>
            <Button type="button" variant="outline" onClick={() => setDialog("delete")}>
              {t("delete")}
            </Button>
          </>
        ) : (
          <ReportDialog targetType="comment" targetId={commentId} signedIn={signedIn} loginHref={loginHref} />
        )}
      </div>

      {replying ? (
        <CommentForm target={target} id={targetId} parentId={commentId} replyToName={authorName} signedIn={signedIn} loginHref={loginHref} onDone={() => setReplying(false)} autoFocus />
      ) : null}

      <Dialog open={dialog === "edit"} onOpenChange={closeDialog}>
        <DialogContent closeLabel={tc("close")} className="sm:max-w-[520px]">
          <DialogHeader>
            <DialogTitle>{t("editTitle")}</DialogTitle>
            <DialogDescription className="sr-only">{t("editTitle")}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            {message ? <FormMessage>{message}</FormMessage> : null}
            <Field id={`edit-body-${commentId}`} label={t("bodyLabel")} hint={t("bodyCount", { count: Array.from(text).length, max: COMMENT_BODY_MAX })}>
              {(control) => <Textarea {...control} value={text} rows={5} disabled={pending} onChange={(event) => setText(event.target.value)} />}
            </Field>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => closeDialog(false)} disabled={pending}>
              {t("cancel")}
            </Button>
            <Button type="button" onClick={save} disabled={pending || text.trim() === "" || text === body}>
              {t("save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={dialog === "delete"} onOpenChange={closeDialog}>
        <DialogContent closeLabel={tc("close")} className="sm:max-w-[440px]">
          <DialogHeader>
            <DialogTitle>{t("deleteTitle")}</DialogTitle>
            <DialogDescription>{isReply ? t("deleteReplyText") : t("deleteText")}</DialogDescription>
          </DialogHeader>
          {message ? <FormMessage>{message}</FormMessage> : null}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => closeDialog(false)} disabled={pending}>
              {t("cancel")}
            </Button>
            <Button type="button" variant="destructive" onClick={remove} disabled={pending}>
              {t("confirmDelete")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
