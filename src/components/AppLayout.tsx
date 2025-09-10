import { ReactNode } from "react";
import { Sidebar } from "./Sidebar";
import { AuthProps } from "@/lib/withAuth";

interface AppLayoutProps extends AuthProps {
  children: ReactNode;
}

export function AppLayout({ children, user }: AppLayoutProps) {
  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      <Sidebar userEmail={user.email} />
      <main className="flex-1 overflow-auto">
        <div className="p-6">{children}</div>
      </main>
    </div>
  );
}
