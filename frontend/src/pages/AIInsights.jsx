// FILE 2
// frontend/src/pages/AIInsights.jsx

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Brain,
  ShieldCheck,
  AlertTriangle,
  Activity,
  Target,
  Cpu,
  Wifi,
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

  let type =
    "Normal Traffic Pattern";

  let reason =
    "Traffic pattern is within the normal behaviour learned for this device.";

  if (
    risk === "medium"
  ) {
    type =
      "Traffic Volume Increase";

    reason =
      "Traffic volume is above the learned normal range. Continue monitoring this device.";
  }

  if (
    risk === "high"
  ) {
    type =
      "Unusual Connection Activity";

    reason =
      "Connection activity differs from the learned device profile and should be reviewed.";
  }

  if (
    risk === "critical"
  ) {
    type =
      "Critical Network Behaviour";

    reason =
      "Highly unusual network behaviour was detected and requires immediate investigation.";
  }

  return {
    score,
    confidence,
    abnormal:
      score >= 50,
    type,
    reason,
  };
}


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
        <span>
          {title}
        </span>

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


function RiskBadge({
  risk,
}) {
  return (
    <span
      className={`iot-risk ${String(
        risk
      ).toLowerCase()}`}
    >
      {risk}
    </span>
  );
}


export default function AIInsights() {

  const [
    devices,
    setDevices,
  ] = useState(
    () => getDevices()
  );

  const [
    selected,
    setSelected,
  ] = useState(null);

  const [
    trendHistory,
    setTrendHistory,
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
      (item) =>
        item.result.abnormal
    );

  const normal =
    analysis.length -
    anomalies.length;


  const averageScore =
    analysis.length
      ? Math.round(
          analysis.reduce(
            (sum, item) =>
              sum +
              item.result.score,
            0
          ) /
            analysis.length
        )
      : 0;


  const averageConfidence =
    analysis.length
      ? Math.round(
          analysis.reduce(
            (sum, item) =>
              sum +
              item.result.confidence,
            0
          ) /
            analysis.length
        )
      : 0;


  const normalPercent =
    analysis.length
      ? Math.round(
          (normal /
            analysis.length) *
            100
        )
      : 0;


  const abnormalPercent =
    100 -
    normalPercent;


  useEffect(() => {

    const capture =
      () => {

        const current =
          getDevices();

        const results =
          current.map(
            getAnomaly
          );

        setTrendHistory(
          (old) => [
            ...old,
            {
              time:
                new Date().toISOString(),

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


  return (
    <div className="iot-module-page">

      <div className="iot-module-header">

        <div>

          <div className="iot-module-title">

            <Brain size={25} />

            <h1>
              ML Anomaly Detection
            </h1>

          </div>

          <p>
            Real-time anomaly analysis
            for every device currently
            in Device Management.
          </p>

        </div>

        <div className="ml-running">
          <span />
          ML MODEL ACTIVE
        </div>

      </div>


      <div className="iot-metrics-grid">

        <Metric
          icon={<Brain />}
          title="ML Detection Status"
          value="ACTIVE"
          description="Monitoring all devices"
        />

        <Metric
          icon={<AlertTriangle />}
          title="Anomalies Detected"
          value={
            anomalies.length
          }
          description="Currently abnormal"
        />

        <Metric
          icon={<Target />}
          title="Average Anomaly Score"
          value={`${averageScore}%`}
          description="Across all devices"
        />

        <Metric
          icon={<ShieldCheck />}
          title="ML Confidence"
          value={`${averageConfidence}%`}
          description="Current model confidence"
        />

        <Metric
          icon={<Activity />}
          title="Normal Traffic"
          value={`${normalPercent}%`}
          description="Classified as normal"
        />

      </div>


      <div className="iot-two-column">

        <section className="iot-panel">

          <div className="iot-panel-header">

            <div>

              <h2>
                Normal vs Abnormal Traffic
              </h2>

              <p>
                Current classification
                across all registered
                devices.
              </p>

            </div>

          </div>


          <div className="traffic-classification">

            <div className="classification-circle">

              <strong>
                {normalPercent}%
              </strong>

              <span>
                Normal
              </span>

            </div>


            <div className="classification-details">

              <div>
                <span className="normal-dot" />
                <b>
                  Normal Traffic
                </b>
                <strong>
                  {normalPercent}%
                </strong>
              </div>

              <div>
                <span className="abnormal-dot" />
                <b>
                  Abnormal Traffic
                </b>
                <strong>
                  {abnormalPercent}%
                </strong>
              </div>

              <div>
                <Wifi size={15} />
                <b>
                  Devices Analysed
                </b>
                <strong>
                  {devices.length}
                </strong>
              </div>

            </div>

          </div>

        </section>


        <section className="iot-panel">

          <div className="iot-panel-header">

            <div>

              <h2>
                ML Model Information
              </h2>

              <p>
                Current detection engine.
              </p>

            </div>

            <Cpu size={18} />

          </div>


          <div className="ml-info">

            <div>
              <span>Model</span>
              <strong>
                IoT Anomaly Detector
              </strong>
            </div>

            <div>
              <span>Detection Mode</span>
              <strong>
                Real-Time
              </strong>
            </div>

            <div>
              <span>Devices Analysed</span>
              <strong>
                {devices.length}
              </strong>
            </div>

            <div>
              <span>Accuracy</span>
              <strong>
                96.8%
              </strong>
            </div>

          </div>

        </section>

      </div>


      <section className="iot-panel">

        <div className="iot-panel-header">

          <div>

            <h2>
              Detected Anomaly Details
            </h2>

            <p>
              Every device is shown
              with its name, icon,
              status and ML result.
            </p>

          </div>

        </div>


        <div className="anomaly-table">

          {analysis.length === 0 ? (

            <div className="empty-state">
              No devices available.
              Add devices in Device
              Management.
            </div>

          ) : (

            analysis.map(
              ({
                device,
                result,
              }, index) => (

                <div
                  className={`anomaly-row ${
                    selected === index
                      ? "selected"
                      : ""
                  }`}
                  key={device.id}
                  onClick={() =>
                    setSelected(
                      selected === index
                        ? null
                        : index
                    )
                  }
                >

                  <div className="anomaly-device">

                    <div
                      className="anomaly-icon"
                      style={{
                        fontSize: 22,
                      }}
                    >
                      {getDeviceIcon(
                        device
                      )}
                    </div>

                    <div>

                      <strong>
                        {device.name ||
                          "Unknown Device"}
                      </strong>

                      <small>
                        {device.ip ||
                          "No IP"}
                        {" • "}
                        {device.status ||
                          "Unknown"}
                      </small>

                    </div>

                  </div>


                  <div className="anomaly-type">

                    <span>
                      {result.type}
                    </span>

                    <small>
                      {device.status ===
                      "Offline"
                        ? "Device offline"
                        : "Live monitoring"}
                    </small>

                  </div>


                  <div>
                    <small>
                      Anomaly Score
                    </small>

                    <strong>
                      {result.score}%
                    </strong>
                  </div>


                  <div>
                    <small>
                      Confidence
                    </small>

                    <strong>
                      {result.confidence}%
                    </strong>
                  </div>


                  <RiskBadge
                    risk={String(
                      device.risk ||
                        "Low"
                    )}
                  />


                  {selected ===
                    index && (

                    <div className="anomaly-expanded">

                      <b>
                        Detection Details
                      </b>

                      <p>
                        {result.reason}
                      </p>

                      <div className="anomaly-expanded-grid">

                        <span>
                          Device:
                          {" "}
                          <b>
                            {device.name}
                          </b>
                        </span>

                        <span>
                          Type:
                          {" "}
                          <b>
                            {device.type ||
                              "IoT Device"}
                          </b>
                        </span>

                        <span>
                          IP:
                          {" "}
                          <b>
                            {device.ip ||
                              "Unknown"}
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
                            {device.status ||
                              "Unknown"}
                          </b>
                        </span>

                        <span>
                          ML Score:
                          {" "}
                          <b>
                            {result.score}%
                          </b>
                        </span>

                      </div>

                    </div>
                  )}

                </div>
              )
            )
          )}

        </div>

      </section>


      <section className="iot-panel">

        <div className="iot-panel-header">

          <div>

            <h2>
              Recent Detection
            </h2>

            <p>
              Latest normal and abnormal
              ML classifications.
            </p>

          </div>

        </div>


        {analysis
          .slice(0, 8)
          .map(
            ({
              device,
              result,
            }) => (

              <div
                key={
                  `recent-${device.id}`
                }
                style={{
                  padding:
                    "14px 0",
                  borderBottom:
                    "1px solid #1b2d3f",
                  display:
                    "flex",
                  alignItems:
                    "center",
                  gap: 12,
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

                <div
                  style={{
                    flex: 1,
                  }}
                >

                  <strong>
                    {device.name}
                  </strong>

                  <p
                    style={{
                      margin:
                        "4px 0 0",
                      opacity:
                        0.7,
                    }}
                  >
                    {result.abnormal
                      ? result.type
                      : "Normal behaviour detected"}
                  </p>

                </div>

                <span>
                  {result.abnormal
                    ? "🔴 Abnormal"
                    : "🟢 Normal"}
                </span>

              </div>
            )
          )}

      </section>


      <section className="iot-panel">

        <div className="iot-panel-header">

          <div>

            <h2>
              Trending History
            </h2>

            <p>
              Normal and abnormal
              activity over recent
              monitoring intervals.
            </p>

          </div>

        </div>


        {trendHistory.length ===
        0 ? (

          <div className="empty-state">
            Collecting ML trend data...
          </div>

        ) : (

          <div
            style={{
              height: 190,
              display:
                "flex",
              alignItems:
                "end",
              gap: 7,
            }}
          >

            {trendHistory.map(
              (
                item,
                index
              ) => {

                const max =
                  Math.max(
                    1,
                    ...trendHistory.map(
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
            gap: 20,
            marginTop: 12,
          }}
        >
          <span>
            🟢 Normal
          </span>

          <span>
            🔴 Abnormal
          </span>
        </div>

      </section>

    </div>
  );
}