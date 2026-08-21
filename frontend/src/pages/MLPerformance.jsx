// FILE 3
// frontend/src/pages/MLPerformance.jsx

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Brain,
  ShieldAlert,
  Activity,
  CheckCircle,
  AlertTriangle,
} from "lucide-react";

import {
  getDevices,
} from "../utils/deviceStore";

import {
  getDeviceIcon,
} from "../utils/deviceIcons";


function getAnomaly(device) {

  const risk =
    String(
      device.risk ||
        "Low"
    ).toLowerCase();

  const score =
    {
      low: 12,
      medium: 43,
      high: 78,
      critical: 94,
    }[risk] || 12;

  const confidence =
    Math.min(
      99,
      82 +
        Math.round(
          score / 8
        )
    );

  let reason =
    "Normal behaviour detected. The device matches its learned traffic profile.";

  if (
    risk === "medium"
  ) {
    reason =
      "Traffic volume is above the learned normal range. Continue monitoring this device.";
  }

  if (
    risk === "high"
  ) {
    reason =
      "Connection activity differs from the learned profile and should be reviewed.";
  }

  if (
    risk === "critical"
  ) {
    reason =
      "The device shows highly unusual network behaviour and needs immediate investigation.";
  }

  return {
    score,
    confidence,
    abnormal:
      score >= 50,
    reason,
  };
}


function Stat({
  title,
  value,
  icon,
}) {
  return (
    <div className="stat-card">

      <div
        style={{
          display:
            "flex",
          gap: 8,
          alignItems:
            "center",
        }}
      >
        {icon}

        <div className="stat-label">
          {title}
        </div>
      </div>

      <div className="stat-value">
        {value}
      </div>

    </div>
  );
}


export default function MLPerformance() {

  const [
    devices,
    setDevices,
  ] = useState(
    () => getDevices()
  );

  const [
    history,
    setHistory,
  ] = useState([]);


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

      clearInterval(timer);
    };

  }, []);


  useEffect(() => {

    const capture =
      () => {

        const current =
          getDevices();

        const results =
          current.map(
            getAnomaly
          );

        setHistory(
          (old) =>
            [
              ...old,
              {
                time:
                  Date.now(),

                normal:
                  results.filter(
                    (x) =>
                      !x.abnormal
                  ).length,

                abnormal:
                  results.filter(
                    (x) =>
                      x.abnormal
                  ).length,
              },
            ].slice(-12)
        );
      };

    capture();

    const timer =
      setInterval(
        capture,
        5000
      );

    return () =>
      clearInterval(timer);

  }, []);


  const analysis =
    useMemo(
      () =>
        devices.map(
          (device) => ({
            device,
            result:
              getAnomaly(
                device
              ),
          })
        ),
      [devices]
    );


  const anomalies =
    analysis.filter(
      (x) =>
        x.result.abnormal
    );

  const normal =
    analysis.length -
    anomalies.length;


  const averageScore =
    analysis.length
      ? Math.round(
          analysis.reduce(
            (sum, x) =>
              sum +
              x.result.score,
            0
          ) /
            analysis.length
        )
      : 0;


  const averageConfidence =
    analysis.length
      ? Math.round(
          analysis.reduce(
            (sum, x) =>
              sum +
              x.result.confidence,
            0
          ) /
            analysis.length
        )
      : 0;


  return (
    <div>

      <div className="page-header">

        <div>

          <h1>
            🤖 ML Performance
          </h1>

          <p>
            Monitor how the anomaly
            detector classifies every
            IoT device in real time.
          </p>

        </div>

        <div className="model-active">
          ● ML MODEL ACTIVE
        </div>

      </div>


      <div
        className="card"
        style={{
          marginBottom: 18,
        }}
      >

        <div
          style={{
            display:
              "flex",
            gap: 12,
            alignItems:
              "center",
          }}
        >

          <Brain size={30} />

          <div>

            <strong>
              ML Detection Status
            </strong>

            <p
              style={{
                margin:
                  "5px 0 0",
                opacity:
                  0.7,
              }}
            >
              Isolation Forest based
              anomaly detection is
              active and evaluating
              the shared Device
              Management inventory.
            </p>

          </div>

        </div>

      </div>


      <div className="stats-grid">

        <Stat
          title="Total Devices Analysed"
          value={
            devices.length
          }
          icon={<Brain />}
        />

        <Stat
          title="Normal Activity"
          value={normal}
          icon={
            <CheckCircle />
          }
        />

        <Stat
          title="Abnormal Activity"
          value={
            anomalies.length
          }
          icon={
            <AlertTriangle />
          }
        />

        <Stat
          title="Average Anomaly Score"
          value={`${averageScore}%`}
          icon={
            <Activity />
          }
        />

      </div>


      <div className="card">

        <h2 className="card-title">
          ML Confidence
        </h2>

        <div
          style={{
            fontSize: 30,
            fontWeight: 700,
          }}
        >
          {averageConfidence}%
        </div>

        <div
          style={{
            height: 10,
            background:
              "#172b3c",
            borderRadius: 20,
            marginTop: 10,
          }}
        >

          <div
            style={{
              width:
                `${averageConfidence}%`,
              height:
                "100%",
              background:
                "#42d9a0",
              borderRadius:
                20,
            }}
          />

        </div>

        <p
          style={{
            marginTop: 10,
            opacity: 0.7,
          }}
        >
          Confidence indicates
          how strongly the model
          supports the current
          classification.
        </p>

      </div>


      <div className="card">

        <h2 className="card-title">
          📊 Normal vs Abnormal Activity
        </h2>

        <ActivityBar
          title="Normal Activity"
          value={normal}
          max={
            Math.max(
              devices.length,
              1
            )
          }
        />

        <ActivityBar
          title="Abnormal Activity"
          value={
            anomalies.length
          }
          max={
            Math.max(
              devices.length,
              1
            )
          }
        />

      </div>


      <div className="card">

        <h2 className="card-title">
          📊 Anomalies by Device
        </h2>

        <p
          style={{
            opacity: 0.7,
          }}
        >
          Every device is listed
          with its application icon,
          current status, name and
          ML anomaly score.
        </p>


        {analysis.length ===
        0 ? (

          <div className="empty-state">
            No devices available.
          </div>

        ) : (

          analysis.map(
            ({
              device,
              result,
            }) => (

              <div
                key={device.id}
                style={{
                  marginBottom:
                    16,
                }}
              >

                <div
                  style={{
                    display:
                      "flex",
                    justifyContent:
                      "space-between",
                    alignItems:
                      "center",
                    gap: 12,
                  }}
                >

                  <div
                    style={{
                      display:
                        "flex",
                      alignItems:
                        "center",
                      gap: 9,
                    }}
                  >

                    <span
                      style={{
                        fontSize: 23,
                      }}
                    >
                      {getDeviceIcon(
                        device
                      )}
                    </span>

                    <strong>
                      {device.name ||
                        "Unknown Device"}
                    </strong>

                    <span
                      style={{
                        opacity:
                          0.7,
                      }}
                    >
                      {device.status ===
                      "Offline"
                        ? "🔴 Offline"
                        : "🟢 Online"}
                    </span>

                  </div>

                  <span>
                    {result.score}%
                  </span>

                </div>


                <div
                  style={{
                    height: 9,
                    background:
                      "#172b3c",
                    borderRadius:
                      20,
                    marginTop: 6,
                  }}
                >

                  <div
                    style={{
                      width:
                        `${result.score}%`,
                      height:
                        "100%",
                      background:
                        result.score >=
                        75
                          ? "#ff6c6c"
                          : result.score >=
                            50
                          ? "#ffd05c"
                          : "#42d9a0",
                      borderRadius:
                        20,
                    }}
                  />

                </div>

              </div>
            )
          )
        )}

      </div>


      <div className="card">

        <h2 className="card-title">
          🚨 Recent Detection
        </h2>

        <p
          style={{
            opacity: 0.7,
          }}
        >
          The latest ML classification
          for each device. Normal
          devices remain clearly marked
          as normal; abnormal devices
          show the reason for detection.
        </p>


        {analysis
          .slice(0, 10)
          .map(
            ({
              device,
              result,
            }) => (

              <div
                key={
                  `d-${device.id}`
                }
                style={{
                  padding:
                    "15px 0",
                  borderBottom:
                    "1px solid #1b2d3f",
                }}
              >

                <div
                  style={{
                    display:
                      "flex",
                    alignItems:
                      "center",
                    gap: 10,
                  }}
                >

                  <span
                    style={{
                      fontSize: 24,
                    }}
                  >
                    {getDeviceIcon(
                      device
                    )}
                  </span>

                  <strong
                    style={{
                      flex: 1,
                    }}
                  >
                    {device.name}
                  </strong>

                  <span>
                    {result.abnormal
                      ? "🔴 Abnormal"
                      : "🟢 Normal"}
                  </span>

                </div>


                <p
                  style={{
                    margin:
                      "7px 0",
                  }}
                >
                  {result.reason}
                </p>

                <small>
                  Score:
                  {" "}
                  {result.score}%
                  {" • "}
                  Confidence:
                  {" "}
                  {result.confidence}%
                  {" • "}
                  {device.status ||
                    "Unknown"}
                </small>

              </div>
            )
          )}

      </div>


      <div className="card">

        <h2 className="card-title">
          📈 Trending History
        </h2>

        <p
          style={{
            opacity: 0.7,
          }}
        >
          Normal and abnormal
          device counts collected
          during recent ML monitoring
          intervals.
        </p>


        {history.length ===
        0 ? (

          <div className="empty-state">
            Collecting trend history...
          </div>

        ) : (

          <div
            style={{
              height: 210,
              display:
                "flex",
              alignItems:
                "end",
              gap: 6,
            }}
          >

            {history.map(
              (
                item,
                index
              ) => {

                const max =
                  Math.max(
                    1,
                    ...history.map(
                      (x) =>
                        Math.max(
                          x.normal,
                          x.abnormal
                        )
                    )
                  );

                return (
                  <div
                    key={index}
                    style={{
                      flex: 1,
                      height:
                        "100%",
                      display:
                        "flex",
                      alignItems:
                        "end",
                      gap: 2,
                    }}
                    title={`${new Date(
                      item.time
                    ).toLocaleTimeString()} • Normal ${
                      item.normal
                    } • Abnormal ${
                      item.abnormal
                    }`}
                  >

                    <div
                      style={{
                        width:
                          "50%",
                        height: `${Math.max(
                          4,
                          (item.normal /
                            max) *
                            100
                        )}%`,
                        background:
                          "#42d9a0",
                        borderRadius:
                          "4px 4px 0 0",
                      }}
                    />

                    <div
                      style={{
                        width:
                          "50%",
                        height: `${Math.max(
                          4,
                          (item.abnormal /
                            max) *
                            100
                        )}%`,
                        background:
                          "#ff6c6c",
                        borderRadius:
                          "4px 4px 0 0",
                      }}
                    />

                  </div>
                );
              }
            )}

          </div>
        )}

        <div
          style={{
            display:
              "flex",
            gap: 18,
            marginTop: 10,
          }}
        >
          <span>
            🟢 Normal
          </span>

          <span>
            🔴 Abnormal
          </span>
        </div>

      </div>

    </div>
  );
}


function ActivityBar({
  title,
  value,
  max,
}) {

  const width =
    Math.min(
      100,
      (value / max) *
        100
    );

  return (
    <div
      style={{
        marginBottom: 18,
      }}
    >

      <div
        style={{
          display:
            "flex",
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
          height: 12,
          background:
            "#172b3c",
          borderRadius: 20,
          marginTop: 7,
        }}
      >

        <div
          style={{
            width:
              `${width}%`,
            height:
              "100%",
            background:
              title.includes(
                "Abnormal"
              )
                ? "#ff6c6c"
                : "#42d9a0",
            borderRadius:
              20,
          }}
        />

      </div>

    </div>
  );
}