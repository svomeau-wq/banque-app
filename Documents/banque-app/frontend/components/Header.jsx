import { Bell, Menu, LogOut, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function Header({ user, onLogout, onMenuClick, unreadCount, onNotificationsClick }) {
  return (
    <header className="dashboard-header px-6 py-4 flex items-center justify-between" data-testid="dashboard-header">
      {/* Left side - Menu button and title */}
      <div className="flex items-center gap-4">
        <button
          className="md:hidden p-2 hover:bg-gray-100 rounded-sm"
          onClick={onMenuClick}
          data-testid="mobile-menu-btn"
        >
          <Menu className="w-6 h-6 text-gray-700" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Consultation des comptes</h1>
          <p className="text-sm text-gray-500">Statut des comptes | Comptes actifs</p>
        </div>
      </div>

      {/* Right side - Actions */}
      <div className="flex items-center gap-4">
        {/* Notifications */}
        <button
          className="relative p-2 hover:bg-gray-100 rounded-sm transition-colors"
          onClick={onNotificationsClick}
          data-testid="notifications-btn"
        >
          <Bell className="w-5 h-5 text-gray-600" />
          {unreadCount > 0 && (
            <span className="notification-badge" data-testid="notification-count">
              {unreadCount}
            </span>
          )}
        </button>

        {/* User dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="flex items-center gap-3 h-10 px-3 hover:bg-gray-100 rounded-sm"
              data-testid="user-menu-btn"
            >
              <div className="w-8 h-8 bg-[#E60028] rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-white" />
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-sm font-medium text-gray-900">{user.prenom} {user.nom}</p>
                <p className="text-xs text-gray-500">{user.email}</p>
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <div className="px-3 py-2">
              <p className="text-sm font-medium text-gray-900">{user.prenom} {user.nom}</p>
              <p className="text-xs text-gray-500">{user.email}</p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={onLogout}
              className="text-red-600 cursor-pointer"
              data-testid="logout-btn"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Déconnexion
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}


