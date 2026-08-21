import {
  useEffect,
  useState,
} from "react";

import {
  Router,
  Wifi,
  WifiOff,
  Shield,
} from "lucide-react";

import {
  getDevices,
} from "../utils/deviceStore";


export default function Topology() {
  const [
    devices,
    setDevices,
  ] = useState(
    () => getDevices()
  );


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


  const online =
    devices.filter(
      (device) =>
        String(
          device.status
        ).toLowerCase() ===
        "online"
    );

  const offline =
    devices.filter(
      (device) =>
        String(
          device.status
        ).toLowerCase() ===
        "offline"
    );


  return (
    <div>

      <div className="page-header">

        <div>

          <h1>
            🌐 Network Topology
          </h1>

          <p>
            Live network map based on
            Device Management.
          </p>

        </div>

      </div>


      {/* ROUTER */}

      <div className="card">

        <div
          style={{
            display:
              "flex",
            flexDirection:
              "column",
            alignItems:
              "center",
          }}
        >

          <div
            style={{
              width:
                "100px",
              height:
                "100px",
              borderRadius:
                "50%",
              border:
                "2px solid #4f9cff",
              display:
                "flex",
              flexDirection:
                "column",
              alignItems:
                "center",
              justifyContent:
                "center",
              background:
                "#111c26",
            }}
          >

            <Router
              size={30}
            />

            <strong>
              Router
            </strong>

          </div>


          <div
            style={{
              width:
                "2px",
              height:
                "35px",
              background:
                "#4f9cff",
            }}
          />

        </div>


        {/* ONLINE DEVICES */}

        <div
          style={{
            display:
              "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(190px, 1fr))",
            gap:
              "15px",
          }}
        >

          {online.map(
            (device) => (

              <DeviceNode
                key={
                  device.id
                }
                device={
                  device
                }
                online
              />

            )
          )}

        </div>


        {/* OFFLINE */}

        {offline.length >
          0 && (

          <>

            <h3
              style={{
                marginTop:
                  "30px",
              }}
            >
              Offline Devices
            </h3>

            <div
              style={{
                display:
                  "grid",
                gridTemplateColumns:
                  "repeat(auto-fit, minmax(190px, 1fr))",
                gap:
                  "15px",
              }}
            >

              {offline.map(
                (device) => (

                  <DeviceNode
                    key={
                      device.id
                    }
                    device={
                      device
                    }
                    online={
                      false
                    }
                  />

                )
              )}

            </div>

          </>

        )}

      </div>


      {/* SUMMARY */}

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
            Online
          </div>

          <div className="stat-value">
            {online.length}
          </div>

        </div>

        <div className="stat-card">

          <div className="stat-label">
            Offline
          </div>

          <div className="stat-value">
            {offline.length}
          </div>

        </div>

      </div>

    </div>
  );
}


/* =========================================================
   DEVICE NODE
   ========================================================= */

function DeviceNode({
  device,
  online,
}) {
  return (

    <div
      style={{
        padding:
          "18px",
        border:
          `1px solid ${
            online
              ? "#2d5960"
              : "#3a4048"
          }`,
        borderRadius:
          "10px",
        background:
          "#101820",
      }}
    >

      <div
        style={{
          display:
            "flex",
          alignItems:
            "center",
          justifyContent:
            "space-between",
        }}
      >

        {online ? (
          <Wifi
            size={22}
          />
        ) : (
          <WifiOff
            size={22}
          />
        )}

        <span
          style={{
            fontSize:
              "10px",
            fontWeight:
              "bold",
          }}
        >
          {online
            ? "ONLINE"
            : "OFFLINE"}
        </span>

      </div>


      <h3>
        {device.name}
      </h3>

      <p>
        {device.type}
      </p>


      <div
        style={{
          fontSize:
            "10px",
          lineHeight:
            "1.8",
          color:
            "#8493a2",
        }}
      >

        <div>
          IP:{" "}
          <strong>
            {device.ip}
          </strong>
        </div>

        <div>
          MAC:{" "}
          <strong>
            {device.mac}
          </strong>
        </div>

        <div>
          Manufacturer:{" "}
          <strong>
            {device.manufacturer ||
              "Unknown"}
          </strong>
        </div>

      </div>


      <div
        style={{
          marginTop:
            "10px",
          display:
            "flex",
          gap:
            "5px",
          alignItems:
            "center",
        }}
      >

        <Shield
          size={13}
        />

        Risk:{" "}

        <strong>
          {device.risk ||
            "Low"}
        </strong>

      </div>

    </div>
  );
}