import Link from "next/link";
import { getCurrentUserAndProfile } from "@/lib/data/profile";
import { getNotifications } from "@/lib/data/notifications";
import { markAllNotificationsRead } from "./actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default async function NotificationsPage() {
  const { profile } = await getCurrentUserAndProfile();
  if (!profile) return null;

  const notifications = await getNotifications(profile.id);
  const hasUnread = notifications.some((n) => !n.is_read);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">
          Notifications
        </h1>
        {hasUnread && (
          <form action={markAllNotificationsRead}>
            <Button type="submit" variant="outline" size="sm">
              Mark all as read
            </Button>
          </form>
        )}
      </div>

      {notifications.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">
          No notifications yet.
        </p>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <Card key={n.id} className={n.is_read ? "opacity-70" : ""}>
              <CardContent className="flex items-start justify-between gap-4 pt-6">
                <div>
                  <p className="font-medium">{n.title}</p>
                  {n.body && (
                    <p className="text-sm text-muted-foreground">{n.body}</p>
                  )}
                  <p className="mt-1 text-xs text-muted-foreground">
                    {new Date(n.created_at).toLocaleString()}
                  </p>
                </div>
                {n.link_url && (
                  <Button
                    render={<Link href={n.link_url} />}
                    variant="ghost"
                    size="sm"
                  >
                    View
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
