
import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  getDeviceIcon,
} from "../utils/deviceIcons";

import {
  Bell,
  CheckCircle,
  Eye,
  EyeOff,
  ShieldAlert,
} from "lucide-react";

import {
  getDevices,
} from "../utils/deviceStore";

import {
  getAllNotifications,
  addNotification,
} from "../services/notificationService";


// ============================================================
// CREATE ALERTS FROM DEVICES
// ============================================================

function createAlerts(devices) {
  const alerts = [];

  devices.forEach((device) => {

    const risk =
      String(
        device.risk || "Low"
      ).toLowerCase();

    let severity = "Low";
    let title = "Low Device Risk";
    let reason =
      "The device currently has a low security risk.";
    let action =
      "Continue normal monitoring.";

    if (risk === "critical") {
      severity = "Critical";
      title = "Critical Device Threat";
      reason =
        "This device has a critical security risk and requires immediate attention.";
      action =
        "Investigate the device and isolate it if suspicious behaviour is confirmed.";
    } else if (risk === "high") {
      severity = "High";
      title = "High-Risk Device Detected";
      reason =
        "This device is showing a high security risk level.";
      action =
        "Review traffic, device identity and recent activity.";
    } else if (risk === "medium") {
      severity = "Medium";
      title = "Medium-Risk Device Detected";
      reason =
        "This device requires additional monitoring.";
      action =
        "Review configuration and continue monitoring.";
    }

    alerts.push({
      id: `device-alert-${device.id}`,
      deviceId: device.id,
      severity,
      title,
      device:
        device.name || "Unknown Device",
      type:
        device.type || "Unknown",
      ip:
        device.ip || "Unknown",
      mac:
        device.mac || "Unknown",
      reason,
      action,
      time:
        device.lastSeen ||
        new Date().toISOString(),
      read: false,
    });

  });

  return alerts;
}


// ============================================================
// MAIN
// ============================================================

export default function Alerts() {

  const [
    devices,
    setDevices,
  ] = useState(
    () => getDevices()
  );

  const [
    readState,
    setReadState,
  ] = useState({});


  // ----------------------------------------------------------
  // Refresh devices
  // ----------------------------------------------------------

  useEffect(() => {

    const refresh = () => {
      setDevices(
        getDevices()
      );
    };

    window.addEventListener(
      "iot-devices-updated",
      refresh
    );

    window.addEventListener(
      "storage",
      refresh
    );

    const timer =
      setInterval(
        refresh,
        2000
      );

    return () => {
      window.removeEventListener(
        "iot-devices-updated",
        refresh
      );

      window.removeEventListener(
        "storage",
        refresh
      );

      clearInterval(timer);
    };

  }, []);


  // ----------------------------------------------------------
  // Alerts
  // ----------------------------------------------------------

  const alerts = useMemo(
    () =>
      createAlerts(
        devices
      ),
    [devices]
  );


  const critical =
    alerts.filter(
      (a) =>
        a.severity ===
        "Critical"
    ).length;

  const high =
    alerts.filter(
      (a) =>
        a.severity ===
        "High"
    ).length;

  const medium =
    alerts.filter(
      (a) =>
        a.severity ===
        "Medium"
    ).length;

  const low =
    alerts.filter(
      (a) =>
        a.severity ===
        "Low"
    ).length;


  const unread =
    alerts.filter(
      (a) =>
        !readState[a.id]
    ).length;


  // ----------------------------------------------------------
  // Mark read
  // ----------------------------------------------------------

  function markRead(id) {
    setReadState(
      (old) => ({
        ...old,
        [id]: true,
      })
    );
  }


  function markUnread(id) {
    setReadState(
      (old) => ({
        ...old,
        [id]: false,
      })
    );
  }


  return (
    <div>

      {/* ====================================================
          HEADER
          ==================================================== */}

      <div className="page-head">

        <div>

          <h1>
            🚨 Security Alerts &
            Notifications
          </h1>

          <p>
            Security alerts generated directly
            from your IoT devices.
          </p>

        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 7,
          }}
        >

          <Bell size={18} />

          {unread} unread

        </div>

      </div>


      {/* ====================================================
          SUMMARY
          ==================================================== */}

      <div className="stats-grid">

        <AlertStat
          title="Total Devices"
          value={devices.length}
          icon="📡"
        />

        <AlertStat
          title="Critical"
          value={critical}
          icon="🔴"
        />

        <AlertStat
          title="High"
          value={high}
          icon="🟠"
        />

        <AlertStat
          title="Medium"
          value={medium}
          icon="🟡"
        />

        <AlertStat
          title="Low"
          value={low}
          icon="🟢"
        />

        <AlertStat
          title="Unread"
          value={unread}
          icon="🔔"
        />

      </div>


      {/* ====================================================
          SEVERITY
          ==================================================== */}

      <div className="card">

        <h2 className="card-title">
          📊 Security Alert Severity
        </h2>

        <SeverityBar
          title="Critical"
          value={critical}
          total={Math.max(alerts.length, 1)}
          color="#ff5f6d"
        />

        <SeverityBar
          title="High"
          value={high}
          total={Math.max(alerts.length, 1)}
          color="#ff8c5a"
        />

        <SeverityBar
          title="Medium"
          value={medium}
          total={Math.max(alerts.length, 1)}
          color="#ffd05c"
        />

        <SeverityBar
          title="Low"
          value={low}
          total={Math.max(alerts.length, 1)}
          color="#42d9a0"
        />

      </div>


      {/* ====================================================
          DEVICE ALERT TABLE
          ==================================================== */}

      <div className="card">

        <div className="card-head">

          <div>

            <h2 className="card-title">
              🛡️ Device Security Alerts
            </h2>

            <p>
              Every alert is connected to a
              device in your inventory.
            </p>

          </div>

        </div>


        {alerts.map((alert) => {

          const read =
            Boolean(
              readState[
                alert.id
              ]
            );

          return (

            <div
              key={alert.id}
              style={{
                padding:
                  "16px 5px",
                borderBottom:
                  "1px solid #1b2d3f",
                opacity:
                  read
                    ? 0.65
                    : 1,
              }}
            >

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "35px 1fr auto auto",
                  gap: 12,
                  alignItems:
                    "center",
                }}
              >

                <AlertIcon
                  severity={
                    alert.severity
                  }
                />

                <div>

                  <strong>
                    {alert.title}
                  </strong>

                  // In Alerts.jsx
// Replace the existing device name section:
//
// OLD:
//
// 📱 {alert.device}
//
// WITH:

<span
  style={{
    display: "block",
    marginTop: 4,
    fontSize: 12,
    opacity: 0.7,
  }}
>
  <span
    style={{
      fontSize: 16,
      marginRight: 6,
    }}
  >
    {getDeviceIcon({
      name: alert.device,
      type: alert.type,
    })}
  </span>

  {alert.device}
</span>

                  <small>
                    {alert.ip}
                    {" • "}
                    {alert.type}
                  </small>

                </div>


                <SeverityBadge
                  severity={
                    alert.severity
                  }
                />


                <button
                  className="btn secondary small"
                  onClick={() =>
                    read
                      ? markUnread(
                          alert.id
                        )
                      : markRead(
                          alert.id
                        )
                  }
                >

                  {read ? (
                    <>
                      <EyeOff size={14} />
                      Unread
                    </>
                  ) : (
                    <>
                      <Eye size={14} />
                      Read
                    </>
                  )}

                </button>

              </div>


              <div
                style={{
                  marginLeft: 47,
                  marginTop: 12,
                  padding: 14,
                  borderRadius: 12,
                  background:
                    "rgba(255,255,255,0.035)",
                }}
              >

                <strong>
                  Why this alert exists
                </strong>

                <p>
                  {alert.reason}
                </p>

                <strong>
                  Recommended action
                </strong>

                <p>
                  {alert.action}
                </p>

              </div>

            </div>

          );
        })}

      </div>


      {/* ====================================================
          ALERTS BY DEVICE
          ==================================================== */}

      <div className="card">

        <h2 className="card-title">
          📱 Alerts Connected to Devices
        </h2>

        {devices.map((device) => {

          const deviceAlerts =
            alerts.filter(
              (alert) =>
                String(
                  alert.deviceId
                ) ===
                String(
                  device.id
                )
            );

          return (

            // In Alerts.jsx
// Replace the "Alerts Connected to Devices" device section with:

<div
  style={{
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "13px 0",
    borderBottom:
      "1px solid #1b2d3f",
  }}
>

  <div>

    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 9,
      }}
    >

      <span
        style={{
          fontSize: 25,
        }}
      >
        {getDeviceIcon(device)}
      </span>

      <strong>
        {device.name}
      </strong>

    </div>

    <small
      style={{
        display: "block",
        opacity: 0.6,
        marginTop: 4,
      }}
    >
      {device.ip}
      {" • "}
      {device.status}

      {device.isRecentlyRemoved
        ? " • Removed within last hour"
        : ""}
    </small>

  </div>

  <strong>
    {deviceAlerts.length}
    {" alert"}
    {deviceAlerts.length === 1
      ? ""
      : "s"}
  </strong>

</div>

          );

        })}

      </div>

    </div>
  );
}


// ============================================================
// SMALL COMPONENTS
// ============================================================

function AlertStat({
  title,
  value,
  icon,
}) {
  return (
    <div className="stat-card">

      <div className="stat-icon">
        {icon}
      </div>

      <div>

        <span>
          {title}
        </span>

        <b>
          {value}
        </b>

        <small>
          Current security state
        </small>

      </div>

    </div>
  );
}


function SeverityBar({
  title,
  value,
  total,
  color,
}) {

  const percentage =
    Math.min(
      100,
      (value / total) * 100
    );

  return (
    <div
      style={{
        marginBottom: 14,
      }}
    >

      <div
        style={{
          display: "flex",
          justifyContent:
            "space-between",
        }}
      >

        <span>
          {title}
        </span>

        <strong>
          {value}
        </strong>

      </div>

      <div
        style={{
          height: 10,
          background:
            "#172b3c",
          borderRadius: 20,
          marginTop: 6,
          overflow: "hidden",
        }}
      >

        <div
          style={{
            width:
              `${percentage}%`,
            height: "100%",
            background: color,
            borderRadius: 20,
          }}
        />

      </div>

    </div>
  );
}


function AlertIcon({
  severity,
}) {

  const color =
    severity === "Critical"
      ? "#ff5f6d"
      : severity === "High"
      ? "#ff8c5a"
      : severity === "Medium"
      ? "#ffd05c"
      : "#42d9a0";

  return (
    <ShieldAlert
      size={23}
      style={{
        color,
      }}
    />
  );
}


function SeverityBadge({
  severity,
}) {

  return (
    <span
      style={{
        padding:
          "6px 10px",
        borderRadius: 20,
        fontSize: 10,
        fontWeight: 700,
      }}
    >
      {severity}
    </span>
  );
}