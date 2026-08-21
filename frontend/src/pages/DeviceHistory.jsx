import React, {
  useEffect,
  useState,
} from "react";

import {
  getDevices,
  getDeviceHistory,
} from "../utils/deviceStore";

function formatTime(time) {
  const date = new Date(time);

  if (Number.isNaN(date.getTime())) {
    return "Unknown";
  }

  return date.toLocaleString();
}

export default function DeviceHistory() {
  const [devices, setDevices] =
    useState(() => getDevices());

  const [history, setHistory] =
    useState(() =>
      getDeviceHistory()
    );

  const refresh = () => {
    setDevices(getDevices());
    setHistory(getDeviceHistory());
  };

  useEffect(() => {
    window.addEventListener(
      "iot-devices-updated",
      refresh
    );

    window.addEventListener(
      "iot-device-history-updated",
      refresh
    );

    return () => {
      window.removeEventListener(
        "iot-devices-updated",
        refresh
      );

      window.removeEventListener(
        "iot-device-history-updated",
        refresh
      );
    };
  }, []);

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>
            🕘 Device History
          </h1>

          <p>
            Complete history of IoT
            devices in Device Management.
          </p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">
            📡
          </div>

          <div>
            <span>
              Current Devices
            </span>

            <b>
              {devices.length}
            </b>

            <small>
              Device Management
            </small>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            🕘
          </div>

          <div>
            <span>
              History Events
            </span>

            <b>
              {history.length}
            </b>

            <small>
              Recorded events
            </small>
          </div>
        </div>
      </div>

      <div className="card">
        <h2>
          Device History
        </h2>

        <p>
          Added, removed and status-change
          events are shown with their
          exact recorded time.
        </p>

        <div
          style={{
            overflowX: "auto",
            marginTop: 20,
          }}
        >
          <table
            style={{
              width: "100%",
              borderCollapse:
                "collapse",
            }}
          >
            <thead>
              <tr>
                <th>Device</th>
                <th>Action</th>
                <th>Status</th>
                <th>IP</th>
                <th>MAC</th>
                <th>Time</th>
              </tr>
            </thead>

            <tbody>
              {history.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>
                      {item.deviceName}
                    </strong>
                  </td>

                  <td>
                    {item.action ===
                    "ADDED"
                      ? "🟢 Added"
                      : item.action ===
                        "REMOVED"
                      ? "🔴 Removed"
                      : "🔄 Status Changed"}
                  </td>

                  <td>
                    {item.status ||
                      "Unknown"}
                  </td>

                  <td>
                    {item.ip ||
                      "Unknown"}
                  </td>

                  <td>
                    {item.mac ||
                      "Unknown"}
                  </td>

                  <td>
                    {formatTime(
                      item.time
                    )}
                  </td>
                </tr>
              ))}

              {history.length === 0 && (
                <tr>
                  <td
                    colSpan="6"
                    style={{
                      textAlign:
                        "center",
                      padding: 30,
                    }}
                  >
                    No device history
                    available yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}