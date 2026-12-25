"use client";

import { useRef, useState } from "react";
import { Check } from "lucide-react";
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { PROJECT_ORDER } from "@/lib/forty-two/peer-projects";

const projects = Object.entries(PROJECT_ORDER).map(([name, id]) => ({
  name, value: String(id),
}));
const options = [{ name: "All projects", value: "all" }, ...projects];

export function ProjectPicker({ value, onChange }: {
  value: string;
  onChange: (project: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const selected = options.find(option => option.value === value);

  return (
    <Command
      label="Project"
      className="relative h-9 overflow-visible border border-input bg-transparent focus-within:ring-2 focus-within:ring-ring/50 [&_[cmdk-input-wrapper]]:border-0"
      onKeyDown={event => {
        if (event.key === "Escape") input.current?.blur();
      }}
    >
      <CommandInput
        ref={input}
        aria-label="Project"
        aria-expanded={open}
        placeholder="Search projects…"
        value={open ? search : selected?.name ?? ""}
        onValueChange={setSearch}
        onFocus={() => setOpen(true)}
        onBlur={() => {
          setOpen(false);
          setSearch("");
        }}
      />
      {open && (
        <CommandList
          className="absolute inset-x-0 top-full z-50 mt-1 max-h-[min(45dvh,22rem)] rounded-md border bg-popover p-1 shadow-lg"
          onMouseDown={event => event.preventDefault()}
        >
          <CommandEmpty>No matching projects</CommandEmpty>
          {options.map(option => (
            <CommandItem
              key={option.name}
              value={option.name}
              className="cursor-pointer"
              onSelect={() => {
                onChange(option.value);
                input.current?.blur();
              }}
            >
              {option.name}
              {option.value === value && <Check className="ml-auto" />}
            </CommandItem>
          ))}
        </CommandList>
      )}
    </Command>
  );
}
