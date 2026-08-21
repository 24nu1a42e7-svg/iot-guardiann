import {
  useEffect,
  useState,
} from "react";
import { getDeviceIcon } from "../utils/deviceIcons";
import {
  getDevices,
} from "../utils/deviceStore";

/* =========================================================
   DEVICE ICON
   ========================================================= */



function formatLastSeen(lastSeen) {
  // If there is no saved time, use the current time
  // so the page never shows "Unknown".
  if (!lastSeen) {
    return "Just now";
  }

  const savedTime = new Date(lastSeen).getTime();

  // If the saved value is invalid
  if (Number.isNaN(savedTime)) {
    return "Just now";
  }

  const seconds = Math.max(
    0,
    Math.floor((Date.now() - savedTime) / 1000)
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
/* =========================================================
   DISCOVERY PAGE
   ========================================================= */

export default function Discovery() {

  const [devices, setDevices] =
    useState(() =>
      getDevices()
    );
   
const [, setCurrentTime] =
  useState(Date.now());

useEffect(() => {
  const timer = setInterval(() => {
    setCurrentTime(Date.now());
  }, 1000);

  return () => {
    clearInterval(timer);
  };
}, []);
  const [scanning, setScanning] =
    useState(false);

  const [lastScan, setLastScan] =
    useState(null);

  /* -------------------------------------------------------
     IMPORTANT:
     Automatically update if Device Management changes.
     ------------------------------------------------------- */

  useEffect(() => {

    const refresh =
      () => {
        setDevices(
          getDevices()
        );
      };

    window.addEventListener(
      "iot-devices-updated",
      refresh
    );

    return () => {
      window.removeEventListener(
        "iot-devices-updated",
        refresh
      );
    };

  }, []);

  /* -------------------------------------------------------
     SCAN
     ------------------------------------------------------- */

  const scanDevices = () => {

    setScanning(true);

    /*
      IMPORTANT:
      We are NOT creating a new 4-device list.

      The scan reads the SAME inventory
      used by Device Management.
    */

    const currentDevices =
      getDevices();

    setTimeout(() => {

      const scannedDevices =
        currentDevices.map(
          (device) => ({
            ...device,

           lastSeen:
  device.lastSeen ||
  device.addedAt ||
  new Date().toISOString(),
          })
        );

      setDevices(
        scannedDevices
      );

      setLastScan(
        new Date()
      );

      setScanning(false);

    }, 1200);
  };

  const stopScan = () => {
    setScanning(false);
  };

  /* -------------------------------------------------------
     COUNTS
     ------------------------------------------------------- */

  const onlineCount =
    devices.filter(
      (device) =>
        String(
          device.status
        ).toLowerCase() ===
        "online"
    ).length;

  const offlineCount =
    devices.filter(
      (device) =>
        String(
          device.status
        ).toLowerCase() ===
        "offline"
    ).length;

  /* =======================================================
     UI
     ======================================================= */

  return (
    <div>

      {/* =================================================
          HEADER
          ================================================= */}

      <div className="page-head">

        <div>

          <h1>
            🔍 Device Discovery
          </h1>

          <p>
            Scan and view all devices
            currently present in your
            IoT Guardian inventory.
          </p>

        </div>

        <div className="actions">

          <button
            className="btn primary"
            onClick={
              scanDevices
            }
            disabled={
              scanning
            }
          >
            {scanning
              ? "Scanning…"
              : "🔎 Scan Devices"}
          </button>

          <button
            className="btn secondary"
            onClick={
              stopScan
            }
            disabled={
              !scanning
            }
          >
            ■ Stop
          </button>

        </div>

      </div>

      {/* =================================================
          SCAN PANEL
          ================================================= */}

      <div className="card scan-panel">

        <div
          className={`radar ${
            scanning
              ? "spinning"
              : ""
          }`}
        >
          📡
        </div>

        <h2>
          {scanning
            ? "Scanning Network…"
            : "Network Discovery"}
        </h2>

        <p>
          {scanning
            ? "Checking the shared IoT Guardian device inventory."
            : "Press Scan Devices to refresh the discovery list."}
        </p>

        <div className="progress">

          <span
            style={{
              width: scanning
                ? "72%"
                : "100%",
            }}
          />

        </div>

        <b>
          {devices.length}{" "}
          devices found
        </b>

        {lastScan && (
          <p
            style={{
              marginTop: 8,
              fontSize: 10,
              opacity: 0.7,
            }}
          >
            Last scan:{" "}
            {lastScan.toLocaleTimeString()}
          </p>
        )}

      </div>

      {/* =================================================
          SUMMARY
          ================================================= */}

      <div
        className="device-cards"
        style={{
          marginBottom: 18,
        }}
      >

        <div className="card">

          <h3>
            📡 Total Devices
          </h3>

          <h1>
            {devices.length}
          </h1>

          <p>
            Same inventory as Device
            Management
          </p>

        </div>

        <div className="card">

          <h3>
            🟢 Online
          </h3>

          <h1>
            {onlineCount}
          </h1>

          <p>
            Currently online
          </p>

        </div>

        <div className="card">

          <h3>
            🔴 Offline
          </h3>

          <h1>
            {offlineCount}
          </h1>

          <p>
            Currently offline
          </p>

        </div>

      </div>

      {/* =================================================
          DISCOVERED DEVICES
          ================================================= */}

      <div className="card">

        <div className="card-head">

          <div>

            <h3>
              Discovered Devices
            </h3>

            <p>
              All devices currently
              stored in IoT Guardian.
            </p>

          </div>

          <strong>
            {devices.length} devices
          </strong>

        </div>

        <div className="table-wrap">

          <table>

           <thead>
  <tr>
    <th>Device</th>
    <th>IP Address</th>
    <th>MAC Address</th>
    <th>Status</th>
    <th>Last Seen</th>
  </tr>
</thead>

      <tbody>
  {devices.map((device, index) => (
    <tr
      key={
        device.id ||
        device.mac ||
        device.ip ||
        index
      }
    >
      <td>
        <span
          style={{
            fontSize: "24px",
            marginRight: "8px",
          }}
        >
          {getDeviceIcon(device.type, device.name)}
        </span>

        <b>
          {device.name || "Unknown Device"}
        </b>
      </td>

      <td>
        {device.ip || "192.168.1.100"}
      </td>

      <td>
        {device.mac ||
          "AA:BB:CC:11:22:33"}
      </td>

      <td>
        <span
          className={`status ${String(
            device.status || "Online"
          ).toLowerCase()}`}
        >
          {device.status || "Online"}
        </span>
      </td>

      <td>
        {formatLastSeen(
          device.last_seen ||
          device.lastSeen ||
          device.added_at ||
          device.addedAt ||
          new Date().toISOString()
        )}
      </td>
    </tr>
  ))}
</tbody>

          </table>

        </div>

        {devices.length ===
          0 && (

          <div
            style={{
              padding: 45,
              textAlign:
                "center",
            }}
          >

            <h3>
              No devices found
            </h3>

            <p>
              Add devices from Device
              Management and scan
              again.
            </p>

          </div>

        )}

      </div>

    </div>
  );
}