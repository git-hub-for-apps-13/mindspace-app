import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bell, BellOff, Clock, Calendar } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { journalApi } from "@/lib/api";

export function DailyReminder() {
  const [hasJournaledToday, setHasJournaledToday] = useState(false);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>("default");

  const { data: entries } = useQuery({
    queryKey: ["/api/journal-entries"],
    queryFn: () => journalApi.getEntries(),
  });

  useEffect(() => {
    // Check if user has journaled today
    const today = new Date().toDateString();
    const todayEntries = entries?.filter(entry => 
      new Date(entry.createdAt).toDateString() === today
    );
    setHasJournaledToday((todayEntries?.length || 0) > 0);

    // Check notification permission
    if ('Notification' in window) {
      setNotificationPermission(Notification.permission);
    }
  }, [entries]);

  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      setNotificationPermission(permission);
      
      if (permission === 'granted') {
        new Notification('Daily Journal Reminder', {
          body: 'Your daily journaling reminders are now enabled!',
          icon: '/favicon.ico',
        });
      }
    }
  };

  const getStreakInfo = () => {
    if (!entries || entries.length === 0) return { streak: 0, total: 0 };
    
    const today = new Date();
    let streak = 0;
    let total = entries.length;
    
    // Calculate current streak
    for (let i = 0; i < 7; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(today.getDate() - i);
      const dateString = checkDate.toDateString();
      
      const hasEntry = entries.some(entry => 
        new Date(entry.createdAt).toDateString() === dateString
      );
      
      if (hasEntry) {
        streak++;
      } else if (i > 0) {
        break;
      }
    }
    
    return { streak, total };
  };

  const { streak, total } = getStreakInfo();

  return (
    <Card className="shadow-sm border border-neutral-200">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-neutral-900">Daily Progress</h3>
          {hasJournaledToday ? (
            <Badge className="bg-green-500 text-white">
              ✓ Complete
            </Badge>
          ) : (
            <Badge variant="outline" className="text-orange-600 border-orange-300">
              Pending
            </Badge>
          )}
        </div>

        <div className="space-y-4">
          {/* Today's Status */}
          <div className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg">
            <div className="flex items-center space-x-3">
              <Calendar className="h-5 w-5 text-neutral-600" />
              <span className="font-medium text-neutral-900">Today's Entry</span>
            </div>
            <span className="text-sm text-neutral-600">
              {hasJournaledToday ? 'Completed' : 'Not yet started'}
            </span>
          </div>

          {/* Streak Info */}
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{streak}</div>
              <div className="text-xs text-blue-700">Day Streak</div>
            </div>
            <div className="text-center p-3 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">{total}</div>
              <div className="text-xs text-purple-700">Total Entries</div>
            </div>
          </div>

          {/* Notification Settings */}
          <div className="border-t pt-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-neutral-700">Daily Reminders</span>
              {notificationPermission === 'granted' ? (
                <Bell className="h-4 w-4 text-green-500" />
              ) : (
                <BellOff className="h-4 w-4 text-neutral-400" />
              )}
            </div>
            
            {notificationPermission === 'default' && (
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full"
                onClick={requestNotificationPermission}
              >
                <Bell className="h-4 w-4 mr-2" />
                Enable Reminders
              </Button>
            )}
            
            {notificationPermission === 'denied' && (
              <p className="text-xs text-neutral-500 text-center">
                Notifications blocked. Enable in browser settings to receive reminders.
              </p>
            )}
            
            {notificationPermission === 'granted' && (
              <p className="text-xs text-green-600 text-center">
                Daily reminders are active
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}