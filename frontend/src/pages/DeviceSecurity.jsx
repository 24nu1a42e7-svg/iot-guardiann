import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Shield,
  Wifi,
  WifiOff,
  Search,
  AlertTriangle,
  Activity,
  Clock,
} from "lucide-react";

import {
  getSecurityDevices,
  cleanupRecentlyRemovedDevices,
  REMOVED_DEVICE_RETENTION_MS,
} from "../utils/deviceStore";


/* =========================================================
   METRIC
   ========================================================= */

function Metric({
  icon,
  title,
  value,
  description,
}) {
  return (
    <div className="iot-metric-card">
      <div className="iot-metric-icon">
        {icon}
      </div>

      <div>
        <span>{title}</span>

        <strong>
          {value}
        </strong>

        <small>
          {description}
        </small>
      </div>
    </div>
  );
}


/* =========================================================
   RISK
   ========================================================= */

function getRiskLevel(risk) {
  const value =
    typeof risk === "number"
      ? risk
      : String(risk)
          .toLowerCase();

  if (
    value === "critical"
  ) {
    return {
      score: 90,
      level: "Critical",
    };
  }

  if (
    value === "high"
  ) {
    return {
      score: 75,
      level: "High",
    };
  }

  if (
    value === "medium"
  ) {
    return {
      score: 50,
      level: "Medium",
    };
  }

  if (
    typeof value === "number"
  ) {
    if (value >= 80)
      return {
        score: value,
        level: "Critical",
      };

    if (value >= 60)
      return {
        score: value,
        level: "High",
      };

    if (value >= 35)
      return {
        score: value,
        level: "Medium",
      };

    return {
      score: value,
      level: "Low",
    };
  }

  return {
    score: 20,
    level: "Low",
  };
}


function Risk({ risk }) {
  const {
    score,
    level,
  } = getRiskLevel(risk);

  return (
    <div
      className={`device-risk ${level.toLowerCase()}`}
    >
      <strong>
        {score}
      </strong>

      <span>
        {level}
      </span>
    </div>
  );
}


/* =========================================================
   RECENTLY REMOVED TIME
   ========================================================= */

function getRemovedTime(
  removedAt
) {
  if (!removedAt) {
    return "";
  }

  const removed =
    new Date(
      removedAt
    ).getTime();

  const remaining =
    Math.max(
      0,
      REMOVED_DEVICE_RETENTION_MS -
        (Date.now() -
          removed)
    );

  const minutes =
    Math.ceil(
      remaining /
        (60 * 1000)
    );

  if (minutes <= 0) {
    return "Removing...";
  }

  return `${minutes} min remaining`;
}


/* =========================================================
   MAIN
   ========================================================= */

export default function DeviceSecurity() {
  const [
    devices,
    setDevices,
  ] = useState(
    () =>
      getSecurityDevices()
  );

  const [
    search,
    setSearch,
  ] = useState("");

  const [
    selected,
    setSelected,
  ] = useState(null);

  const [
    currentTime,
    setCurrentTime,
  ] = useState(
    Date.now()
  );


  /* =======================================================
     REFRESH SHARED DEVICE INVENTORY
     ======================================================= */

  const refresh =
    () => {
      cleanupRecentlyRemovedDevices();

      setDevices(
        getSecurityDevices()
      );
    };


  /* =======================================================
     LISTEN FOR DEVICE MANAGEMENT CHANGES
     ======================================================= */

  useEffect(() => {
    refresh();

    const handleUpdate =
      () => {
        refresh();
      };

    window.addEventListener(
      "iot-devices-updated",
      handleUpdate
    );

    window.addEventListener(
      "iot-recently-removed-updated",
      handleUpdate
    );

    return () => {
      window.removeEventListener(
        "iot-devices-updated",
        handleUpdate
      );

      window.removeEventListener(
        "iot-recently-removed-updated",
        handleUpdate
      );
    };
  }, []);


  /* =======================================================
     CHECK EVERY 30 SECONDS
     ======================================================= */

  useEffect(() => {
    const timer =
      setInterval(() => {
        setCurrentTime(
          Date.now()
        );

        refresh();
      }, 30000);

    return () =>
      clearInterval(timer);
  }, []);


  /* =======================================================
     COUNTS
     ======================================================= */

  const totalDevices =
    devices.length;

  const onlineDevices =
    devices.filter(
      (device) =>
        String(
          device.status
        ).toLowerCase() ===
        "online"
    ).length;

  const offlineDevices =
    devices.filter(
      (device) =>
        String(
          device.status
        ).toLowerCase() ===
        "offline"
    ).length;

  const recentlyRemoved =
    devices.filter(
      (device) =>
        device.isRecentlyRemoved
    ).length;

  const unknownDevices =
    devices.filter(
      (device) =>
        !device.name ||
        !device.ip ||
        device.securityState ===
          "Unknown"
    ).length;


  /* =======================================================
     SEARCH
     ======================================================= */

  const filteredDevices =
    useMemo(() => {
      const value =
        search
          .toLowerCase()
          .trim();

      if (!value) {
        return devices;
      }

      return devices.filter(
        (device) =>
          `${device.name || ""} ${
            device.ip || ""
          } ${
            device.mac || ""
          } ${
            device.type || ""
          } ${
            device.category || ""
          }`
            .toLowerCase()
            .includes(value)
      );
    }, [
      devices,
      search,
      currentTime,
    ]);


  return (
    <div className="iot-module-page">

      {/* =================================================
          HEADER
          ================================================= */}

      <div className="iot-module-header">

        <div>

          <div className="iot-module-title">

            <Shield
              size={25}
            />

            <h1>
              IoT Device Security
            </h1>

          </div>

          <p>
            Security information is synchronized
            with Device Management and Discovery.
          </p>

        </div>

        <div className="device-network-status">

          <span />

          DEVICE SECURITY ACTIVE

        </div>

      </div>


      {/* =================================================
          SUMMARY
          ================================================= */}

      <div className="iot-metrics-grid">

        <Metric
          icon={<Shield />}
          title="Total IoT Devices"
          value={
            totalDevices
          }
          description="Active + recently removed"
        />

        <Metric
          icon={<Wifi />}
          title="Online Devices"
          value={
            onlineDevices
          }
          description="Currently online"
        />

        <Metric
          icon={<WifiOff />}
          title="Offline Devices"
          value={
            offlineDevices
          }
          description="Currently offline"
        />

        <Metric
          icon={
            <AlertTriangle />
          }
          title="Unknown Devices"
          value={
            unknownDevices
          }
          description="Require investigation"
        />

        <Metric
          icon={<Activity />}
          title="New Devices Detected"
          value="3"
          description="Detected today"
        />

      </div>


      {/* =================================================
          IMPORTANT STATUS EXPLANATION
          ================================================= */}

      <section className="iot-panel">

        <div className="iot-panel-header">

          <div>

            <h2>
              Device Security Status
            </h2>

            <p>
              Device Security automatically follows
              Device Management.
            </p>

          </div>

        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(3, 1fr)",
            gap: "12px",
          }}
        >

          <div className="traffic-summary">

            <div>

              <span>
                Online
              </span>

              <strong>
                {onlineDevices}
              </strong>

            </div>

            <div>

              <span>
                Offline
              </span>

              <strong>
                {offlineDevices}
              </strong>

            </div>

          </div>

          <div className="traffic-summary">

            <div>

              <span>
                Recently Removed
              </span>

              <strong>
                {recentlyRemoved}
              </strong>

            </div>

            <div>

              <span>
                Security Inventory
              </span>

              <strong>
                {totalDevices}
              </strong>

            </div>

          </div>

          <div className="traffic-summary">

            <div>

              <span>
                Retention
              </span>

              <strong>
                1 Hour
              </strong>

            </div>

            <div>

              <span>
                Sync
              </span>

              <strong>
                LIVE
              </strong>

            </div>

          </div>

        </div>

      </section>


      {/* =================================================
          DEVICE STATUS
          ================================================= */}

      <div className="iot-two-column">

        <section className="iot-panel">

          <div className="iot-panel-header">

            <div>

              <h2>
                Device Status
              </h2>

              <p>
                Current online and offline devices
              </p>

            </div>

          </div>

          <div className="device-status-chart">

            <div
              className="device-donut"
              style={{
                background:
                  `conic-gradient(
                    #36d399 0 ${
                      totalDevices
                        ? onlineDevices *
                          (360 /
                            totalDevices)
                        : 0
                    }deg,

                    #53677a ${
                      totalDevices
                        ? onlineDevices *
                          (360 /
                            totalDevices)
                        : 0
                    }deg 360deg
                  )`,
              }}
            >

              <div>

                <strong>
                  {totalDevices}
                </strong>

                <span>
                  Devices
                </span>

              </div>

            </div>

            <div className="device-status-legend">

              <div>

                <span className="online-dot" />

                <b>
                  Online
                </b>

                <strong>
                  {onlineDevices}
                </strong>

              </div>

              <div>

                <span className="offline-dot" />

                <b>
                  Offline
                </b>

                <strong>
                  {offlineDevices}
                </strong>

              </div>

            </div>

          </div>

        </section>


        {/* =================================================
            RISK DISTRIBUTION
            ================================================= */}

        <section className="iot-panel">

          <div className="iot-panel-header">

            <div>

              <h2>
                Device Risk Distribution
              </h2>

              <p>
                Calculated from the shared device data
              </p>

            </div>

          </div>

          <RiskDistribution
            devices={devices}
          />

        </section>

      </div>


      {/* =================================================
          DEVICE LIST
          ================================================= */}

      <section className="iot-panel">

        <div className="iot-panel-header">

          <div>

            <h2>
              Connected Device Security
            </h2>

            <p>
              All devices from Device Management
            </p>

          </div>

          <div className="iot-search">

            <Search
              size={15}
            />

            <input
              value={
                search
              }
              onChange={
                (e) =>
                  setSearch(
                    e.target.value
                  )
              }
              placeholder="Search device..."
            />

          </div>

        </div>


        <div className="device-security-table">

          {filteredDevices.map(
            (
              device,
              index
            ) => {

              const isOffline =
                String(
                  device.status
                ).toLowerCase() ===
                "offline";

              const isRemoved =
                device.isRecentlyRemoved;

              const risk =
                getRiskLevel(
                  device.risk
                );

              return (

                <div
                  className={`device-security-row ${
                    selected ===
                    index
                      ? "selected"
                      : ""
                  }`}
                  key={
                    device.id
                  }
                  onClick={() =>
                    setSelected(
                      selected ===
                        index
                        ? null
                        : index
                    )
                  }
                >

                  {/* DEVICE ICON */}

                  <div className="device-status-icon">

                    {isOffline ? (
                      <WifiOff
                        size={17}
                      />
                    ) : (
                      <Wifi
                        size={17}
                      />
                    )}

                  </div>


                  {/* DEVICE INFORMATION */}

                  <div className="device-security-info">

                    <strong>
                      {device.name ||
                        "Unknown Device"}
                    </strong>

                    <small>
                      {device.type ||
                        "IoT Device"}

                      {" • "}

                      {device.ip ||
                        "Unknown IP"}
                    </small>

                  </div>


                  {/* STATUS */}

                  <div>

                    <span
                      className={`device-online-status ${
                        isOffline
                          ? "offline"
                          : "online"
                      }`}
                    >
                      {isOffline
                        ? "Offline"
                        : "Online"}
                    </span>

                  </div>


                  {/* TRAFFIC */}

                  <div>

                    <small>
                      Traffic
                    </small>

                    <strong>
                      {device.traffic ||
                        "0 MB"}
                    </strong>

                  </div>


                  {/* ACTIVITY */}

                  <div>

                    <small>
                      Activity
                    </small>

                    <strong>
                      {device.activity ||
                        "Normal"}
                    </strong>

                  </div>


                  {/* RISK */}

                  <Risk
                    risk={
                      device.risk
                    }
                  />


                  {/* REMOVED */}

                  {isRemoved && (

                    <span className="unknown-badge">

                      REMOVED

                    </span>

                  )}


                  {/* =================================================
                      EXPANDED DETAILS
                      ================================================= */}

                  {selected ===
                    index && (

                    <div className="device-expanded">

                      <b>
                        Device Security Details
                      </b>

                      <div className="device-expanded-grid">

                        <span>
                          Device:
                          {" "}
                          <b>
                            {device.name}
                          </b>
                        </span>

                        <span>
                          IP:
                          {" "}
                          <b>
                            {device.ip}
                          </b>
                        </span>

                        <span>
                          MAC:
                          {" "}
                          <b>
                            {device.mac ||
                              "Unknown"}
                          </b>
                        </span>

                        <span>
                          Status:
                          {" "}
                          <b>
                            {isOffline
                              ? "Offline"
                              : "Online"}
                          </b>
                        </span>

                        <span>
                          Risk:
                          {" "}
                          <b>
                            {risk.score}%
                          </b>
                        </span>

                        <span>
                          Risk Level:
                          {" "}
                          <b>
                            {risk.level}
                          </b>
                        </span>

                      </div>


                      {/* REMOVED DEVICE MESSAGE */}

                      {isRemoved && (

                        <div
                          style={{
                            marginTop:
                              "14px",
                            padding:
                              "11px",
                            border:
                              "1px solid #4a3540",
                            borderRadius:
                              "8px",
                            background:
                              "#211923",
                          }}
                        >

                          <div
                            style={{
                              display:
                                "flex",
                              alignItems:
                                "center",
                              gap:
                                "7px",
                            }}
                          >

                            <Clock
                              size={14}
                            />

                            <b>
                              Recently Removed
                            </b>

                          </div>

                          <p
                            style={{
                              color:
                                "#899baa",
                              fontSize:
                                "9px",
                              margin:
                                "7px 0 0",
                            }}
                          >

                            This device was
                            removed from
                            Device Management.
                            It will remain in
                            Device Security
                            as offline for:

                          </p>

                          <strong
                            style={{
                              color:
                                "#ffb35b",
                              fontSize:
                                "11px",
                            }}
                          >

                            {getRemovedTime(
                              device.removedAt
                            )}

                          </strong>

                        </div>

                      )}

                    </div>

                  )}

                </div>

              );
            }
          )}

        </div>


        {filteredDevices.length ===
          0 && (

          <div
            style={{
              padding:
                "45px",
              textAlign:
                "center",
            }}
          >

            <h3>
              No devices found
            </h3>

            <p>
              Add a device from
              Device Management.
            </p>

          </div>

        )}

      </section>

    </div>
  );
}


/* =========================================================
   RISK DISTRIBUTION
   ========================================================= */

function RiskDistribution({
  devices,
}) {
  const critical =
    devices.filter(
      (device) =>
        getRiskLevel(
          device.risk
        ).score >= 80
    ).length;

  const high =
    devices.filter(
      (device) => {
        const score =
          getRiskLevel(
            device.risk
          ).score;

        return (
          score >= 60 &&
          score < 80
        );
      }
    ).length;

  const medium =
    devices.filter(
      (device) => {
        const score =
          getRiskLevel(
            device.risk
          ).score;

        return (
          score >= 35 &&
          score < 60
        );
      }
    ).length;

  const low =
    devices.filter(
      (device) =>
        getRiskLevel(
          device.risk
        ).score < 35
    ).length;

  const total =
    devices.length || 1;

  return (

    <div className="risk-distribution">

      <RiskBar
        label="Critical"
        count={critical}
        percentage={
          (critical / total) *
          100
        }
      />

      <RiskBar
        label="High"
        count={high}
        percentage={
          (high / total) *
          100
        }
      />

      <RiskBar
        label="Medium"
        count={medium}
        percentage={
          (medium / total) *
          100
        }
      />

      <RiskBar
        label="Low"
        count={low}
        percentage={
          (low / total) *
          100
        }
      />

    </div>
  );
}


function RiskBar({
  label,
  count,
  percentage,
}) {
  return (

    <div>

      <span>
        {label}
      </span>

      <div>

        <i
          style={{
            width:
              `${percentage}%`,
          }}
        />

      </div>

      <b>
        {count}
      </b>

    </div>
  );
}