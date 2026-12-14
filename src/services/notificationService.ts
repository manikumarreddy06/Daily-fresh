// ============================================================
// Daily Fresh — Push Notification Service (FCM + Supabase)
// ============================================================
import { Platform } from 'react-native';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { supabase } from './supabase';

// Configure how notifications behave when app is in foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function setupNotificationChannel() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('dailyfresh_updates', {
      name: 'Daily Fresh Updates & Offers',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#1B5E20',
      sound: 'default',
    });
  }
}

export async function registerForPushNotificationsAsync(
  customerPhone?: string,
  villaNumber?: string,
): Promise<string | null> {
  try {
    await setupNotificationChannel();

    if (!Device.isDevice) {
      return null;
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      return null;
    }

    // Get native FCM device token (works directly with google-services.json)
    const tokenResponse = await Notifications.getDevicePushTokenAsync();
    const token = typeof tokenResponse.data === 'string'
      ? tokenResponse.data
      : JSON.stringify(tokenResponse.data);

    if (token) {
      await supabase.from('device_tokens').upsert(
        {
          token,
          platform: Platform.OS,
          customer_phone: customerPhone?.trim() || null,
          villa_number: villaNumber?.trim() || null,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'token' },
      );
    }

    return token;
  } catch (err) {
    console.warn('Push token registration skipped:', err);
    return null;
  }
}

export function subscribeToNotifications(customerPhone?: string) {
  const channel = supabase
    .channel('app-broadcast-notifications')
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'notifications' },
      async (payload) => {
        const row = payload.new as {
          title?: string;
          body?: string;
          target_phone?: string | null;
        };
        if (!row?.title || !row?.body) return;

        // If targeted to a specific phone, only show if it matches this user
        if (
          row.target_phone &&
          customerPhone &&
          row.target_phone.trim() !== customerPhone.trim()
        ) {
          return;
        }
        if (row.target_phone && !customerPhone) {
          return;
        }

        await Notifications.scheduleNotificationAsync({
          content: {
            title: row.title,
            body: row.body,
            sound: 'default',
          },
          trigger: null,
        });
      },
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
