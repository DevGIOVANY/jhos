import { cn } from "@/lib/utils";

export function Aurora({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      <div
        className="aurora-blob h-[42rem] w-[42rem] bg-purple/45 -left-40 -top-56"
        style={{ animationDelay: "-6s" }}
      />
      <div
        className="aurora-blob h-[34rem] w-[34rem] bg-lavender/25 right-[-10rem] top-[-6rem]"
        style={{ animationDelay: "-14s", animationDuration: "30s" }}
      />
      <div
        className="aurora-blob h-[38rem] w-[38rem] bg-deep/80 left-1/3 top-[38rem]"
        style={{ animationDelay: "-3s", animationDuration: "36s" }}
      />
    </div>
  );
}
