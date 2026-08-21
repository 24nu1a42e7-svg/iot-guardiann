import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  CheckCircle,
  AlertTriangle,
  Wifi,
  WifiOff,
} from "lucide-react";

import {
  getDevices,
} from "../utils/deviceStore";


export default function IPAnalysis() {
  const [
    devices,
    setDevices,
  ] = useState(
    () => getDevices()
  );

  const [
    search,
    setSearch,
  ] = useState("");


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


  const duplicateIPs =
    useMemo(() => {
      const map = {};

      devices.forEach(
        (device) => {
          if (!device.ip)
            return;

          map[device.ip] =
            (map[device.ip] ||
              0) + 1;
        }
      );

      return new Set(
        Object.keys(map).filter(
          (ip) =>
            map[ip] > 1
        )
      );
    }, [devices]);


  const duplicateMACs =
    useMemo(() => {
      const map = {};

      devices.forEach(
        (device) => {
          if (!device.mac)
            return;

          const mac =
            String(
              device.mac
            ).toUpperCase();

          map[mac] =
            (map[mac] || 0) +
            1;
        }
      );

      return new Set(
        Object.keys(map).filter(
          (mac) =>
            map[mac] > 1
        )
      );
    }, [devices]);


  const filtered =
    devices.filter(
      (device) => {
        const value =
          search
            .toLowerCase()
            .trim();

        if (!value)
          return true;

        return `
          ${device.name}
          ${device.ip}
          ${device.mac}
          ${device.manufacturer}
          ${device.type}
        `
          .toLowerCase()
          .includes(value);
      }
    );


  return (
    <div>

      <div className="page-header">

        <div>

          <h1>
            🔎 IP & MAC Analysis
          </h1>

          <p>
            Analyze the IP and MAC
            addresses of all registered
            IoT devices.
          </p>

        </div>

      </div>


      <div className="stats-grid">

        <div className="stat-card">

          <div className="stat-label">
            Total Devices
          </div>

          <div className="stat-value">
            {devices.length}
          </div>

        </div>

        <div className="stat-card">

          <div className="stat-label">
            IP Addresses
          </div>

          <div className="stat-value">
            {
              devices.filter(
                (d) => d.ip
              ).length
            }
          </div>

        </div>

        <div className="stat-card">

          <div className="stat-label">
            Duplicate IPs
          </div>

          <div className="stat-value">
            {duplicateIPs.size}
          </div>

        </div>

        <div className="stat-card">

          <div className="stat-label">
            Duplicate MACs
          </div>

          <div className="stat-value">
            {duplicateMACs.size}
          </div>

        </div>

      </div>


      <div className="card">

        <input
          value={search}
          onChange={(e) =>
            setSearch(
              e.target.value
            )
          }
          placeholder="Search device, IP, MAC or manufacturer..."
          style={{
            width:
              "100%",
            padding:
              "12px",
            border:
              "1px solid #2b3845",
            borderRadius:
              "8px",
            background:
              "#101820",
            color:
              "#fff",
            marginBottom:
              "18px",
          }}
        />


        <div className="table-container">

          <table className="data-table">

            <thead>

              <tr>

                <th>
                  Device
                </th>

                <th>
                  IP Address
                </th>

                <th>
                  MAC Address
                </th>

                <th>
                  Manufacturer
                </th>

                <th>
                  Status
                </th>

                <th>
                  Risk
                </th>

                <th>
                  Address Check
                </th>

              </tr>

            </thead>


            <tbody>

              {filtered.map(
                (device) => {

                  const duplicateIP =
                    duplicateIPs.has(
                      device.ip
                    );

                  const duplicateMAC =
                    duplicateMACs.has(
                      String(
                        device.mac
                      ).toUpperCase()
                    );

                  const online =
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

                      <td>
                        <strong>
                          {device.name}
                        </strong>

                        <small
                          style={{
                            display:
                              "block",
                          }}
                        >
                          {device.type}
                        </small>

                      </td>

                      <td>
                        {device.ip ||
                          "Not available"}

                        {duplicateIP && (
                          <div
                            style={{
                              color:
                                "#ffb35b",
                              fontSize:
                                "10px",
                            }}
                          >
                            Duplicate IP
                          </div>
                        )}

                      </td>

                      <td>
                        {device.mac ||
                          "Not available"}

                        {duplicateMAC && (
                          <div
                            style={{
                              color:
                                "#ffb35b",
                              fontSize:
                                "10px",
                            }}
                          >
                            Duplicate MAC
                          </div>
                        )}

                      </td>

                      <td>
                        {device.manufacturer ||
                          "Unknown"}
                      </td>

                      <td>

                        {online ? (
                          <span>
                            <Wifi
                              size={13}
                            />{" "}
                            Online
                          </span>
                        ) : (
                          <span>
                            <WifiOff
                              size={13}
                            />{" "}
                            Offline
                          </span>
                        )}

                      </td>

                      <td>
                        {device.risk ||
                          "Low"}
                      </td>

                      <td>

                        {!duplicateIP &&
                        !duplicateMAC ? (
                          <span>
                            <CheckCircle
                              size={14}
                            />{" "}
                            Valid
                          </span>
                        ) : (
                          <span
                            style={{
                              color:
                                "#ffb35b",
                            }}
                          >
                            <AlertTriangle
                              size={14}
                            />{" "}
                            Check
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