import Link from "next/link";
import { useRouter } from "next/router";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const router = useRouter();
  const isActive = (href: string) => router.pathname === href;

  return (
    <aside className="w-full sm:w-60 shrink-0 border-r bg-background/60 backdrop-blur p-3 sm:p-4">
      <nav className="flex sm:flex-col gap-2 overflow-x-auto">
        <Link
          href="/horses"
          className={cn(
            "px-3 py-2 rounded-md text-sm font-medium whitespace-nowrap",
            isActive("/horses")
              ? "bg-primary text-primary-foreground"
              : "hover:bg-accent hover:text-accent-foreground"
          )}
        >
          Caballos
        </Link>
      </nav>
    </aside>
  );
}

