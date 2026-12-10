import type { ReactNode } from "react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { LoaderCircle } from "lucide-react";
export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="field">
      {label}
      {children}
    </label>
  );
}
export function Modal({
  open,
  onClose,
  title,
  description,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string | undefined;
  children: ReactNode;
}) {
  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) onClose();
      }}
    >
      <DialogContent>
        <DialogTitle className="pr-7 text-xl">{title}</DialogTitle>
        <DialogDescription>{description ?? "K Ord Paving & Groundworks"}</DialogDescription>
        {children}
      </DialogContent>
    </Dialog>
  );
}
export function PageHeading({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children?: ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-[28px] font-semibold leading-tight">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  );
}
export function Submit({ busy, label = "Save changes" }: { busy: boolean; label?: string }) {
  return (
    <Button type="submit" size="touch" disabled={busy} className="w-full">
      {busy && <LoaderCircle className="animate-spin" />}
      {busy ? "Saving…" : label}
    </Button>
  );
}
export function Pill({ tone = "neutral", children }: { tone?: string; children: ReactNode }) {
  return <span className={`status-pill ${tone}`}>{children}</span>;
}
