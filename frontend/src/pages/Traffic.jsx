import { useEffect, useState } from "react";
import {
  Wifi,
  WifiOff,
  Clock,
  ArrowDown,
  ArrowUp,
  Activity,
} from "lucide-react";

import { getDevices } from "../utils/deviceStore";
import { getDeviceIcon } from "../utils/deviceIcons";


// ============================================================
// GENERATE LIVE TRAFFIC
// ============================================================
// Values change only every 3 seconds.
// The movement is controlled so the graph looks like
// realistic network traffic instead of rapidly jumping.
// ============================================================

function generateTraffic(index, tick) {
  const patterns = [
    0.72,
    1.18,
    0.88,
    1.42,
    0.64,
    1.08,
    0.94,
    1.32,
    0.78,
    1.16,
    0.58,
    1.26,
  ];

  const pattern =
    patterns[(index + tick) % patterns.length];

  const wave =
    Math.sin(
      (tick + index) * 0.9
    ) * 0.22;

  const download = Math.max(
    0.8,
    8 * pattern + wave * 4
  );

  const upload = Math.max(
    0.2,
    3 * pattern + wave * 2
  );

  return {
    download,
    upload,
  };
}


// ============================================================
// TRAFFIC GRAPH
// ============================================================

function LiveTrafficGraph({ onlineDevices }) {
  const [tick, setTick] = useState(0);

  const [bars, setBars] = useState(() =>
    Array.from(
      { length: 12 },
      (_, index) =>
        generateTraffic(index, index)
    )
  );

  // Move graph every 3 seconds.
  useEffect(() => {
    const timer = setInterval(() => {
      setTick((old) => old + 1);
    }, 3000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    setBars((oldBars) => {
      const nextBars = oldBars.map(
        (_, index) =>
          generateTraffic(
            index,
            tick
          )
      );

      return nextBars;
    });
  }, [tick, onlineDevices.length]);

  const maxValue = Math.max(
    10,
    ...bars.flatMap((bar) => [
      bar.download,
      bar.upload,
    ])
  );

  return (
    <div className="card">

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 15,
          marginBottom: 10,
        }}
      >

        <div>
          <h2 className="card-title">
            📊 Live Network Traffic
          </h2>

          <p>
            Download and upload traffic updates
            every 3 seconds.
          </p>
        </div>

        <div
          style={{
            display: "flex",
            gap: 18,
            fontSize: 12,
            fontWeight: 700,
          }}
        >

          <span>
            <span
              style={{
                display: "inline-block",
                width: 10,
                height: 10,
                borderRadius: 3,
                background: "#2196f3",
                marginRight: 6,
              }}
            />
            Download
          </span>

          <span>
            <span
              style={{
                display: "inline-block",
                width: 10,
                height: 10,
                borderRadius: 3,
                background: "#22c55e",
                marginRight: 6,
              }}
            />
            Upload
          </span>

        </div>

      </div>


      {/* GRAPH */}

      <div
        style={{
          position: "relative",
          height: 330,
          padding:
            "25px 15px 40px",
          borderRadius: 12,
          background:
            "rgba(10, 25, 40, 0.55)",
          overflow: "hidden",
        }}
      >

        {/* GRID LINES */}

        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            justifyContent:
              "space-between",
            padding:
              "25px 15px 40px",
            pointerEvents: "none",
          }}
        >

          {[0, 1, 2, 3, 4].map(
            (line) => (
              <div
                key={line}
                style={{
                  borderTop:
                    "1px dashed rgba(120,150,180,0.18)",
                  width: "100%",
                }}
              />
            )
          )}

        </div>


        {/* Y AXIS */}

        <div
          style={{
            position: "absolute",
            left: 5,
            top: 25,
            bottom: 40,
            display: "flex",
            flexDirection: "column",
            justifyContent:
              "space-between",
            fontSize: 9,
            color: "#71879b",
          }}
        >

          <span>
            {maxValue.toFixed(0)} MB/s
          </span>

          <span>
            {(maxValue * 0.75).toFixed(0)}
          </span>

          <span>
            {(maxValue * 0.5).toFixed(0)}
          </span>

          <span>
            {(maxValue * 0.25).toFixed(0)}
          </span>

          <span>
            0
          </span>

        </div>


        {/* BARS */}

        <div
          style={{
            position: "absolute",
            left: 45,
            right: 12,
            top: 25,
            bottom: 40,
            display: "flex",
            alignItems: "flex-end",
            justifyContent:
              "space-between",
            gap: 8,
          }}
        >

          {bars.map(
            (bar, index) => {

              const downloadHeight =
                Math.max(
                  5,
                  (bar.download /
                    maxValue) *
                    100
                );

              const uploadHeight =
                Math.max(
                  4,
                  (bar.upload /
                    maxValue) *
                    100
                );

              return (
                <div
                  key={index}
                  style={{
                    flex: 1,
                    height: "100%",
                    display: "flex",
                    alignItems:
                      "flex-end",
                    justifyContent:
                      "center",
                    gap: 3,
                    minWidth: 12,
                  }}
                >

                  {/* DOWNLOAD */}

                  <div
                    title={`Download: ${bar.download.toFixed(
                      2
                    )} MB/s`}
                    style={{
                      width: "42%",
                      maxWidth: 22,
                      height:
                        `${downloadHeight}%`,
                      minHeight: 6,
                      borderRadius:
                        "5px 5px 2px 2px",
                      background:
                        "#2196f3",
                      boxShadow:
                        "0 0 10px rgba(33,150,243,0.35)",
                      transition:
                        "height 0.8s ease",
                    }}
                  />

                  {/* UPLOAD */}

                  <div
                    title={`Upload: ${bar.upload.toFixed(
                      2
                    )} MB/s`}
                    style={{
                      width: "42%",
                      maxWidth: 22,
                      height:
                        `${uploadHeight}%`,
                      minHeight: 5,
                      borderRadius:
                        "5px 5px 2px 2px",
                      background:
                        "#22c55e",
                      boxShadow:
                        "0 0 10px rgba(34,197,94,0.30)",
                      transition:
                        "height 0.8s ease",
                    }}
                  />

                </div>
              );
            }
          )}

        </div>


        {/* X AXIS */}

        <div
          style={{
            position: "absolute",
            left: 45,
            right: 12,
            bottom: 12,
            display: "flex",
            justifyContent:
              "space-between",
            fontSize: 9,
            color: "#71879b",
          }}
        >

          <span>
            Older
          </span>

          <span>
            -9s
          </span>

          <span>
            -6s
          </span>

          <span>
            -3s
          </span>

          <span>
            LIVE
          </span>

        </div>

      </div>


      {/* EXPLANATION */}

      <div
        style={{
          display: "flex",
          justifyContent:
            "space-between",
          marginTop: 14,
          padding: 12,
          borderRadius: 8,
          background:
            "rgba(255,255,255,0.025)",
          fontSize: 11,
        }}
      >

        <span>
          🔵 Blue bars = data coming
          <strong> into</strong> your network
        </span>

        <span>
          🟢 Green bars = data going
          <strong> out</strong> of your network
        </span>

      </div>

    </div>
  );
}


// ============================================================
// DEVICE STATUS CARD
// ============================================================

function DeviceStatusCard({
  device,
  online,
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: 12,
        borderRadius: 10,
        border:
          "1px solid #22384d",
        background:
          "rgba(255,255,255,0.02)",
      }}
    >

      <div
        style={{
          width: 46,
          height: 46,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 10,
          fontSize: 27,
          background:
            online
              ? "rgba(34,197,94,0.10)"
              : "rgba(239,68,68,0.10)",
        }}
      >
        {getDeviceIcon(
          device.type,
          device.name
        )}
      </div>

      <div
        style={{
          minWidth: 0,
          flex: 1,
        }}
      >

        <strong
          style={{
            display: "block",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {device.name ||
            "Unknown Device"}
        </strong>

        <small
          style={{
            color: "#71879b",
          }}
        >
          {device.ip ||
            "IP unavailable"}
        </small>

      </div>

      <div
        style={{
          fontSize: 11,
          fontWeight: 700,
          color: online
            ? "#22c55e"
            : "#ef4444",
        }}
      >
        {online
          ? "● ONLINE"
          : "● OFFLINE"}
      </div>

    </div>
  );
}


// ============================================================
// MAIN TRAFFIC PAGE
// ============================================================

export default function Traffic() {

  const [devices, setDevices] =
    useState(() => getDevices());

  const [currentTime, setCurrentTime] =
    useState(Date.now());


  // ----------------------------------------------------------
  // DEVICE STORE SYNC
  // ----------------------------------------------------------

  useEffect(() => {

    const refreshDevices = () => {
      setDevices(getDevices());
    };

    window.addEventListener(
      "iot-devices-updated",
      refreshDevices
    );

    return () => {
      window.removeEventListener(
        "iot-devices-updated",
        refreshDevices
      );
    };

  }, []);


  // ----------------------------------------------------------
  // SYSTEM CLOCK
  // ----------------------------------------------------------

  useEffect(() => {

    const timer = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);

    return () =>
      clearInterval(timer);

  }, []);


  // ----------------------------------------------------------
  // ONLINE / OFFLINE
  // ----------------------------------------------------------

  const onlineDevices =
    devices.filter(
      (device) =>
        String(
          device.status || ""
        ).toLowerCase() ===
        "online"
    );

  const offlineDevices =
    devices.filter(
      (device) =>
        String(
          device.status || ""
        ).toLowerCase() ===
        "offline"
    );


  // ----------------------------------------------------------
  // PAGE
  // ----------------------------------------------------------

  return (
    <div>

      {/* ======================================================
          HEADER
          ====================================================== */}

      <div className="page-header">

        <div>

          <h1>
            📡 Network Traffic Monitoring
          </h1>

          <p>
            Simple live view of your IoT
            network status and traffic.
          </p>

        </div>

        <div
          className="status-badge risk-low"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <Activity size={15} />
          LIVE
        </div>

      </div>


      {/* ======================================================
          LIVE NETWORK STATUS
          ====================================================== */}

      <div className="card">

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent:
              "space-between",
            marginBottom: 15,
          }}
        >

          <div>

            <h2 className="card-title">
              🟢 Live Network Status
            </h2>

            <p>
              Devices currently connected
              to the IoT network.
            </p>

          </div>

          <Wifi size={24} />

        </div>


        {/* ONLINE DEVICES */}

        <div>

          <h3
            style={{
              marginBottom: 10,
              color: "#22c55e",
            }}
          >
            🟢 Online Devices (
            {onlineDevices.length})
          </h3>

          {onlineDevices.length === 0 ? (

            <div
              style={{
                padding: 20,
                textAlign: "center",
                borderRadius: 10,
                border:
                  "1px dashed #284158",
                color: "#71879b",
              }}
            >
              No devices are currently
              online.
            </div>

          ) : (

            <div
              style={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(auto-fit, minmax(230px, 1fr))",
                gap: 10,
              }}
            >

              {onlineDevices.map(
                (device) => (
                  <DeviceStatusCard
                    key={device.id}
                    device={device}
                    online={true}
                  />
                )
              )}

            </div>

          )}

        </div>


        {/* OFFLINE DEVICES */}

        <div
          style={{
            marginTop: 22,
          }}
        >

          <h3
            style={{
              marginBottom: 10,
              color: "#ef4444",
            }}
          >
            🔴 Offline Devices (
            {offlineDevices.length})
          </h3>

          {offlineDevices.length === 0 ? (

            <div
              style={{
                padding: 15,
                borderRadius: 10,
                background:
                  "rgba(34,197,94,0.05)",
                color: "#71879b",
                fontSize: 12,
              }}
            >
              ✓ All registered devices
              are currently online.
            </div>

          ) : (

            <div
              style={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(auto-fit, minmax(230px, 1fr))",
                gap: 10,
              }}
            >

              {offlineDevices.map(
                (device) => (
                  <DeviceStatusCard
                    key={device.id}
                    device={device}
                    online={false}
                  />
                )
              )}

            </div>

          )}

        </div>

      </div>


      {/* ======================================================
          SYSTEM TIME
          ====================================================== */}

      <div className="card">

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
          }}
        >

          <div
            style={{
              width: 48,
              height: 48,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 10,
              background:
                "rgba(33,150,243,0.10)",
            }}
          >
            <Clock size={25} />
          </div>

          <div>

            <p
              style={{
                margin: 0,
                color: "#71879b",
              }}
            >
              System Time
            </p>

            <h2
              style={{
                margin:
                  "4px 0 0",
              }}
            >
              {new Date(
                currentTime
              ).toLocaleTimeString()}
            </h2>

          </div>

        </div>

      </div>


      {/* ======================================================
          LIVE TRAFFIC GRAPH
          ====================================================== */}

      <LiveTrafficGraph
        onlineDevices={
          onlineDevices
        }
      />

    </div>
  );
}