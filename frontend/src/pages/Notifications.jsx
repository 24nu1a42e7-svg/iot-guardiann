import { useEffect, useState } from "react";

import {
  getDevices,
} from "../utils/deviceStore";

import {
  getDeviceIcon,
} from "../utils/deviceIcons";

import {
  Bell,
  Check,
  CheckCheck,
  Trash2,
  ShieldAlert,
  Smartphone,
  Wifi,
  Info,
} from "lucide-react";

import {
  getAllNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  clearNotifications,
  formatNotificationTime,
} from "../services/notificationService";


// ============================================================
// NOTIFICATIONS PAGE
// ============================================================

export default function Notifications() {

  // ----------------------------------------------------------
  // NOTIFICATIONS
  // ----------------------------------------------------------

  const [
    notifications,
    setNotifications,
  ] = useState(
    () => getAllNotifications()
  );


  // ----------------------------------------------------------
  // DEVICES
  // ----------------------------------------------------------

  const [
    devices,
    setDevices,
  ] = useState(
    () => getDevices()
  );


  // ==========================================================
  // REFRESH DATA
  // ==========================================================

  const refresh = () => {

    setNotifications(
      getAllNotifications()
    );

    setDevices(
      getDevices()
    );
  };


  // ==========================================================
  // LISTEN FOR UPDATES
  // ==========================================================

  useEffect(() => {

    refresh();


    const update = () => {
      refresh();
    };


    window.addEventListener(
      "iot-notifications-updated",
      update
    );


    window.addEventListener(
      "iot-devices-updated",
      update
    );


    window.addEventListener(
      "storage",
      update
    );


    const timer =
      setInterval(
        refresh,
        1000
      );


    return () => {

      window.removeEventListener(
        "iot-notifications-updated",
        update
      );


      window.removeEventListener(
        "iot-devices-updated",
        update
      );


      window.removeEventListener(
        "storage",
        update
      );


      clearInterval(timer);
    };

  }, []);


  // ==========================================================
  // UNREAD COUNT
  // ==========================================================

  const unreadCount =
    notifications.filter(
      (item) =>
        !item.read
    ).length;


  // ==========================================================
  // MARK ONE AS READ
  // ==========================================================

  const readOne = (id) => {

    markNotificationAsRead(
      id
    );

    refresh();
  };


  // ==========================================================
  // MARK ALL AS READ
  // ==========================================================

  const readAll = () => {

    markAllNotificationsAsRead();

    refresh();
  };


  // ==========================================================
  // CLEAR ALL
  // ==========================================================

  const clearAll = () => {

    if (
      window.confirm(
        "Delete all notifications?"
      )
    ) {

      clearNotifications();

      refresh();
    }
  };


  // ==========================================================
  // PAGE
  // ==========================================================

  return (

    <div>

      {/* ====================================================
          PAGE HEADER
          ==================================================== */}

      <div className="page-head">

        <div>

          <h1>
            🔔 Notification Center
          </h1>

          <p>
            Notifications from your IoT devices
            and security system.
          </p>

        </div>


        <div
          className="notification-actions"
        >

          {unreadCount > 0 && (

            <button
              className="btn secondary"
              onClick={readAll}
            >

              <CheckCheck
                size={15}
              />

              Mark all read

            </button>

          )}


          {notifications.length > 0 && (

            <button
              className="btn danger"
              onClick={clearAll}
            >

              <Trash2
                size={15}
              />

              Clear

            </button>

          )}

        </div>

      </div>


      {/* ====================================================
          SUMMARY
          ==================================================== */}

      <div
        className="notification-summary card"
      >

        <div>

          <Bell
            size={24}
          />

          <div>

            <b>
              {unreadCount} unread
            </b>

            <span>
              {notifications.length} total
              notifications
            </span>

          </div>

        </div>


        <div>

          <Smartphone
            size={20}
          />

          <span>
            Device notifications are connected
            to your profile phone number.
          </span>

        </div>

      </div>


      {/* ====================================================
          DEVICE SECURITY NOTIFICATIONS
          ==================================================== */}

      <div
        className="card"
        style={{
          marginBottom: 18,
        }}
      >

        <div className="card-head">

          <div>

            <h2>
              🛡️ Device Security Notifications
            </h2>

            <p>
              Every device uses the same icon,
              name and status as Device Management.
            </p>

          </div>

        </div>


        {devices.length === 0 ? (

          <p
            style={{
              opacity: 0.7,
            }}
          >
            No devices available.
          </p>

        ) : (

          <div>

            {devices.map(
              (device) => (

                <div
                  key={
                    device.id ||
                    device.mac ||
                    device.name
                  }
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: "12px 0",
                    borderBottom:
                      "1px solid #1b2d3f",
                  }}
                >

                  {/* DEVICE ICON */}

                  <span
                    style={{
                      fontSize: 27,
                    }}
                  >
                    {
                      getDeviceIcon(
                        device
                      )
                    }
                  </span>


                  {/* DEVICE NAME */}

                  <div
                    style={{
                      flex: 1,
                    }}
                  >

                    <strong>
                      {
                        device.name ||
                        "Unknown Device"
                      }
                    </strong>


                    <small
                      style={{
                        display: "block",
                        opacity: 0.65,
                      }}
                    >

                      {
                        device.type ||
                        "IoT Device"
                      }

                      {" • "}

                      {
                        device.ip ||
                        "Unknown IP"
                      }

                    </small>

                  </div>


                  {/* DEVICE STATUS */}

                  <span>

                    {
                      String(
                        device.status
                      ).toLowerCase() ===
                      "online"

                        ? "🟢 Online"

                        : "🔴 Offline"

                    }

                  </span>

                </div>

              )
            )}

          </div>

        )}

      </div>


      {/* ====================================================
          NOTIFICATION LIST
          ==================================================== */}

      <div className="notification-list">

        {notifications.length === 0 ? (

          <div
            className="card"
            style={{
              textAlign: "center",
              padding: 40,
            }}
          >

            <Bell
              size={42}
              style={{
                opacity: 0.5,
              }}
            />

            <h3>
              No notifications
            </h3>

            <p
              style={{
                opacity: 0.7,
              }}
            >
              Your IoT device notifications
              will appear here.
            </p>

          </div>

        ) : (

          notifications.map(
            (item) => (

              <NotificationCard
                key={
                  item.id ||
                  item.time ||
                  `${item.title}-${item.message}`
                }
                notification={
                  item
                }
                onRead={
                  readOne
                }
              />

            )
          )

        )}

      </div>

    </div>

  );
}


// ============================================================
// NOTIFICATION CARD
// ============================================================

function NotificationCard({
  notification,
  onRead,
}) {

  const severity =
    String(
      notification?.severity ||
      ""
    ).toLowerCase();


  return (

    <div
      className={`notification-card card ${
        notification?.read
          ? "notification-read"
          : "notification-unread"
      }`}
    >

      {/* ICON */}

      <div
        className="notification-icon"
      >

        {severity === "critical" ? (

          <ShieldAlert />

        ) : severity === "high" ? (

          <Wifi />

        ) : severity === "medium" ? (

          <Smartphone />

        ) : (

          <Info />

        )}

      </div>


      {/* CONTENT */}

      <div
        className="notification-content"
      >

        <div
          className="notification-title"
        >

          <b>
            {
              notification?.title ||
              "IoT Notification"
            }
          </b>


          {!notification?.read && (

            <span
              className="new-badge"
            >
              NEW
            </span>

          )}

        </div>


        <p>

          {
            notification?.message ||
            "No notification message."
          }

        </p>


        <small>

          {
            formatNotificationTime(
              notification?.time
            )
          }

        </small>

      </div>


      {/* MARK AS READ */}

      {!notification?.read && (

        <button
          className="notification-read-btn"
          onClick={() =>
            onRead(
              notification.id
            )
          }
          title="Mark as read"
        >

          <Check
            size={17}
          />

        </button>

      )}

    </div>

  );
}