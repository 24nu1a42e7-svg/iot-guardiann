import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  ShieldCheck,
  ShieldAlert,
  Wifi,
  WifiOff,
} from "lucide-react";

import {
  getDevices,
} from "../utils/deviceStore";


/* =========================================================
   PORT DATABASE
   ========================================================= */

function getPorts(device) {
  const name =
    `${device.name || ""} ${
      device.type || ""
    }`.toLowerCase();

  const ports = [
    {
      port: 80,
      protocol: "HTTP",
      purpose: "Web interface",
      risk: "Low",
    },

    {
      port: 443,
      protocol: "HTTPS",
      purpose: "Secure web",
      risk: "Low",
    },
  ];


  if (
    name.includes(
      "camera"
    )
  ) {
    ports.push({
      port: 554,
      protocol: "RTSP",
      purpose: "Video streaming",
      risk: "Medium",
    });
  }


  if (
    name.includes(
      "speaker"
    ) ||
    name.includes(
      "tv"
    )
  ) {
    ports.push({
      port: 8008,
      protocol: "TCP",
      purpose: "Device control",
      risk: "Medium",
    });
  }


  if (
    name.includes(
      "lock"
    ) ||
    name.includes(
      "door"
    )
  ) {
    ports.push({
      port: 8883,
      protocol: "MQTT",
      purpose: "IoT messaging",
      risk: "Medium",
    });
  }


  /*
   * High-risk devices are shown
   * with Telnet as a security finding.
   */

  const risk =
    String(
      device.risk ||
        "Low"
    ).toLowerCase();

  if (
    risk === "high" ||
    risk === "critical"
  ) {
    ports.push({
      port: 23,
      protocol: "Telnet",
      purpose: "Remote access",
      risk: "High",
    });
  }


  return ports;
}


/* =========================================================
   MAIN
   ========================================================= */

export default function PortMonitoring() {
  const [
    devices,
    setDevices,
  ] = useState(
    () => getDevices()
  );

  const [
    filter,
    setFilter,
  ] = useState("All");


  useEffect(() => {
    const refresh =
      () =>
        setDevices(
          getDevices()
        );

    window.addEventListener(
      "iot-devices-updated",
      refresh
    );

    return () =>
      window.removeEventListener(
        "iot-devices-updated",
        refresh
      );
  }, []);


  const rows =
    useMemo(() => {
      return devices.flatMap(
        (device) =>
          getPorts(
            device
          ).map(
            (port) => ({
              ...port,
              device,
            })
          )
      );
    }, [devices]);


  const filtered =
    rows.filter(
      (row) => {

        if (
          filter ===
          "All"
        ) {
          return true;
        }

        return (
          row.risk ===
          filter
        );
      }
    );


  const highRisk =
    rows.filter(
      (row) =>
        row.risk ===
        "High"
    ).length;


  const mediumRisk =
    rows.filter(
      (row) =>
        row.risk ===
        "Medium"
    ).length;


  return (
    <div>

      <div className="page-header">

        <div>

          <h1>
            🔌 Port Monitoring
          </h1>

          <p>
            Monitor ports for all devices
            in Device Management.
          </p>

        </div>

      </div>


      {/* SUMMARY */}

      <div className="stats-grid">

        <div className="stat-card">

          <div className="stat-label">
            Devices
          </div>

          <div className="stat-value">
            {devices.length}
          </div>

        </div>

        <div className="stat-card">

          <div className="stat-label">
            Monitored Ports
          </div>

          <div className="stat-value">
            {rows.length}
          </div>

        </div>

        <div className="stat-card">

          <div className="stat-label">
            Medium Risk
          </div>

          <div className="stat-value">
            {mediumRisk}
          </div>

        </div>

        <div className="stat-card">

          <div className="stat-label">
            High Risk
          </div>

          <div className="stat-value">
            {highRisk}
          </div>

        </div>

      </div>


      {/* FILTER */}

      <div className="card">

        <div
          style={{
            display:
              "flex",
            gap:
              "8px",
            marginBottom:
              "18px",
          }}
        >

          {[
            "All",
            "Low",
            "Medium",
            "High",
          ].map(
            (item) => (

              <button
                key={
                  item
                }
                onClick={() =>
                  setFilter(
                    item
                  )
                }
                style={{
                  padding:
                    "8px 15px",
                  border:
                    "1px solid #2b3845",
                  borderRadius:
                    "7px",
                  background:
                    filter ===
                    item
                      ? "#1d3447"
                      : "#101820",
                  color:
                    "#fff",
                  cursor:
                    "pointer",
                }}
              >
                {item}
              </button>

            )
          )}

        </div>


        {/* TABLE */}

        <div className="table-container">

          <table className="data-table">

            <thead>

              <tr>

                <th>
                  Device
                </th>

                <th>
                  IP
                </th>

                <th>
                  Port
                </th>

                <th>
                  Protocol
                </th>

                <th>
                  Purpose
                </th>

                <th>
                  Device Status
                </th>

                <th>
                  Risk
                </th>

              </tr>

            </thead>


            <tbody>

              {filtered.map(
                (
                  row,
                  index
                ) => {

                  const online =
                    String(
                      row.device
                        .status
                    ).toLowerCase() ===
                    "online";

                  const high =
                    row.risk ===
                    "High";

                  return (

                    <tr
                      key={`${row.device.id}-${row.port}-${index}`}
                    >

                      <td>
                        <strong>
                          {
                            row
                              .device
                              .name
                          }
                        </strong>

                      </td>

                      <td>
                        {
                          row
                            .device
                            .ip
                        }
                      </td>

                      <td>
                        <strong>
                          {
                            row.port
                          }
                        </strong>
                      </td>

                      <td>
                        {
                          row.protocol
                        }
                      </td>

                      <td>
                        {
                          row.purpose
                        }
                      </td>

                      <td>

                        {online ? (
                          <span>
                            <Wifi
                              size={
                                13
                              }
                            />{" "}
                            Online
                          </span>
                        ) : (
                          <span>
                            <WifiOff
                              size={
                                13
                              }
                            />{" "}
                            Offline
                          </span>
                        )}

                      </td>

                      <td>

                        {high ? (
                          <span
                            style={{
                              color:
                                "#ff5f6d",
                              fontWeight:
                                "700",
                            }}
                          >
                            <ShieldAlert
                              size={
                                14
                              }
                            />{" "}
                            High
                          </span>
                        ) : (
                          <span>
                            <ShieldCheck
                              size={
                                14
                              }
                            />{" "}
                            {
                              row.risk
                            }
                          </span>
                        )}

                      </td>

                    </tr>

                  );
                }
              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  );
}