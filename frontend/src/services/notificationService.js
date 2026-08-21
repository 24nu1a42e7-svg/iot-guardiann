const STORAGE_KEY = "iotGuardianNotifications";

const DEFAULT_NOTIFICATIONS = [
  {
    id: 1,
    title: "IoT Guardian started",
    message: "Your home network monitoring system is active.",
    severity: "Info",
    time: new Date().toISOString(),
    read: false,
  },
];

function getNotifications() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(DEFAULT_NOTIFICATIONS)
      );

      return DEFAULT_NOTIFICATIONS;
    }

    return JSON.parse(saved);
  } catch {
    return [];
  }
}

function saveNotifications(notifications) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(notifications)
  );

  window.dispatchEvent(
    new CustomEvent("iot-notifications-updated")
  );
}

export function getAllNotifications() {
  return getNotifications();
}

export function getUnreadCount() {
  return getNotifications().filter(
    (notification) => !notification.read
  ).length;
}

export function addNotification({
  title,
  message,
  severity = "Info",
}) {
  const notifications = getNotifications();

  const newNotification = {
    id: Date.now(),
    title,
    message,
    severity,
    time: new Date().toISOString(),
    read: false,
  };

  saveNotifications([
    newNotification,
    ...notifications,
  ]);

  return newNotification;
}

export function markNotificationAsRead(id) {
  const notifications = getNotifications().map(
    (notification) =>
      notification.id === id
        ? { ...notification, read: true }
        : notification
  );

  saveNotifications(notifications);
}

export function markAllNotificationsAsRead() {
  const notifications = getNotifications().map(
    (notification) => ({
      ...notification,
      read: true,
    })
  );

  saveNotifications(notifications);
}

export function clearNotifications() {
  localStorage.removeItem(STORAGE_KEY);

  window.dispatchEvent(
    new CustomEvent("iot-notifications-updated")
  );
}

export function formatNotificationTime(time) {
  const timestamp = new Date(time).getTime();

  if (Number.isNaN(timestamp)) {
    return "Just now";
  }

  const seconds = Math.floor(
    (Date.now() - timestamp) / 1000
  );

  if (seconds < 5) {
    return "Just now";
  }

  if (seconds < 60) {
    return `${seconds} seconds ago`;
  }

  const minutes = Math.floor(seconds / 60);

  if (minutes < 60) {
    return `${minutes} minute${
      minutes === 1 ? "" : "s"
    } ago`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours} hour${
      hours === 1 ? "" : "s"
    } ago`;
  }

  const days = Math.floor(hours / 24);

  return `${days} day${
    days === 1 ? "" : "s"
  } ago`;
}