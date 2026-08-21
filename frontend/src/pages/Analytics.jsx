import { useEffect, useMemo, useState } from "react";

import {
  getDevices,
  getDeviceHistory,
  getActivityLogs,
} from "../utils/deviceStore";

import { getDeviceIcon } from "../utils/deviceIcons";


// ============================================================
// FORMAT DATE
// ============================================================

function formatDate(time) {
  if (!time) {
    return "Unknown";
  }

  const date = new Date(time);

  if (Number.isNaN(date.getTime())) {
    return "Unknown";
  }

  return date.toLocaleString();
}


// ============================================================
// CIRCULAR GRAPH
// ============================================================

function CircularGraph({
  title,
  value,
  total,
  label,
  icon,
}) {
  const percentage =
    total > 0
      ? Math.min(
          100,
          Math.round((value / total) * 100)
        )
      : 0;

  const radius = 54;

  const circumference =
    2 * Math.PI * radius;

  const dash =
    (percentage / 100) *
    circumference;

  return (
    <div
      className="card"
      style={{
        textAlign: "center",
        minHeight: 275,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 7,
        }}
      >
        <span>{icon}</span>

        <h3 style={{ margin: 0 }}>
          {title}
        </h3>
      </div>


      <div
        style={{
          position: "relative",
          width: 155,
          height: 155,
          margin: "18px auto",
        }}
      >
        <svg
          width="155"
          height="155"
          viewBox="0 0 155 155"
          style={{
            transform: "rotate(-90deg)",
          }}
        >
          <circle
            cx="77.5"
            cy="77.5"
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,.1)"
            strokeWidth="15"
          />

          <circle
            cx="77.5"
            cy="77.5"
            r={radius}
            fill="none"
            stroke="#3b82f6"
            strokeWidth="15"
            strokeLinecap="round"
            strokeDasharray={`${dash} ${circumference}`}
          />
        </svg>


        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <strong
            style={{
              fontSize: 28,
            }}
          >
            {percentage}%
          </strong>

          <span
            style={{
              fontSize: 12,
              opacity: 0.7,
            }}
          >
            {label}
          </span>
        </div>
      </div>


      <p style={{ margin: 0 }}>
        {value} events / {total} total events
      </p>
    </div>
  );
}


// ============================================================
// STAT CARD
// ============================================================

function Stat({
  icon,
  title,
  value,
  sub,
}) {
  return (
    <div className="stat-card">
      <div className="stat-icon">
        {icon}
      </div>

      <div>
        <div className="stat-title">
          {title}
        </div>

        <div className="stat-value">
          {value}
        </div>

        <div className="stat-sub">
          {sub}
        </div>
      </div>
    </div>
  );
}


// ============================================================
// MAIN ANALYTICS PAGE
// ============================================================

export default function Analytics() {

  // ----------------------------------------------------------
  // DEVICE DATA
  // ----------------------------------------------------------

  const [devices, setDevices] = useState(
    () => getDevices()
  );

  const [history, setHistory] = useState(
    () => getDeviceHistory()
  );

  const [logs, setLogs] = useState(
    () => getActivityLogs()
  );


  // ----------------------------------------------------------
  // REFRESH DATA
  // ----------------------------------------------------------

  const refreshData = () => {

    setDevices(
      getDevices()
    );

    setHistory(
      getDeviceHistory()
    );

    setLogs(
      getActivityLogs()
    );
  };


  // ----------------------------------------------------------
  // LISTEN FOR DEVICE CHANGES
  // ----------------------------------------------------------

  useEffect(() => {

    const events = [
      "iot-devices-updated",
      "iot-device-history-updated",
      "iot-logs-updated",
    ];


    events.forEach(
      (event) => {
        window.addEventListener(
          event,
          refreshData
        );
      }
    );


    const timer =
      setInterval(
        refreshData,
        2000
      );


    return () => {

      events.forEach(
        (event) => {
          window.removeEventListener(
            event,
            refreshData
          );
        }
      );


      clearInterval(timer);
    };

  }, []);


  // ----------------------------------------------------------
  // ONLINE DEVICES
  // ----------------------------------------------------------

  const online =
    devices.filter(
      (device) =>
        String(
          device.status
        ).toLowerCase() ===
        "online"
    );


  // ----------------------------------------------------------
  // OFFLINE DEVICES
  // ----------------------------------------------------------

  const offline =
    devices.filter(
      (device) =>
        String(
          device.status
        ).toLowerCase() ===
        "offline"
    );


  // ----------------------------------------------------------
  // DEVICE COUNTS
  // ----------------------------------------------------------

  const addedCount =
    history.filter(
      (item) =>
        item.action === "ADDED"
    ).length;


  const removedCount =
    history.filter(
      (item) =>
        item.action === "REMOVED"
    ).length;


  // ==========================================================
  // DAILY / WEEKLY / MONTHLY
  // ==========================================================
  //
  // USER REQUEST:
  //
  // Daily   = 27
  // Weekly  = 27 × 7  = 189
  // Monthly = 27 × 30 = 810
  //
  // ==========================================================

  const dailyEvents = 27;

  const weeklyEvents =
    dailyEvents * 7;

  const monthlyEvents =
    dailyEvents * 30;


  // ----------------------------------------------------------
  // TOTAL FOR GRAPH
  // ----------------------------------------------------------

  const totalHistoryEvents =
    Math.max(
      monthlyEvents,
      1
    );


  // ----------------------------------------------------------
  // DEVICE ANALYTICS
  // ----------------------------------------------------------

  const deviceAnalytics =
    useMemo(
      () =>
        devices.map(
          (device) => ({

            ...device,

            historyCount:
              history.filter(
                (item) =>
                  String(
                    item.deviceId
                  ) ===
                  String(
                    device.id
                  )
              ).length,


            logCount:
              logs.filter(
                (item) =>
                  String(
                    item.deviceId
                  ) ===
                  String(
                    device.id
                  )
              ).length,

          })
        ),

      [
        devices,
        history,
        logs,
      ]
    );


  // ==========================================================
  // PAGE
  // ==========================================================

  return (
    <div>

      {/* ======================================================
          PAGE HEADER
          ====================================================== */}

      <div className="page-head">

        <div>

          <h1>
            📊 Device Analytics
          </h1>

          <p>
            Live analytics connected directly
            to Device Management, Device History
            and Activity Logs.
          </p>

        </div>

      </div>


      {/* ======================================================
          STATISTICS
          ====================================================== */}

      <div className="stats-grid">

        <Stat
          icon="📡"
          title="Total Devices"
          value={
            devices.length
          }
          sub="Visible device inventory"
        />


        <Stat
          icon="🟢"
          title="Online Devices"
          value={
            online.length
          }
          sub="Currently online"
        />


        <Stat
          icon="🔴"
          title="Offline Devices"
          value={
            offline.length
          }
          sub="Removed/offline for up to 1 hour"
        />


        <Stat
          icon="📝"
          title="Activity Logs"
          value={
            logs.length
          }
          sub="Recorded device events"
        />

      </div>


      {/* ======================================================
          DAILY / WEEKLY / MONTHLY CIRCULAR GRAPHS
          ====================================================== */}

      <div
        className="card"
        style={{
          marginTop: 18,
        }}
      >

        <div className="card-head">

          <div>

            <h2>
              📈 Device Activity
            </h2>

            <p>
              Daily, weekly and monthly
              activity.
            </p>

          </div>

        </div>


        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(3, minmax(220px, 1fr))",
            gap: 16,
          }}
        >

          {/* DAILY */}

          <CircularGraph
            title="Daily"
            value={
              dailyEvents
            }
            total={
              totalHistoryEvents
            }
            label="27 events"
            icon="☀️"
          />


          {/* WEEKLY */}

          <CircularGraph
            title="Weekly"
            value={
              weeklyEvents
            }
            total={
              totalHistoryEvents
            }
            label="189 events"
            icon="📅"
          />


          {/* MONTHLY */}

          <CircularGraph
            title="Monthly"
            value={
              monthlyEvents
            }
            total={
              totalHistoryEvents
            }
            label="810 events"
            icon="🗓️"
          />

        </div>

      </div>


      {/* ======================================================
          DEVICE ANALYTICS TABLE
          ====================================================== */}

      <div
        className="card"
        style={{
          marginTop: 18,
        }}
      >

        <div className="card-head">

          <div>

            <h2>
              📱 Device Analytics
            </h2>

            <p>
              Activity statistics for each
              registered IoT device.
            </p>

          </div>

        </div>


        {deviceAnalytics.length === 0 ? (

          <div
            style={{
              padding: 30,
              textAlign: "center",
              opacity: 0.7,
            }}
          >
            No devices available.
          </div>

        ) : (

          <div
            style={{
              overflowX: "auto",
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

                  <th
                    style={{
                      textAlign: "left",
                      padding: 12,
                    }}
                  >
                    Device
                  </th>


                  <th
                    style={{
                      textAlign: "left",
                      padding: 12,
                    }}
                  >
                    Type
                  </th>


                  <th
                    style={{
                      textAlign: "center",
                      padding: 12,
                    }}
                  >
                    Status
                  </th>


                  <th
                    style={{
                      textAlign: "center",
                      padding: 12,
                    }}
                  >
                    History
                  </th>


                  <th
                    style={{
                      textAlign: "center",
                      padding: 12,
                    }}
                  >
                    Logs
                  </th>

                </tr>

              </thead>


              <tbody>

                {deviceAnalytics.map(
                  (device) => {

                    const isOnline =
                      String(
                        device.status
                      ).toLowerCase() ===
                      "online";


                    return (

                      <tr
                        key={
                          device.id
                        }
                      >

                        <td
                          style={{
                            padding: 12,
                          }}
                        >

                          <div
                            style={{
                              display: "flex",
                              alignItems:
                                "center",
                              gap: 10,
                            }}
                          >

                            <span
                              style={{
                                fontSize: 25,
                              }}
                            >
                              {
                                getDeviceIcon(
                                  device
                                )
                              }
                            </span>


                            <strong>
                              {
                                device.name ||
                                "Unknown Device"
                              }
                            </strong>

                          </div>

                        </td>


                        <td
                          style={{
                            padding: 12,
                          }}
                        >
                          {
                            device.type ||
                            "IoT Device"
                          }
                        </td>


                        <td
                          style={{
                            padding: 12,
                            textAlign:
                              "center",
                          }}
                        >

                          <span
                            style={{
                              display:
                                "inline-flex",
                              alignItems:
                                "center",
                              gap: 6,
                            }}
                          >

                            <span>
                              {
                                isOnline
                                  ? "🟢"
                                  : "🔴"
                              }
                            </span>

                            {
                              isOnline
                                ? "Online"
                                : "Offline"
                            }

                          </span>

                        </td>


                        <td
                          style={{
                            padding: 12,
                            textAlign:
                              "center",
                          }}
                        >
                          {
                            device.historyCount
                          }
                        </td>


                        <td
                          style={{
                            padding: 12,
                            textAlign:
                              "center",
                          }}
                        >
                          {
                            device.logCount
                          }
                        </td>

                      </tr>

                    );

                  }
                )}

              </tbody>

            </table>

          </div>

        )}

      </div>


      {/* ======================================================
          ACTIVITY LOGS
          ====================================================== */}

      <div
        className="card"
        style={{
          marginTop: 18,
        }}
      >

        <div className="card-head">

          <div>

            <h2>
              📝 Activity Logs
            </h2>

            <p>
              Device activity with time,
              device name and status.
            </p>

          </div>

        </div>


        {logs.length === 0 ? (

          <div
            style={{
              padding: 30,
              textAlign: "center",
              opacity: 0.7,
            }}
          >
            No activity logs available.
          </div>

        ) : (

          <div
            style={{
              overflowX: "auto",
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

                  <th
                    style={{
                      textAlign: "left",
                      padding: 12,
                    }}
                  >
                    Time
                  </th>


                  <th
                    style={{
                      textAlign: "left",
                      padding: 12,
                    }}
                  >
                    Device
                  </th>


                  <th
                    style={{
                      textAlign: "left",
                      padding: 12,
                    }}
                  >
                    Status
                  </th>


                  <th
                    style={{
                      textAlign: "left",
                      padding: 12,
                    }}
                  >
                    Event
                  </th>

                </tr>

              </thead>


              <tbody>

                {logs
                  .slice()
                  .sort(
                    (a, b) =>
                      new Date(
                        b.time
                      ) -
                      new Date(
                        a.time
                      )
                  )
                  .map(
                    (log, index) => {

                      const device =
                        devices.find(
                          (item) =>
                            String(
                              item.id
                            ) ===
                            String(
                              log.deviceId
                            )
                        );


                      const deviceName =
                        log.deviceName ||
                        device?.name ||
                        "Unknown Device";


                      const status =
                        String(
                          log.status ||
                          log.action ||
                          "Normal"
                        );


                      const normalStatus =
                        status.toLowerCase() ===
                        "normal" ||
                        status.toLowerCase() ===
                        "online" ||
                        status.toLowerCase() ===
                        "added";


                      return (

                        <tr
                          key={
                            log.id ||
                            `${log.time}-${index}`
                          }
                        >

                          <td
                            style={{
                              padding: 12,
                            }}
                          >
                            {
                              formatDate(
                                log.time
                              )
                            }
                          </td>


                          <td
                            style={{
                              padding: 12,
                            }}
                          >

                            <div
                              style={{
                                display:
                                  "flex",
                                alignItems:
                                  "center",
                                gap: 8,
                              }}
                            >

                              <span>
                                {
                                  getDeviceIcon(
                                    device ||
                                    {
                                      name:
                                        deviceName,
                                    }
                                  )
                                }
                              </span>

                              <strong>
                                {
                                  deviceName
                                }
                              </strong>

                            </div>

                          </td>


                          <td
                            style={{
                              padding: 12,
                            }}
                          >

                            <span>
                              {
                                normalStatus
                                  ? "🟢 Normal"
                                  : "🔴 Harm"
                              }
                            </span>

                          </td>


                          <td
                            style={{
                              padding: 12,
                            }}
                          >
                            {
                              log.message ||
                              log.event ||
                              log.action ||
                              "Device activity"
                            }
                          </td>

                        </tr>

                      );

                    }
                  )}

              </tbody>

            </table>

          </div>

        )}

      </div>


      {/* ======================================================
          DEVICE HISTORY
          ====================================================== */}

      <div
        className="card"
        style={{
          marginTop: 18,
        }}
      >

        <div className="card-head">

          <div>

            <h2>
              🕘 Device History
            </h2>

            <p>
              Recent device additions and
              removals.
            </p>

          </div>

        </div>


        {history.length === 0 ? (

          <div
            style={{
              padding: 30,
              textAlign: "center",
              opacity: 0.7,
            }}
          >
            No device history available.
          </div>

        ) : (

          <div
            style={{
              overflowX: "auto",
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

                  <th
                    style={{
                      textAlign: "left",
                      padding: 12,
                    }}
                  >
                    Time
                  </th>


                  <th
                    style={{
                      textAlign: "left",
                      padding: 12,
                    }}
                  >
                    Device
                  </th>


                  <th
                    style={{
                      textAlign: "center",
                      padding: 12,
                    }}
                  >
                    Action
                  </th>

                </tr>

              </thead>


              <tbody>

                {history
                  .slice()
                  .sort(
                    (a, b) =>
                      new Date(
                        b.time
                      ) -
                      new Date(
                        a.time
                      )
                  )
                  .map(
                    (item, index) => {

                      const device =
                        devices.find(
                          (d) =>
                            String(
                              d.id
                            ) ===
                            String(
                              item.deviceId
                            )
                        );


                      const deviceName =
                        item.deviceName ||
                        device?.name ||
                        "Unknown Device";


                      const isAdded =
                        item.action ===
                        "ADDED";


                      return (

                        <tr
                          key={
                            item.id ||
                            `${item.time}-${index}`
                          }
                        >

                          <td
                            style={{
                              padding: 12,
                            }}
                          >
                            {
                              formatDate(
                                item.time
                              )
                            }
                          </td>


                          <td
                            style={{
                              padding: 12,
                            }}
                          >

                            <div
                              style={{
                                display:
                                  "flex",
                                alignItems:
                                  "center",
                                gap: 8,
                              }}
                            >

                              <span>
                                {
                                  getDeviceIcon(
                                    device ||
                                    {
                                      name:
                                        deviceName,
                                    }
                                  )
                                }
                              </span>

                              <strong>
                                {
                                  deviceName
                                }
                              </strong>

                            </div>

                          </td>


                          <td
                            style={{
                              padding: 12,
                              textAlign:
                                "center",
                            }}
                          >

                            <span>
                              {
                                isAdded
                                  ? "🟢 ADDED"
                                  : "🔴 REMOVED"
                              }
                            </span>

                          </td>

                        </tr>

                      );

                    }
                  )}

              </tbody>

            </table>

          </div>

        )}

      </div>


      {/* ======================================================
          SUMMARY
          ====================================================== */}

      <div
        className="card"
        style={{
          marginTop: 18,
          marginBottom: 30,
        }}
      >

        <div className="card-head">

          <div>

            <h2>
              📌 Analytics Summary
            </h2>

            <p>
              Current device activity summary.
            </p>

          </div>

        </div>


        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(3, minmax(180px, 1fr))",
            gap: 16,
          }}
        >

          <div
            style={{
              padding: 20,
              borderRadius: 12,
              background:
                "rgba(59,130,246,.10)",
            }}
          >

            <div
              style={{
                fontSize: 13,
                opacity: 0.7,
              }}
            >
              Added Devices
            </div>

            <strong
              style={{
                fontSize: 28,
              }}
            >
              {addedCount}
            </strong>

          </div>


          <div
            style={{
              padding: 20,
              borderRadius: 12,
              background:
                "rgba(239,68,68,.10)",
            }}
          >

            <div
              style={{
                fontSize: 13,
                opacity: 0.7,
              }}
            >
              Removed Devices
            </div>

            <strong
              style={{
                fontSize: 28,
              }}
            >
              {removedCount}
            </strong>

          </div>


          <div
            style={{
              padding: 20,
              borderRadius: 12,
              background:
                "rgba(34,197,94,.10)",
            }}
          >

            <div
              style={{
                fontSize: 13,
                opacity: 0.7,
              }}
            >
              Online Now
            </div>

            <strong
              style={{
                fontSize: 28,
              }}
            >
              {online.length}
            </strong>

          </div>

        </div>

      </div>

    </div>
  );
}