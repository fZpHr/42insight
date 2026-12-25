"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { announcement } from "@/lib/announcements";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";

export function ReleaseAnnouncement({ login }: { login?: string }) {
  const [open, setOpen] = useState(false);
  // The dashboard's manual trigger has no login and never auto-opens.
  const key = login && `42insight:announcement:${login}:${announcement.id}`;

  useEffect(() => {
    if (!key) return;
    try {
      setOpen(localStorage.getItem(key) !== "seen");
    } catch {
      // Keep the manual trigger available when storage is blocked.
    }
  }, [key]);

  function changeOpen(next: boolean) {
    setOpen(next);
    if (next || !key) return;
    try {
      localStorage.setItem(key, "seen");
    } catch {
      // A storage failure must never prevent dismissal.
    }
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      {!login && (
        <DialogTrigger asChild>
          <Button variant="ghost" size="sm" className="ml-auto">
            <Sparkles /> What’s new
          </Button>
        </DialogTrigger>
      )}
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-md">
        <DialogHeader className="gap-2 text-left">
          <p className="flex items-center gap-2 text-sm font-medium text-primary">
            <Sparkles className="size-4" /> What’s new in 42Insight
          </p>
          <DialogTitle className="text-2xl">{announcement.title}</DialogTitle>
          <DialogDescription>{announcement.description}</DialogDescription>
        </DialogHeader>
        <ul className="space-y-4 rounded-xl bg-muted/50 p-4">
          {announcement.features.map(({ icon: Icon, text }) => (
            <li key={text} className="flex gap-3 text-sm leading-5">
              <Icon className="size-5 shrink-0 text-primary" aria-hidden />
              {text}
            </li>
          ))}
        </ul>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Got it</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button asChild>
              <Link href={announcement.action.href}>{announcement.action.label} <ArrowRight /></Link>
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
