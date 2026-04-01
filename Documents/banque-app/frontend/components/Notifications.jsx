import { Bell, AlertTriangle, Info, CheckCircle, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function Notifications({ notifications, onMarkRead }) {
  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getIcon = (type) => {
    switch (type) {
      case "refus":
        return <AlertTriangle className="w-5 h-5 text-red-600" />;
      case "alerte":
        return <AlertTriangle className="w-5 h-5 text-yellow-600" />;
      case "info":
      default:
        return <CheckCircle className="w-5 h-5 text-green-600" />;
    }
  };

  const getTypeStyle = (type) => {
    switch (type) {
      case "refus":
        return "bg-red-50 border-red-200";
      case "alerte":
        return "bg-yellow-50 border-yellow-200";
      case "info":
      default:
        return "bg-green-50 border-green-200";
    }
  };

  const unreadNotifications = notifications.filter((n) => !n.lu);
  const readNotifications = notifications.filter((n) => n.lu);

  return (
    <div className="space-y-6 animate-fadeIn" data-testid="notifications-page">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Notifications</h2>
        <p className="text-gray-500">
          {unreadNotifications.length} notification{unreadNotifications.length > 1 ? "s" : ""} non lue
          {unreadNotifications.length > 1 ? "s" : ""}
        </p>
      </div>

      {/* Unread notifications */}
      {unreadNotifications.length > 0 && (
        <Card className="border-gray-200 rounded-sm shadow-none">
          <CardHeader className="border-b border-gray-200">
            <CardTitle className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Bell className="w-5 h-5 text-[#E60028]" />
              Notifications non lues
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-gray-200">
              {unreadNotifications.map((notif) => (
                <div
                  key={notif.id}
                  className={`p-4 border-l-4 ${getTypeStyle(notif.type)} transition-colors`}
                  data-testid={`notification-${notif.id}`}
                >
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 mt-1">{getIcon(notif.type)}</div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-semibold text-gray-900">{notif.titre}</p>
                          <p className="text-gray-600 mt-1">{notif.message}</p>
                          <p className="text-sm text-gray-400 mt-2">{formatDate(notif.date)}</p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-gray-400 hover:text-gray-600"
                          onClick={() => onMarkRead(notif.id)}
                          data-testid={`mark-read-btn-${notif.id}`}
                        >
                          Marquer comme lu
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Read notifications */}
      <Card className="border-gray-200 rounded-sm shadow-none">
        <CardHeader className="border-b border-gray-200">
          <CardTitle className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Info className="w-5 h-5 text-gray-400" />
            Notifications lues
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {readNotifications.length === 0 ? (
            <div className="p-8 text-center">
              <Bell className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Aucune notification lue</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {readNotifications.map((notif) => (
                <div
                  key={notif.id}
                  className="p-4 bg-gray-50 opacity-75 hover:opacity-100 transition-opacity"
                  data-testid={`notification-read-${notif.id}`}
                >
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 mt-1 opacity-50">{getIcon(notif.type)}</div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-700">{notif.titre}</p>
                      <p className="text-gray-500 text-sm mt-1">{notif.message}</p>
                      <p className="text-xs text-gray-400 mt-2">{formatDate(notif.date)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

