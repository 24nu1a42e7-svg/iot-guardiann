import { useEffect, useMemo, useState } from "react";
import {
  ShieldAlert,
  AlertTriangle,
  CheckCircle,
  Eye,
  Lock,
  Activity,
  Smartphone,
  Wifi,
  Search,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

import { getDevices } from "../utils/deviceStore";


// ============================================================
// THREAT CENTER
// Connected to the shared IoT device inventory
// ============================================================

export default function Threats() {
  const [devices, setDevices] = useState(() => getDevices());
  const [openThreat, setOpenThreat] = useState(null);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");

  // ----------------------------------------------------------
  // Listen for device changes
  // ----------------------------------------------------------

  useEffect(() => {
    const refresh = () => {
      setDevices(getDevices());
    };

    window.addEventListener(
      "iot-devices-updated",
      refresh
    );

    window.addEventListener(
      "storage",
      refresh
    );

    const timer = setInterval(refresh, 2000);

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
  // Convert devices into threat records
  // ----------------------------------------------------------

  const threats = useMemo(() => {
    return devices
      .map((device) => {
        const risk = String(
          device.risk || "Low"
        ).toLowerCase();

        let severity = "Low";
        let score = 15;

        if (risk === "critical") {
          severity = "Critical";
          score = 95;
        } else if (risk === "high") {
          severity = "High";
          score = 78;
        } else if (risk === "medium") {
          severity = "Medium";
          score = 48;
        }

        const status =
          String(device.status || "").toLowerCase();

        let threatType = "Normal Device Activity";
        let reason =
          "No major security problem has been identified.";

        let recommendation =
          "Continue normal monitoring.";

        if (risk === "critical") {
          threatType = "Critical Device Risk";
          reason =
            "The device has a critical security risk level and requires immediate investigation.";
          recommendation =
            "Review the device, inspect traffic, and isolate it if suspicious behaviour continues.";
        } else if (risk === "high") {
          threatType = "Suspicious Network Behaviour";
          reason =
            "The device has a high security risk and may be generating unusual network activity.";
          recommendation =
            "Inspect network traffic, review recent activity, and verify the device identity.";
        } else if (risk === "medium") {
          threatType = "Potential Security Risk";
          reason =
            "The device has a medium risk level and should be monitored for unusual behaviour.";
          recommendation =
            "Continue monitoring and review firmware, configuration, and network activity.";
        }

        if (status === "offline") {
          threatType = "Device Offline";

          if (severity === "Low") {
            reason =
              "The device is currently offline and cannot be actively monitored.";
            recommendation =
              "Check the device connection and confirm whether the offline state is expected.";
          }
        }

        return {
          id: `threat-${device.id}`,
          deviceId: device.id,
          deviceName:
            device.name || "Unknown Device",
          ip:
            device.ip || "Unknown",
          mac:
            device.mac || "Unknown",
          type:
            device.type || "Unknown",
          category:
            device.category || "Unknown",
          manufacturer:
            device.manufacturer || "Unknown",
          status:
            device.status || "Unknown",
          severity,
          score,
          threatType,
          reason,
          recommendation,
          lastSeen:
            device.lastSeen || null,
        };
      })
      .filter((threat) => {
        if (filter !== "All") {
          if (threat.severity !== filter) {
            return false;
          }
        }

        const value =
          search.toLowerCase().trim();

        if (!value) {
          return true;
        }

        return `${threat.deviceName} ${threat.ip} ${threat.type} ${threat.threatType}`
          .toLowerCase()
          .includes(value);
      });
  }, [devices, filter, search]);


  // ----------------------------------------------------------
  // Counts
  // ----------------------------------------------------------

  const allThreats = useMemo(() => {
    return devices.map((device) => {
      const risk = String(
        device.risk || "Low"
      ).toLowerCase();

      if (risk === "critical") {
        return {
          severity: "Critical",
          score: 95,
        };
      }

      if (risk === "high") {
        return {
          severity: "High",
          score: 78,
        };
      }

      if (risk === "medium") {
        return {
          severity: "Medium",
          score: 48,
        };
      }

      return {
        severity: "Low",
        score: 15,
      };
    });
  }, [devices]);


  const critical =
    allThreats.filter(
      (t) => t.severity === "Critical"
    ).length;

  const high =
    allThreats.filter(
      (t) => t.severity === "High"
    ).length;

  const medium =
    allThreats.filter(
      (t) => t.severity === "Medium"
    ).length;

  const low =
    allThreats.filter(
      (t) => t.severity === "Low"
    ).length;

  const activeThreats =
    critical + high + medium;


  // ----------------------------------------------------------
  // Highest threat
  // ----------------------------------------------------------

  const highestThreat = useMemo(() => {
    return [...allThreats].sort(
      (a, b) => b.score - a.score
    )[0];
  }, [allThreats]);


  return (
    <div>

      {/* =====================================================
          HEADER
          ===================================================== */}

      <div className="page-head">

        <div>

          <h1>
            🚨 Threat Center
          </h1>

          <p>
            Identify IoT security threats, affected
            devices and recommended actions.
          </p>

        </div>

      </div>


      {/* =====================================================
          THREAT SUMMARY
          ===================================================== */}

      <div className="stats-grid">

        <ThreatStat
          title="Critical"
          value={critical}
          icon="🔴"
        />

        <ThreatStat
          title="High"
          value={high}
          icon="🟠"
        />

        <ThreatStat
          title="Medium"
          value={medium}
          icon="🟡"
        />

        <ThreatStat
          title="Low"
          value={low}
          icon="🟢"
        />

        <ThreatStat
          title="Affected Devices"
          value={activeThreats}
          icon="📱"
        />

        <ThreatStat
          title="Total Devices"
          value={devices.length}
          icon="📡"
        />

      </div>


      {/* =====================================================
          BIGGEST THREAT
          ===================================================== */}

      <div
        className="card"
        style={{
          marginTop: 18,
          border:
            "1px solid rgba(255,95,109,0.25)",
        }}
      >

        <div className="card-head">

          <div>

            <h2 className="card-title">
              <ShieldAlert size={22} />
              Current Threat Situation
            </h2>

            <p>
              The highest-risk condition currently
              detected in your IoT device inventory.
            </p>

          </div>

          <div
            style={{
              fontSize: 30,
            }}
          >
            {highestThreat?.severity ===
            "Critical"
              ? "🔴"
              : highestThreat?.severity ===
                "High"
              ? "🟠"
              : highestThreat?.severity ===
                "Medium"
              ? "🟡"
              : "🟢"}
          </div>

        </div>


        {highestThreat &&
        highestThreat.score >= 40 ? (

          <div
            style={{
              padding: 18,
              borderRadius: 14,
              background:
                "rgba(255,95,109,0.08)",
            }}
          >

            <strong>
              {highestThreat.severity} security
              condition detected
            </strong>

            <p>
              {critical > 0
                ? `${critical} device(s) require immediate attention.`
                : high > 0
                ? `${high} device(s) have high security risk.`
                : `${medium} device(s) require monitoring.`}
            </p>

          </div>

        ) : (

          <div
            style={{
              padding: 18,
              borderRadius: 14,
              background:
                "rgba(66,217,160,0.08)",
            }}
          >

            <strong>
              ✅ No high-risk threats detected
            </strong>

            <p>
              Your currently stored devices are
              showing low security risk.
            </p>

          </div>

        )}

      </div>


      {/* =====================================================
          SEARCH + FILTER
          ===================================================== */}

      <div className="card">

        <div
          style={{
            display: "flex",
            gap: 10,
            flexWrap: "wrap",
            alignItems: "center",
          }}
        >

          <div
            style={{
              flex: 1,
              minWidth: 220,
              position: "relative",
            }}
          >

            <Search
              size={17}
              style={{
                position: "absolute",
                left: 12,
                top: 12,
                opacity: 0.6,
              }}
            />

            <input
              className="compact-input"
              style={{
                width: "100%",
                paddingLeft: 38,
              }}
              placeholder="Search device, IP or threat..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
            />

          </div>

          {[
            "All",
            "Critical",
            "High",
            "Medium",
            "Low",
          ].map((item) => (

            <button
              key={item}
              className={`btn ${
                filter === item
                  ? "primary"
                  : "secondary"
              }`}
              onClick={() =>
                setFilter(item)
              }
            >
              {item}
            </button>

          ))}

        </div>

      </div>


      {/* =====================================================
          MAIN THREAT TABLE
          ===================================================== */}

      <div className="card">

        <div className="card-head">

          <div>

            <h2 className="card-title">
              🛡️ Detected IoT Threats
            </h2>

            <p>
              Every entry is connected directly to
              a device in your IoT Guardian inventory.
            </p>

          </div>

          <span>
            {threats.length} result(s)
          </span>

        </div>


        {threats.length === 0 ? (

          <div
            className="empty-state"
            style={{
              padding: 40,
              textAlign: "center",
            }}
          >

            <CheckCircle
              size={42}
            />

            <h3>
              No threats found
            </h3>

            <p>
              No devices match the selected
              threat filter.
            </p>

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
                borderCollapse: "collapse",
                minWidth: 900,
              }}
            >

              <thead>

                <tr
                  style={{
                    textAlign: "left",
                    borderBottom:
                      "1px solid #1b2d3f",
                  }}
                >

                  <th>Threat</th>
                  <th>Device</th>
                  <th>IP Address</th>
                  <th>Severity</th>
                  <th>Risk Score</th>
                  <th>Status</th>
                  <th>Details</th>

                </tr>

              </thead>


              <tbody>

                {threats.map((threat) => {

                  const open =
                    openThreat === threat.id;

                  return (
                    <>

                      <tr
                        key={threat.id}
                        style={{
                          borderBottom:
                            "1px solid #1b2d3f",
                        }}
                      >

                        <td
                          style={{
                            padding: 15,
                          }}
                        >

                          <div
                            style={{
                              display: "flex",
                              gap: 10,
                              alignItems:
                                "center",
                            }}
                          >

                            <ThreatIcon
                              severity={
                                threat.severity
                              }
                            />

                            <div>

                              <strong>
                                {threat.threatType}
                              </strong>

                              <small
                                style={{
                                  display:
                                    "block",
                                  opacity: 0.65,
                                  marginTop: 3,
                                }}
                              >
                                {threat.type}
                              </small>

                            </div>

                          </div>

                        </td>


                        <td>

                          <strong>
                            {threat.deviceName}
                          </strong>

                          <small
                            style={{
                              display:
                                "block",
                              opacity: 0.65,
                            }}
                          >
                            {threat.manufacturer}
                          </small>

                        </td>


                        <td>
                          {threat.ip}
                        </td>


                        <td>

                          <SeverityBadge
                            severity={
                              threat.severity
                            }
                          />

                        </td>


                        <td>

                          <strong>
                            {threat.score}%
                          </strong>

                        </td>


                        <td>
                          {String(
                            threat.status
                          ).toLowerCase() ===
                          "online"
                            ? "🟢 Online"
                            : "⚪ Offline"}
                        </td>


                        <td>

                          <button
                            className="btn secondary small"
                            onClick={() =>
                              setOpenThreat(
                                open
                                  ? null
                                  : threat.id
                              )
                            }
                          >

                            {open
                              ? "Hide"
                              : "View"}

                            {open ? (
                              <ChevronUp
                                size={14}
                              />
                            ) : (
                              <ChevronDown
                                size={14}
                              />
                            )}

                          </button>

                        </td>

                      </tr>


                      {open && (

                        <tr
                          key={`${threat.id}-details`}
                        >

                          <td
                            colSpan={7}
                            style={{
                              padding: 18,
                            }}
                          >

                            <div
                              style={{
                                display: "grid",
                                gridTemplateColumns:
                                  "repeat(auto-fit, minmax(220px, 1fr))",
                                gap: 12,
                              }}
                            >

                              <ThreatDetail
                                icon={<Activity size={18} />}
                                title="Why is this a threat?"
                                text={threat.reason}
                              />

                              <ThreatDetail
                                icon={<Smartphone size={18} />}
                                title="Affected device"
                                text={`${threat.deviceName} • ${threat.type}`}
                              />

                              <ThreatDetail
                                icon={<Wifi size={18} />}
                                title="Network identity"
                                text={`${threat.ip} • ${threat.mac}`}
                              />

                              <ThreatDetail
                                icon={<Lock size={18} />}
                                title="Recommended action"
                                text={threat.recommendation}
                              />

                            </div>


                            <div
                              className="actions"
                              style={{
                                marginTop: 15,
                              }}
                            >

                              <button
                                className="btn primary"
                                onClick={() =>
                                  window.location.href =
                                    "/alerts"
                                }
                              >
                                <Eye size={15} />
                                View Security Alert
                              </button>

                              <button
                                className="btn secondary"
                                onClick={() =>
                                  window.location.href =
                                    "/devices"
                                }
                              >
                                Open Device
                              </button>

                            </div>

                          </td>

                        </tr>

                      )}

                    </>
                  );
                })}

              </tbody>

            </table>

          </div>

        )}

      </div>


      {/* =====================================================
          THREAT DISTRIBUTION
          ===================================================== */}

      <div className="card">

        <h2 className="card-title">
          📊 Threat Distribution
        </h2>

        <ThreatDistribution
          title="Critical"
          value={critical}
          total={Math.max(devices.length, 1)}
          color="#ff5f6d"
        />

        <ThreatDistribution
          title="High"
          value={high}
          total={Math.max(devices.length, 1)}
          color="#ff8c5a"
        />

        <ThreatDistribution
          title="Medium"
          value={medium}
          total={Math.max(devices.length, 1)}
          color="#ffd05c"
        />

        <ThreatDistribution
          title="Low"
          value={low}
          total={Math.max(devices.length, 1)}
          color="#42d9a0"
        />

      </div>


      {/* =====================================================
          WHAT TO DO
          ===================================================== */}

      <div className="card">

        <h2 className="card-title">
          💡 Threat Response Recommendations
        </h2>

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(230px, 1fr))",
            gap: 14,
          }}
        >

          <Recommendation
            icon="🔴"
            title="Critical"
            text="Investigate immediately and isolate the device if the behaviour is confirmed malicious."
          />

          <Recommendation
            icon="🟠"
            title="High"
            text="Review traffic, device identity, firmware and recent network activity."
          />

          <Recommendation
            icon="🟡"
            title="Medium"
            text="Continue monitoring and check the device configuration."
          />

          <Recommendation
            icon="🟢"
            title="Low"
            text="No immediate action is required. Continue normal monitoring."
          />

        </div>

      </div>

    </div>
  );
}


// ============================================================
// COMPONENTS
// ============================================================

function ThreatStat({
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
          Current devices
        </small>

      </div>

    </div>
  );
}


function ThreatIcon({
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
      size={22}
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
        display: "inline-flex",
        alignItems: "center",
        padding: "5px 9px",
        borderRadius: 20,
        fontSize: 11,
        fontWeight: 700,
        background:
          severity === "Critical"
            ? "rgba(255,95,109,0.14)"
            : severity === "High"
            ? "rgba(255,140,90,0.14)"
            : severity === "Medium"
            ? "rgba(255,208,92,0.14)"
            : "rgba(66,217,160,0.14)",
      }}
    >
      {severity}
    </span>
  );
}


function ThreatDetail({
  icon,
  title,
  text,
}) {
  return (
    <div
      style={{
        padding: 14,
        borderRadius: 12,
        background:
          "rgba(255,255,255,0.035)",
      }}
    >

      <div
        style={{
          display: "flex",
          gap: 8,
          alignItems: "center",
          marginBottom: 7,
        }}
      >

        {icon}

        <strong>
          {title}
        </strong>

      </div>

      <p
        style={{
          margin: 0,
          lineHeight: 1.5,
        }}
      >
        {text}
      </p>

    </div>
  );
}


function ThreatDistribution({
  title,
  value,
  total,
  color,
}) {
  const percentage =
    Math.min(
      100,
      Math.max(
        0,
        (value / total) * 100
      )
    );

  return (
    <div
      style={{
        marginBottom: 15,
      }}
    >

      <div
        style={{
          display: "flex",
          justifyContent:
            "space-between",
          marginBottom: 6,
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
          height: 9,
          background: "#172b3c",
          borderRadius: 20,
          overflow: "hidden",
        }}
      >

        <div
          style={{
            width: `${percentage}%`,
            height: "100%",
            background: color,
            borderRadius: 20,
          }}
        />

      </div>

    </div>
  );
}


function Recommendation({
  icon,
  title,
  text,
}) {
  return (
    <div
      style={{
        padding: 17,
        borderRadius: 14,
        background:
          "rgba(255,255,255,0.035)",
        border:
          "1px solid rgba(255,255,255,0.06)",
      }}
    >

      <div
        style={{
          fontSize: 25,
          marginBottom: 7,
        }}
      >
        {icon}
      </div>

      <strong>
        {title}
      </strong>

      <p
        style={{
          lineHeight: 1.5,
          marginBottom: 0,
        }}
      >
        {text}
      </p>

    </div>
  );
}