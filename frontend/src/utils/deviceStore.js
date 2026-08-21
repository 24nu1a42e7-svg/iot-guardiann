// FILE 1
// frontend/src/utils/deviceStore.js
//
// Replace the COMPLETE file with this code.

const DEVICES_KEY = "iotGuardianDevices";
const HISTORY_KEY = "iotGuardianDeviceHistory";
const EVENTS_KEY = "iotGuardianActivityLogs";
const REMOVED_KEY = "iotGuardianRecentlyRemovedDevices";

export const REMOVED_DEVICE_RETENTION_MS =
  60 * 60 * 1000;

const DEFAULT_DEVICES = [];

function readStorage(key, fallback = []) {
  try {
    const saved = localStorage.getItem(key);

    if (!saved) return fallback;

    const parsed = JSON.parse(saved);

    return Array.isArray(parsed)
      ? parsed
      : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, data) {
  localStorage.setItem(
    key,
    JSON.stringify(data)
  );
}

function notifyStores() {
  [
    "iot-devices-updated",
    "iot-logs-updated",
    "iot-device-history-updated",
    "iot-analytics-updated",
    "iot-reports-updated",
    "iot-recently-removed-updated",
  ].forEach((eventName) => {
    window.dispatchEvent(
      new CustomEvent(eventName)
    );
  });
}

/* =========================================================
   REMOVE DEVICES AFTER 1 HOUR
   ========================================================= */

export function cleanupRecentlyRemovedDevices() {
  const removed =
    readStorage(
      REMOVED_KEY,
      []
    );

  const now = Date.now();

  const valid =
    removed.filter((device) => {
      const time =
        new Date(
          device.removedAt
        ).getTime();

      return (
        !Number.isNaN(time) &&
        now - time <
          REMOVED_DEVICE_RETENTION_MS
      );
    });

  if (
    valid.length !==
    removed.length
  ) {
    writeStorage(
      REMOVED_KEY,
      valid
    );

    notifyStores();
  }

  return valid;
}

/* =========================================================
   RECENTLY REMOVED
   ========================================================= */

export function getRecentlyRemovedDevices() {
  return cleanupRecentlyRemovedDevices().map(
    (device) => ({
      ...device,
      status: "Offline",
      isRecentlyRemoved: true,
    })
  );
}

/* =========================================================
   ACTIVE DEVICES
   ========================================================= */

export function getActiveDevices() {
  return readStorage(
    DEVICES_KEY,
    DEFAULT_DEVICES
  );
}

/* =========================================================
   ALL VISIBLE DEVICES
   ========================================================= */

export function getDevices() {
  return [
    ...getActiveDevices(),
    ...getRecentlyRemovedDevices(),
  ];
}

export function getSecurityDevices() {
  return getDevices();
}

/* =========================================================
   SAVE DEVICES
   ========================================================= */

export function saveDevices(devices) {
  writeStorage(
    DEVICES_KEY,
    devices
  );

  notifyStores();

  return devices;
}

/* =========================================================
   ID
   ========================================================= */

function generateId() {
  return (
    Date.now() +
    Math.floor(
      Math.random() * 1000
    )
  );
}

/* =========================================================
   IP
   ========================================================= */

export function generateIP() {
  const devices =
    getDevices();

  const usedIPs =
    new Set(
      devices.map(
        (device) =>
          device.ip
      )
    );

  for (
    let i = 20;
    i < 250;
    i++
  ) {
    const ip =
      `192.168.1.${i}`;

    if (
      !usedIPs.has(ip)
    ) {
      return ip;
    }
  }

  return (
    `192.168.1.${Math.floor(
      Math.random() * 230 + 20
    )}`
  );
}

/* =========================================================
   MAC
   ========================================================= */

export function generateMAC() {
  const randomHex = () =>
    Math.floor(
      Math.random() * 256
    )
      .toString(16)
      .padStart(2, "0")
      .toUpperCase();

  return (
    `AA:BB:CC:${randomHex()}:${randomHex()}:${randomHex()}`
  );
}

/* =========================================================
   ADD DEVICE
   ========================================================= */

export function addDevice(device) {
  const devices =
    getActiveDevices();

  const now =
    new Date().toISOString();

  const newDevice = {
    ...device,

    id:
      device.id ||
      generateId(),

    status:
      "Online",

    addedAt:
      now,

    joinedAt:
      now,

    lastSeen:
      now,

    createdAt:
      now,

    updatedAt:
      now,

    isRecentlyRemoved:
      false,
  };

  saveDevices([
    ...devices,
    newDevice,
  ]);

  addDeviceHistory({
    deviceId:
      newDevice.id,

    deviceName:
      newDevice.name,

    action:
      "ADDED",

    status:
      "Online",

    ip:
      newDevice.ip,

    mac:
      newDevice.mac,

    time:
      now,
  });

  addActivityLog({
    deviceId:
      newDevice.id,

    deviceName:
      newDevice.name,

    event:
      "Device Added",

    action:
      "ADDED",

    status:
      "Online",

    ip:
      newDevice.ip,

    mac:
      newDevice.mac,

    time:
      now,

    message:
      `${newDevice.name} joined Device Management.`,
  });

  return newDevice;
}

/* =========================================================
   REMOVE DEVICE
   ========================================================= */

export function removeDevice(id) {
  const devices =
    getActiveDevices();

  const device =
    devices.find(
      (item) =>
        String(item.id) ===
        String(id)
    );

  if (!device) {
    return getDevices();
  }

  const now =
    new Date().toISOString();

  const offlineDevice = {
    ...device,

    status:
      "Offline",

    isRecentlyRemoved:
      true,

    removedAt:
      now,

    lastSeen:
      now,

    updatedAt:
      now,
  };

  addDeviceHistory({
    deviceId:
      device.id,

    deviceName:
      device.name,

    action:
      "REMOVED",

    status:
      "Offline",

    previousStatus:
      device.status ||
      "Online",

    ip:
      device.ip,

    mac:
      device.mac,

    time:
      now,
  });

  addActivityLog({
    deviceId:
      device.id,

    deviceName:
      device.name,

    event:
      "Device Removed",

    action:
      "REMOVED",

    status:
      "Offline",

    previousStatus:
      device.status ||
      "Online",

    ip:
      device.ip,

    mac:
      device.mac,

    time:
      now,

    message:
      `${device.name} was removed and is offline for 1 hour.`,
  });

  const validRemoved =
    cleanupRecentlyRemovedDevices()
      .filter(
        (item) =>
          String(item.id) !==
          String(id)
      );

  writeStorage(
    DEVICES_KEY,
    devices.filter(
      (item) =>
        String(item.id) !==
        String(id)
    )
  );

  writeStorage(
    REMOVED_KEY,
    [
      ...validRemoved,
      offlineDevice,
    ]
  );

  notifyStores();

  return getDevices();
}

/* =========================================================
   UPDATE DEVICE
   ========================================================= */

export function updateDevice(
  id,
  changes
) {
  const devices =
    getActiveDevices();

  const index =
    devices.findIndex(
      (device) =>
        String(device.id) ===
        String(id)
    );

  if (index === -1) {
    return null;
  }

  const oldDevice =
    devices[index];

  const now =
    new Date().toISOString();

  const updatedDevice = {
    ...oldDevice,
    ...changes,
    updatedAt:
      now,
    lastSeen:
      now,
  };

  const updatedDevices =
    [...devices];

  updatedDevices[index] =
    updatedDevice;

  saveDevices(
    updatedDevices
  );

  if (
    changes.status &&
    changes.status !==
      oldDevice.status
  ) {
    addDeviceHistory({
      deviceId:
        updatedDevice.id,

      deviceName:
        updatedDevice.name,

      action:
        "STATUS_CHANGED",

      status:
        updatedDevice.status,

      previousStatus:
        oldDevice.status,

      ip:
        updatedDevice.ip,

      mac:
        updatedDevice.mac,

      time:
        now,
    });

    addActivityLog({
      deviceId:
        updatedDevice.id,

      deviceName:
        updatedDevice.name,

      event:
        "Status Changed",

      action:
        "STATUS_CHANGED",

      status:
        updatedDevice.status,

      previousStatus:
        oldDevice.status,

      ip:
        updatedDevice.ip,

      mac:
        updatedDevice.mac,

      time:
        now,

      message:
        `${updatedDevice.name} changed from ${oldDevice.status} to ${updatedDevice.status}.`,
    });
  }

  return updatedDevice;
}

/* =========================================================
   DEVICE HISTORY
   ========================================================= */

export function getDeviceHistory() {
  return readStorage(
    HISTORY_KEY,
    []
  ).sort(
    (a, b) =>
      new Date(b.time) -
      new Date(a.time)
  );
}

export function addDeviceHistory(
  historyItem
) {
  const history =
    readStorage(
      HISTORY_KEY,
      []
    );

  const record = {
    id:
      generateId(),

    ...historyItem,

    time:
      historyItem.time ||
      new Date().toISOString(),
  };

  writeStorage(
    HISTORY_KEY,
    [
      record,
      ...history,
    ]
  );

  window.dispatchEvent(
    new CustomEvent(
      "iot-device-history-updated"
    )
  );

  return record;
}

/* =========================================================
   ACTIVITY LOGS
   ========================================================= */

export function getActivityLogs() {
  return readStorage(
    EVENTS_KEY,
    []
  ).sort(
    (a, b) =>
      new Date(b.time) -
      new Date(a.time)
  );
}

export function addActivityLog(log) {
  const logs =
    readStorage(
      EVENTS_KEY,
      []
    );

  const record = {
    id:
      generateId(),

    ...log,

    time:
      log.time ||
      new Date().toISOString(),
  };

  writeStorage(
    EVENTS_KEY,
    [
      record,
      ...logs,
    ]
  );

  window.dispatchEvent(
    new CustomEvent(
      "iot-logs-updated"
    )
  );

  return record;
}

/* =========================================================
   CLEAR HISTORY
   ========================================================= */

export function clearDeviceHistory() {
  localStorage.removeItem(
    HISTORY_KEY
  );

  window.dispatchEvent(
    new CustomEvent(
      "iot-device-history-updated"
    )
  );
}

/* =========================================================
   CLEAR ACTIVITY LOGS
   ========================================================= */

export function clearActivityLogs() {
  localStorage.removeItem(
    EVENTS_KEY
  );

  window.dispatchEvent(
    new CustomEvent(
      "iot-logs-updated"
    )
  );
}

/* =========================================================
   STATISTICS
   ========================================================= */

export function getDeviceStatistics() {
  const devices =
    getDevices();

  return {
    total:
      devices.length,

    online:
      devices.filter(
        (d) =>
          String(
            d.status
          ).toLowerCase() ===
          "online"
      ).length,

    offline:
      devices.filter(
        (d) =>
          String(
            d.status
          ).toLowerCase() ===
          "offline"
      ).length,

    highRisk:
      devices.filter(
        (d) =>
          [
            "high",
            "critical",
          ].includes(
            String(
              d.risk || ""
            ).toLowerCase()
          )
      ).length,
  };
}