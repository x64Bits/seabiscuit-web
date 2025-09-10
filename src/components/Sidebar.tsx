import Link from "next/link";
import { useRouter } from "next/router";
import { cn } from "@/lib/utils";
import { LogoutButton } from "./LogoutButton";
import { Home, Zap, Gavel, DollarSign } from "lucide-react";

const navigation = [
  { name: "Inicio", href: "/", icon: Home },
  { name: "Apuestas", href: "/bids", icon: DollarSign },
  { name: "Subastas", href: "/auctions", icon: Gavel },
  { name: "Caballos", href: "/horses", icon: Zap },
];

interface SidebarProps {
  userEmail?: string;
}

export function Sidebar({ userEmail }: SidebarProps) {
  const router = useRouter();

  return (
    <div className="flex h-screen w-64 flex-col bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700">
      {/* Header */}
      <div className="flex h-16 items-center justify-center border-b border-gray-200 dark:border-gray-700 px-4 gap-2">
        <img
          src="/logo.png"
          alt="Logo"
          className="h-10 border border-gray-200 rounded-xl"
        />
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">
          Seabiscuit
        </h1>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-2 py-4">
        {navigation.map((item) => {
          const isActive = router.pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                isActive
                  ? "bg-gray-100 text-gray-900 dark:bg-gray-700 dark:text-white"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-white",
                "group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors"
              )}
            >
              <item.icon
                className={cn(
                  isActive
                    ? "text-gray-500 dark:text-gray-300"
                    : "text-gray-400 group-hover:text-gray-500 dark:text-gray-400 dark:group-hover:text-gray-300",
                  "mr-3 h-5 w-5 flex-shrink-0"
                )}
                aria-hidden="true"
              />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* User section */}
      <div className="border-t border-gray-200 dark:border-gray-700 p-4">
        <div className="flex items-center justify-between">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
              {userEmail}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Usuario autenticado
            </p>
          </div>
        </div>
        <div className="mt-3">
          <LogoutButton />
        </div>
      </div>
    </div>
  );
}
