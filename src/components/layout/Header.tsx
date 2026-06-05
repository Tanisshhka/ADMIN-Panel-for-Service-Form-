import { useState } from "react";
import { useLocation } from "react-router-dom";
import { Menu, Sun, Moon, Bell, ChevronRight, Search } from "lucide-react";
import { cn } from "../../lib/utils";
import { useTheme } from "../../hooks/useTheme";
import Avatar from "../ui/Avatar";
import DropdownMenu from "../ui/DropdownMenu";

interface HeaderProps {
  title?: string;
  onMobileMenuToggle: () => void;
}

const routeTitles: Record<string, string> = {
  "/": "Dashboard",
  "/responses": "Customer Responses",
  "/forms": "Forms",
  "/form-groups": "Form Groups",
  "/workflows": "Workflow Builder",
  "/vendors": "Vendors",
  "/payments": "Payments",
  "/analytics": "Analytics",
  "/templates": "Templates",
  "/notifications": "Notifications",
  "/audit-logs": "Audit Logs",
  "/settings": "Settings",
};

export default function Header({ title, onMobileMenuToggle }: HeaderProps) {
  const location = useLocation();
  const { isDark, toggleTheme } = useTheme();
  const [searchQuery, setSearchQuery] = useState("");

  const pageTitle = title || routeTitles[location.pathname] || "Page";
  const notificationCount = 5;

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center border-b border-gray-200 bg-white/80 px-4 backdrop-blur-md dark:border-gray-800 dark:bg-gray-950/80 sm:px-6">
      {/* Left */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMobileMenuToggle}
          className="rounded-lg p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700 lg:hidden dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-200"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="hidden items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400 sm:flex">
          <span>ServiceFlow</span>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-medium text-gray-900 dark:text-white">
            {pageTitle}
          </span>
        </div>
        <h1 className="text-lg font-semibold text-gray-900 lg:hidden dark:text-white">
          {pageTitle}
        </h1>
      </div>

      {/* Right */}
      <div className="ml-auto flex items-center gap-2">
        {/* Search */}
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
          <input
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-9 w-52 rounded-lg border border-gray-200 bg-gray-50 pl-9 pr-3 text-sm text-gray-900 placeholder-gray-400 transition-all focus:w-64 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:placeholder-gray-500 dark:focus:border-blue-400 dark:focus:ring-blue-400/20"
          />
        </div>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="rounded-lg p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-200"
        >
          {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>

        {/* Notifications */}
        <button className="relative rounded-lg p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-200">
          <Bell className="h-5 w-5" />
          {notificationCount > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
              {notificationCount}
            </span>
          )}
        </button>

        {/* User Menu */}
        <DropdownMenu
          align="right"
          trigger={
            <button className="flex items-center gap-2 rounded-lg p-1.5 transition-colors hover:bg-gray-100 dark:hover:bg-gray-800">
              <Avatar name="Admin User" size="sm" />
            </button>
          }
          items={[
            { label: "My Account", icon: <span className="i-lucide-user h-4 w-4" /> },
            { label: "Preferences", icon: <span className="i-lucide-settings h-4 w-4" /> },
            "separator",
            { label: "Sign out", icon: <span className="i-lucide-log-out h-4 w-4" />, danger: true },
          ]}
        />
      </div>
    </header>
  );
}
