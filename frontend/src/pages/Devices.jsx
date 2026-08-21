import React, { useEffect, useMemo, useState } from "react";
import { X } from "lucide-react";
import { getDeviceIcon } from "../utils/deviceIcons";
import { addNotification } from "../services/notificationService";

import {
  getDevices,
  addDevice,
  removeDevice,
  generateIP,
  generateMAC,
} from "../utils/deviceStore";

/* =========================================================
   COMPLETE IOT DEVICE CATALOG
   ========================================================= */

const DEVICE_CATALOG = [
  {
    category: "Smart Home IoT Devices",
    icon: "🏠",
    devices: [
      ["📱", "Smartphone", "Controls IoT devices and receives notifications"],
      ["💻", "Smart Computer/Laptop", "Connects to and manages IoT systems"],
      ["📺", "Smart TV", "Connects to the internet and other devices"],
      ["🔊", "Smart Speaker", "Voice-controlled IoT device"],
      ["💡", "Smart Light Bulb", "Turns lights ON/OFF remotely"],
      ["🔌", "Smart Plug", "Controls normal electrical devices remotely"],
      ["🌡️", "Smart Thermostat", "Controls room temperature"],
      ["🚪", "Smart Door Lock", "Locks/unlocks doors electronically"],
      ["🔔", "Smart Doorbell", "Detects visitors and sends alerts"],
      ["📹", "Smart Security Camera", "Monitors home and sends video"],
      ["🚨", "Smart Alarm", "Detects security problems"],
      ["🪟", "Smart Window/Blind", "Automatically controls windows/blinds"],
      ["🧹", "Robot Vacuum", "Cleans automatically and can be controlled remotely"],
      ["🧊", "Smart Refrigerator", "Monitors food and refrigerator conditions"],
      ["🧺", "Smart Washing Machine", "Can be monitored and controlled remotely"],
      ["☕", "Smart Coffee Maker", "Automatically prepares coffee"],
      ["🔥", "Smart Oven", "Monitors and controls cooking"],
      ["💨", "Smart Air Purifier", "Measures and improves air quality"],
      ["🌀", "Smart Fan", "Controls fan speed and operation remotely"],
    ],
  },

  {
    category: "Smart Transportation IoT Devices",
    icon: "🚗",
    devices: [
      ["🚗", "Connected Car", "Sends and receives vehicle data"],
      ["🚌", "Smart Bus", "Tracks location and passenger information"],
      ["🚆", "Smart Train", "Uses sensors and connected systems"],
      ["🚲", "Smart Bicycle", "Tracks location, speed, and usage"],
      ["🛴", "Smart Scooter", "GPS tracking and remote monitoring"],
      ["📍", "GPS Tracker", "Tracks location"],
      ["🚦", "Smart Traffic Light", "Controls traffic based on traffic conditions"],
      ["🅿️", "Smart Parking Sensor", "Detects available parking spaces"],
    ],
  },

  {
    category: "Healthcare IoT Devices",
    icon: "🏥",
    devices: [
      ["⌚", "Smart Watch", "Tracks activity and health-related measurements"],
      ["❤️", "Heart Monitor", "Monitors heart-related data"],
      ["🌡️", "Smart Thermometer", "Measures temperature"],
      ["🩺", "Smart Blood Pressure Monitor", "Measures blood pressure"],
      ["🩸", "Smart Glucose Monitor", "Monitors glucose levels"],
      ["⚖️", "Smart Weighing Scale", "Measures weight and other body metrics"],
      ["🏥", "Connected Medical Equipment", "Sends medical data to healthcare systems"],
      ["🦾", "Smart Prosthetic/Assistive Device", "Uses sensors and electronics to assist users"],
    ],
  },

  {
    category: "Smart Agriculture IoT Devices",
    icon: "🌾",
    devices: [
      ["🌱", "Soil Sensor", "Measures soil conditions"],
      ["💧", "Water/Moisture Sensor", "Measures soil moisture"],
      ["🌡️", "Temperature Sensor", "Measures temperature"],
      ["💨", "Humidity Sensor", "Measures humidity"],
      ["☀️", "Light Sensor", "Measures sunlight"],
      ["🚿", "Smart Irrigation System", "Automatically controls watering"],
      ["🚜", "Smart Tractor", "Uses sensors and connected technology"],
      ["🐄", "Livestock Tracker", "Tracks animals"],
      ["📡", "Agriculture Gateway", "Collects sensor data"],
    ],
  },

  {
    category: "Industrial IoT (IIoT) Devices",
    icon: "🏭",
    devices: [
      ["⚙️", "Smart Machine", "Sends machine status/data"],
      ["🔧", "Industrial Sensor", "Measures machine conditions"],
      ["📡", "IoT Gateway", "Connects sensors to the network/cloud"],
      ["🖥️", "Industrial Computer", "Processes industrial data"],
      ["🤖", "Industrial Robot", "Performs automated manufacturing tasks"],
      ["🌡️", "Temperature Sensor", "Monitors machine temperature"],
      ["📊", "Energy Meter", "Measures energy consumption"],
      ["⚡", "Smart Power Meter", "Measures electrical usage"],
      ["🚨", "Industrial Alarm", "Detects dangerous conditions"],
      ["🏗️", "Connected Equipment", "Sends operational information"],
    ],
  },

  {
    category: "Smart City IoT Devices",
    icon: "🌆",
    devices: [
      ["💡", "Smart Street Light", "Automatically controls street lighting"],
      ["🗑️", "Smart Waste Bin", "Detects how full a bin is"],
      ["🚦", "Smart Traffic System", "Monitors and manages traffic"],
      ["🅿️", "Smart Parking System", "Finds available parking"],
      ["🌫️", "Air Quality Sensor", "Measures pollution"],
      ["🌊", "Water Level Sensor", "Monitors water levels"],
      ["🚨", "Emergency Sensor", "Detects emergencies"],
      ["📷", "City Surveillance Camera", "Monitors public areas"],
      ["🔋", "Smart Energy Meter", "Measures electricity consumption"],
      ["🚌", "Smart Public Transport", "Tracks buses/trains"],
    ],
  },

  {
    category: "IoT Security Devices",
    icon: "🔐",
    devices: [
      ["📷", "Security Camera", "Video monitoring"],
      ["🔔", "Smart Doorbell", "Visitor detection"],
      ["🔒", "Smart Lock", "Electronic access control"],
      ["🚨", "Motion Sensor", "Detects movement"],
      ["🪟", "Window Sensor", "Detects window opening"],
      ["🚪", "Door Sensor", "Detects door opening"],
      ["🔥", "Smoke Detector", "Detects smoke/fire"],
      ["💨", "Gas Sensor", "Detects dangerous gases"],
      ["💧", "Water Leak Sensor", "Detects water leakage"],
    ],
  },

  {
    category: "Main IoT Components",
    icon: "🌐",
    devices: [
      ["📟", "Sensor", "Collects information"],
      ["⚙️", "Actuator", "Performs an action"],
      ["📡", "IoT Gateway", "Connects devices to the network"],
      ["📶", "Wi-Fi", "Wireless communication"],
      ["📲", "Bluetooth", "Short-range communication"],
      ["📡", "Zigbee", "Low-power IoT communication"],
      ["🌐", "Internet", "Connects IoT devices"],
      ["☁️", "Cloud", "Stores/processes IoT data"],
      ["🗄️", "Database", "Stores collected data"],
      ["🖥️", "Server", "Processes requests/data"],
      ["📊", "Dashboard", "Displays IoT information"],
    ],
  },
];

/* =========================================================
   ICON HELPER
   ========================================================= */


/* =========================================================
   MAIN COMPONENT
   ========================================================= */

export default function Devices() {
  const [devices, setDevices] = useState(() => getDevices());

  /* IMPORTANT:
     Only ONE selectedDevice state is used.
  */
  const [selectedDevice, setSelectedDevice] = useState(null);

  const [showAdd, setShowAdd] = useState(false);

  const [search, setSearch] = useState("");

  const [category, setCategory] = useState(
    "Smart Home IoT Devices"
  );

  const [deviceType, setDeviceType] = useState("");

  const [manufacturer, setManufacturer] = useState("");

  const [ip, setIp] = useState("");

  const [mac, setMac] = useState("");

  const [showCatalog, setShowCatalog] = useState(true);

  /* =======================================================
     LISTEN FOR DEVICE STORE CHANGES
     ======================================================= */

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

  /* =======================================================
     CURRENT CATEGORY
     ======================================================= */

  const currentCategory = useMemo(
    () =>
      DEVICE_CATALOG.find(
        (item) => item.category === category
      ),
    [category]
  );

  /* =======================================================
     SEARCH
     ======================================================= */

  const filteredDevices = useMemo(() => {
    const value = search.toLowerCase().trim();

    if (!value) {
      return devices;
    }

    return devices.filter((device) =>
      (
        `${device.name || ""} ${device.ip || ""} ${
          device.mac || ""
        } ${device.type || ""} ${device.category || ""}`
      )
        .toLowerCase()
        .includes(value)
    );
  }, [devices, search]);

  /* =======================================================
     ADD DEVICE
     ======================================================= */

  const handleAdd = () => {
    if (!deviceType) {
      alert("Please select an IoT device.");
      return;
    }

    const selected = currentCategory?.devices.find(
      (device) => device[1] === deviceType
    );

    const newDevice = {
      name: deviceType,

      ip: ip.trim() || generateIP(),

      mac: mac.trim().toUpperCase() || generateMAC(),

      type: deviceType,

      category,

      manufacturer: manufacturer.trim() || "Unknown",

      status: "Online",

      risk: "Low",

      description: selected?.[2] || "IoT device",

      lastSeen: "Just now",

      /* Used by the New Devices counter */
      addedAt: new Date().toISOString(),
    };

    const added = addDevice(newDevice);

    setDevices(getDevices());

    setSelectedDevice(added);

    addNotification({
      title: "New IoT device added",
      message: `${newDevice.name} (${newDevice.ip}) was added to Device Management.`,
      severity: "Info",
    });

    setShowAdd(false);

    setDeviceType("");
    setManufacturer("");
    setIp("");
    setMac("");
  };

  /* =======================================================
     REMOVE DEVICE
     ======================================================= */

  const handleRemove = (id) => {
    if (
      !window.confirm(
        "Remove this device from IoT Guardian?"
      )
    ) {
      return;
    }

    const deviceToRemove = devices.find(
      (device) => String(device.id) === String(id)
    );

    const updated = removeDevice(id);

    setDevices(updated);

    if (
      selectedDevice &&
      String(selectedDevice.id) === String(id)
    ) {
      setSelectedDevice(null);
    }

    if (deviceToRemove) {
      addNotification({
        title: "IoT device removed",
        message: `${deviceToRemove.name} (${deviceToRemove.ip}) was removed from Device Management.`,
        severity: "Medium",
      });
    }
  };

  /* =======================================================
     OPEN CATALOG DEVICE
     ======================================================= */

  const openCatalogDevice = (
    categoryName,
    deviceName
  ) => {
    setCategory(categoryName);

    setDeviceType(deviceName);

    setManufacturer("");

    setIp("");

    setMac("");

    setShowAdd(true);
  };

  /* =======================================================
     TOTAL CATALOG COUNT
     ======================================================= */

  const totalCatalogDevices = DEVICE_CATALOG.reduce(
    (total, item) => total + item.devices.length,
    0
  );

  /* =======================================================
     UI
     ======================================================= */

  return (
    <div>
      {/* ===================================================
          HEADER
          =================================================== */}

      <div className="page-head">
        <div>
          <h1>🏠 Device Management</h1>

          <p>
            Manage every IoT device in your IoT Guardian
            inventory.
          </p>
        </div>

        <button
          className="btn primary"
          onClick={() => setShowAdd(true)}
        >
          + Add IoT Device
        </button>
      </div>

      {/* ===================================================
          STATISTICS
          =================================================== */}

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📡</div>

          <div>
            <span>Total Devices</span>

            <b>{devices.length}</b>

            <small>Stored inventory</small>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">🟢</div>

          <div>
            <span>Online</span>

            <b>
              {
                devices.filter(
                  (d) =>
                    String(d.status).toLowerCase() ===
                    "online"
                ).length
              }
            </b>

            <small>Currently active</small>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">🔴</div>

          <div>
            <span>Offline</span>

            <b>
              {
                devices.filter(
                  (d) =>
                    String(d.status).toLowerCase() ===
                    "offline"
                ).length
              }
            </b>

            <small>Currently unavailable</small>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">🌐</div>

          <div>
            <span>Catalog Devices</span>

            <b>{totalCatalogDevices}</b>

            <small>Available types</small>
          </div>
        </div>
      </div>

      {/* ===================================================
          DEVICE INVENTORY
          =================================================== */}

      <div className="card">
        <div className="card-head">
          <div>
            <h3>{devices.length} Devices</h3>

            <p>
              Your current IoT Guardian device inventory.
            </p>
          </div>

          <input
            className="compact-input"
            placeholder="Search devices..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="device-cards">
          {filteredDevices.map((device) => (
            <div
              className="device-card"
              key={device.id}
              onClick={() => setSelectedDevice(device)}
            >
              <div className="device-top">
                <span className="device-large">
                  {getDeviceIcon(device.type, device.name)}
                </span>

                <span
                  className={`status ${String(
                    device.status || ""
                  ).toLowerCase()}`}
                >
                  {device.status || "Unknown"}
                </span>
              </div>

              <h3>{device.name}</h3>

              <p>
                <strong>IP:</strong>{" "}
                {device.ip || "Unknown"}
              </p>

              <p>
                <strong>MAC:</strong>{" "}
                {device.mac || "Unknown"}
              </p>

              <p>
                <strong>Type:</strong>{" "}
                {device.type || "Unknown"}
              </p>

              <div className="device-meta">
                <span>
                  Risk: <b>{device.risk || "Low"}</b>
                </span>

                <button
                  className="btn danger small"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemove(device.id);
                  }}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredDevices.length === 0 && (
          <div
            style={{
              padding: 35,
              textAlign: "center",
            }}
          >
            <h3>No devices found</h3>

            <p>
              Add a device or change your search.
            </p>
          </div>
        )}
      </div>

      {/* ===================================================
          DEVICE SECURITY DASHBOARD
          =================================================== */}

      <DeviceSecurityDashboard
        devices={devices}
        onSelectDevice={setSelectedDevice}
      />

      {/* ===================================================
          COMPLETE DEVICE CATALOG
          =================================================== */}

      <div
        className="card"
        style={{
          marginTop: 18,
        }}
      >
        <div className="card-head">
          <div>
            <h3>
              🌐 Complete IoT Device Catalog
            </h3>

            <p>
              Choose a category and select an IoT device.
            </p>
          </div>

          <button
            className="btn secondary"
            onClick={() =>
              setShowCatalog(!showCatalog)
            }
          >
            {showCatalog
              ? "Hide Catalog"
              : "Show Catalog"}
          </button>
        </div>

        {showCatalog && (
          <>
            <div className="filter-row">
              {DEVICE_CATALOG.map((item) => (
                <button
                  key={item.category}
                  className={`btn ${
                    category === item.category
                      ? "primary"
                      : "secondary"
                  }`}
                  onClick={() =>
                    setCategory(item.category)
                  }
                >
                  {item.icon} {item.category}
                </button>
              ))}
            </div>

            <div
              className="iot-catalog-grid"
              style={{
                marginTop: 18,
              }}
            >
              {currentCategory?.devices.map(
                (device) => (
                  <div
                    className="iot-catalog-item"
                    key={device[1]}
                    onClick={() =>
                      openCatalogDevice(
                        category,
                        device[1]
                      )
                    }
                  >
                    <span className="catalog-icon">
                      {device[0]}
                    </span>

                    <div>
                      <b>{device[1]}</b>

                      <p>{device[2]}</p>
                    </div>

                    <span className="catalog-add">
                      +
                    </span>
                  </div>
                )
              )}
            </div>
          </>
        )}
      </div>

      {/* ===================================================
          ADD DEVICE MODAL
          =================================================== */}

      {showAdd && (
        <div
          className="modal-backdrop"
          onClick={() => setShowAdd(false)}
        >
          <div
            className="modal-box add-device-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="card-head">
              <div>
                <h3>➕ Add IoT Device</h3>

                <p>
                  Add a device to the shared inventory.
                </p>
              </div>

              <button
                className="close-btn"
                onClick={() => setShowAdd(false)}
              >
                ×
              </button>
            </div>

            <label className="modal-label">
              IoT Category

              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setDeviceType("");
                }}
              >
                {DEVICE_CATALOG.map((item) => (
                  <option
                    key={item.category}
                    value={item.category}
                  >
                    {item.icon} {item.category}
                  </option>
                ))}
              </select>
            </label>

            <label className="modal-label">
              Smart Device

              <select
                value={deviceType}
                onChange={(e) =>
                  setDeviceType(e.target.value)
                }
              >
                <option value="">
                  -- Select Device --
                </option>

                {currentCategory?.devices.map(
                  (device) => (
                    <option
                      key={device[1]}
                      value={device[1]}
                    >
                      {device[0]} {device[1]}
                    </option>
                  )
                )}
              </select>
            </label>

            <label className="modal-label">
              Manufacturer

              <input
                value={manufacturer}
                onChange={(e) =>
                  setManufacturer(e.target.value)
                }
                placeholder="Example: Samsung"
              />
            </label>

            <label className="modal-label">
              IP Address

              <input
                value={ip}
                onChange={(e) =>
                  setIp(e.target.value)
                }
                placeholder="192.168.1.20"
              />

              <small>
                Leave empty to automatically generate
                an available IP.
              </small>
            </label>

            <label className="modal-label">
              MAC Address

              <input
                value={mac}
                onChange={(e) =>
                  setMac(e.target.value)
                }
                placeholder="AA:BB:CC:12:34:56"
              />

              <small>
                Leave empty to automatically generate
                a MAC address.
              </small>
            </label>

            <div
              className="actions"
              style={{
                marginTop: 18,
              }}
            >
              <button
                className="btn primary"
                onClick={handleAdd}
              >
                Add Device
              </button>

              <button
                className="btn secondary"
                onClick={() => setShowAdd(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================
          DEVICE DETAILS PANEL
          =================================================== */}

      <DeviceDetailsPanel
        device={selectedDevice}
        onClose={() => setSelectedDevice(null)}
      />
    </div>
  );
}

/* =========================================================
   DEVICE SECURITY DASHBOARD
   ========================================================= */

function DeviceSecurityDashboard({
  devices,
  onSelectDevice,
}) {
  const online = devices.filter(
    (d) =>
      String(d.status || "").toLowerCase() ===
      "online"
  );

  const offline = devices.filter(
    (d) =>
      String(d.status || "").toLowerCase() ===
      "offline"
  );

  const unknown = devices.filter((d) => {
    const name = String(d.name || "").toLowerCase();

    const status = String(
      d.status || ""
    ).toLowerCase();

    return (
      name.includes("unknown") ||
      status === "unknown" ||
      !d.name
    );
  });

  const trusted = devices.filter(
    (d) =>
      String(d.risk || "Low").toLowerCase() ===
      "low"
  );

  const newDevices = devices.filter(
    (d) => Boolean(d.addedAt)
  );

  return (
    <div
      style={{
        marginTop: 18,
      }}
    >
      {/* ===================================================
          SECURITY OVERVIEW
          =================================================== */}

      <div className="card">
        <div className="card-head">
          <div>
            <h2 className="card-title">
              🛡️ IoT Device Security
            </h2>

            <p>
              Security overview of your connected IoT
              devices.
            </p>
          </div>
        </div>

        <div className="stats-grid">
          <SecurityStat
            title="Total IoT Devices"
            value={devices.length}
            icon="📡"
          />

          <SecurityStat
            title="Online Devices"
            value={online.length}
            icon="🟢"
          />

          <SecurityStat
            title="Offline Devices"
            value={offline.length}
            icon="🔴"
          />

          <SecurityStat
            title="New Devices"
            value={newDevices.length}
            icon="🆕"
          />

          <SecurityStat
            title="Unknown Devices"
            value={unknown.length}
            icon="❓"
          />

          <SecurityStat
            title="Trusted Devices"
            value={trusted.length}
            icon="🛡️"
          />
        </div>
      </div>

      {/* ===================================================
          DEVICES BY RISK LEVEL
          =================================================== */}

      <div className="card">
        <h2 className="card-title">
          📊 Devices by Risk Level
        </h2>

        <RiskBar
          title="Low"
          value={countRisk(devices, "low")}
          total={devices.length}
          color="#42d9a0"
        />

        <RiskBar
          title="Medium"
          value={countRisk(devices, "medium")}
          total={devices.length}
          color="#ffd05c"
        />

        <RiskBar
          title="High"
          value={countRisk(devices, "high")}
          total={devices.length}
          color="#ff8c5a"
        />

        <RiskBar
          title="Critical"
          value={countRisk(devices, "critical")}
          total={devices.length}
          color="#ff5f6d"
        />
      </div>

      {/* ===================================================
          DEVICE SECURITY CARDS
          =================================================== */}

      <div className="card">
        <div className="card-head">
          <div>
            <h2 className="card-title">
              🔐 Device Security Status
            </h2>

            <p>
              Click any device to view complete security
              information.
            </p>
          </div>
        </div>

        {devices.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: 35,
            }}
          >
            <div
              style={{
                fontSize: 45,
              }}
            >
              📡
            </div>

            <h3>No IoT devices available</h3>

            <p>
              Add an IoT device to start monitoring
              security.
            </p>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(240px, 1fr))",
              gap: 12,
            }}
          >
            {devices.map((device) => {
              const isOnline =
                String(
                  device.status || ""
                ).toLowerCase() ===
                "online";

              const risk =
                String(
                  device.risk || "Low"
                ).toLowerCase();

              return (
                <div
                  key={device.id}
                  className="device-card"
                  onClick={() =>
                    onSelectDevice(device)
                  }
                  style={{
                    cursor: "pointer",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent:
                        "space-between",
                      alignItems: "center",
                    }}
                  >
                    <span
                      style={{
                        fontSize: 28,
                      }}
                    >
                      {getDeviceIcon(device)}
                    </span>

                    <span
                      className={
                        isOnline
                          ? "risk-low"
                          : "risk-medium"
                      }
                    >
                      {isOnline
                        ? "🟢 Online"
                        : "⚪ Offline"}
                    </span>
                  </div>

                  <h3>{device.name}</h3>

                  <p>
                    <strong>IP:</strong>{" "}
                    {device.ip || "Unknown"}
                  </p>

                  <p>
                    <strong>MAC:</strong>{" "}
                    {device.mac || "Unknown"}
                  </p>

                  <p>
                    <strong>Traffic:</strong>{" "}
                    {getSimpleTraffic(device)} MB/s
                  </p>

                  <div
                    style={{
                      display: "flex",
                      justifyContent:
                        "space-between",
                      marginTop: 12,
                    }}
                  >
                    <span>Risk</span>

                    <strong
                      className={
                        risk === "high" ||
                        risk === "critical"
                          ? "risk-high"
                          : risk === "medium"
                          ? "risk-medium"
                          : "risk-low"
                      }
                    >
                      {device.risk || "Low"}
                    </strong>
                  </div>

                  <small>
                    Last Activity:{" "}
                    {formatActivity(device)}
                  </small>

                  <div
                    style={{
                      marginTop: 12,
                      fontSize: 12,
                      opacity: 0.7,
                    }}
                  >
                    Click to view details →
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

/* =========================================================
   DEVICE DETAILS PANEL
   ========================================================= */

function DeviceDetailsPanel({
  device,
  onClose,
}) {
  if (!device) {
    return null;
  }

  const riskScore = getRiskScore(device);

  const riskText =
    riskScore >= 90
      ? "Critical"
      : riskScore >= 70
      ? "High"
      : riskScore >= 40
      ? "Medium"
      : "Low";

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
    >
      <div
        className="modal-box"
        onClick={(e) =>
          e.stopPropagation()
        }
        style={{
          maxWidth: 850,
          width: "95%",
          maxHeight: "90vh",
          overflowY: "auto",
        }}
      >
        {/* =================================================
            HEADER
            ================================================= */}

        <div
          className="card-head"
          style={{
            alignItems: "flex-start",
          }}
        >
          <div>
            <h2>
              {getDeviceIcon(device)}{" "}
              {device.name}
            </h2>

            <p>
              Complete device security information
            </p>
          </div>

          <button
            className="close-btn"
            onClick={onClose}
            aria-label="Close device details"
          >
            <X size={20} />
          </button>
        </div>

        {/* =================================================
            SECURITY SUMMARY
            ================================================= */}

        <div
          className="stats-grid"
          style={{
            marginBottom: 18,
          }}
        >
          <SecurityStat
            title="Risk Score"
            value={`${riskScore}%`}
            icon="⚠️"
          />

          <SecurityStat
            title="Traffic"
            value={`${getSimpleTraffic(device)} MB/s`}
            icon="📊"
          />

          <SecurityStat
            title="Connections"
            value={getConnections(device)}
            icon="🔗"
          />

          <SecurityStat
            title="Status"
            value={device.status || "Unknown"}
            icon={
              String(
                device.status || ""
              ).toLowerCase() === "online"
                ? "🟢"
                : "🔴"
            }
          />
        </div>

        {/* =================================================
            DEVICE INFORMATION
            ================================================= */}

        <div className="card">
          <h3>📋 Device Information</h3>

          <div className="detail-grid">
            <div>
              <span>Device Name</span>

              <b>{device.name || "Unknown"}</b>
            </div>

            <div>
              <span>Device Type</span>

              <b>{device.type || "Unknown"}</b>
            </div>

            <div>
              <span>Category</span>

              <b>
                {device.category || "Unknown"}
              </b>
            </div>

            <div>
              <span>Manufacturer</span>

              <b>
                {device.manufacturer ||
                  "Unknown"}
              </b>
            </div>

            <div>
              <span>IP Address</span>

              <b>{device.ip || "Unknown"}</b>
            </div>

            <div>
              <span>MAC Address</span>

              <b>{device.mac || "Unknown"}</b>
            </div>

            <div>
              <span>Device Status</span>

              <b>
                {device.status || "Unknown"}
              </b>
            </div>

            <div>
              <span>Risk Level</span>

              <b>{riskText}</b>
            </div>

            <div>
              <span>Last Activity</span>

              <b>
                {formatActivity(device)}
              </b>
            </div>

            <div>
              <span>Connections</span>

              <b>
                {getConnections(device)}
              </b>
            </div>
          </div>
        </div>

        {/* =================================================
            DESCRIPTION
            ================================================= */}

        <div className="card">
          <h3>📝 Device Description</h3>

          <p>
            {device.description ||
              "No description available for this device."}
          </p>
        </div>

        {/* =================================================
            SECURITY ANALYSIS
            ================================================= */}

        <div className="card">
          <h3>🛡️ Security Analysis</h3>

          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(200px, 1fr))",
              gap: 12,
            }}
          >
            <div className="detail-box">
              <span>Risk Score</span>

              <strong>
                {riskScore}%
              </strong>
            </div>

            <div className="detail-box">
              <span>Risk Level</span>

              <strong>
                {riskText}
              </strong>
            </div>

            <div className="detail-box">
              <span>ML Status</span>

              <strong>
                {riskScore >= 50
                  ? "⚠️ Anomaly Possible"
                  : "✅ Normal"}
              </strong>
            </div>

            <div className="detail-box">
              <span>Network Status</span>

              <strong>
                {String(
                  device.status || ""
                ).toLowerCase() ===
                "online"
                  ? "🟢 Connected"
                  : "🔴 Disconnected"}
              </strong>
            </div>
          </div>
        </div>

        {/* =================================================
            RECENT ACTIVITY
            ================================================= */}

        <div className="card">
          <h3>📈 Recent Activity</h3>

          <p>
            Device traffic and security activity are
            monitored continuously.
          </p>

          <div
            style={{
              marginTop: 12,
              padding: 14,
              borderRadius: 10,
              background: "rgba(255,255,255,0.04)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent:
                  "space-between",
              }}
            >
              <span>
                Network Traffic
              </span>

              <strong>
                {getSimpleTraffic(device)} MB/s
              </strong>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent:
                  "space-between",
                marginTop: 8,
              }}
            >
              <span>
                Active Connections
              </span>

              <strong>
                {getConnections(device)}
              </strong>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent:
                  "space-between",
                marginTop: 8,
              }}
            >
              <span>
                Last Seen
              </span>

              <strong>
                {formatActivity(device)}
              </strong>
            </div>
          </div>
        </div>

        {/* =================================================
            SECURITY ALERTS
            ================================================= */}

        <div className="card">
          <h3>🚨 Security Alerts</h3>

          {riskScore >= 70 ? (
            <div
              style={{
                padding: 15,
                borderRadius: 10,
                background:
                  "rgba(255,95,109,0.12)",
              }}
            >
              <strong>
                ⚠️ Security attention required.
              </strong>

              <p>
                This device has a higher risk score.
                Review its network activity and
                security configuration.
              </p>
            </div>
          ) : riskScore >= 40 ? (
            <div
              style={{
                padding: 15,
                borderRadius: 10,
                background:
                  "rgba(255,208,92,0.12)",
              }}
            >
              <strong>
                ⚠️ Medium security risk.
              </strong>

              <p>
                Continue monitoring this device for
                unusual activity.
              </p>
            </div>
          ) : (
            <div
              style={{
                padding: 15,
                borderRadius: 10,
                background:
                  "rgba(66,217,160,0.12)",
              }}
            >
              <strong>
                ✅ No critical security alert.
              </strong>

              <p>
                This device currently appears to have
                a low security risk.
              </p>
            </div>
          )}
        </div>

        {/* =================================================
            CLOSE BUTTON
            ================================================= */}

        <div
          className="actions"
          style={{
            marginTop: 18,
          }}
        >
          <button
            className="btn secondary"
            onClick={onClose}
          >
            Close Details
          </button>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   SECURITY STAT
   ========================================================= */

function SecurityStat({
  title,
  value,
  icon = "📊",
}) {
  return (
    <div className="stat-card">
      <div className="stat-icon">
        {icon}
      </div>

      <div>
        <span>{title}</span>

        <b>{value}</b>

        <small>Security monitoring</small>
      </div>
    </div>
  );
}

/* =========================================================
   RISK BAR
   ========================================================= */

function RiskBar({
  title,
  value,
  total,
  color,
}) {
  const safeTotal =
    Math.max(Number(total) || 0, 1);

  const percentage =
    Math.min(
      100,
      Math.max(
        0,
        (value / safeTotal) * 100
      )
    );

  return (
    <div
      style={{
        marginBottom: 16,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent:
            "space-between",
          alignItems: "center",
        }}
      >
        <span>{title}</span>

        <strong>{value}</strong>
      </div>

      <div
        style={{
          height: 9,
          background: "#172b3c",
          borderRadius: 20,
          marginTop: 6,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${percentage}%`,
            height: "100%",
            background: color,
            borderRadius: 20,
            transition:
              "width 0.3s ease",
          }}
        />
      </div>
    </div>
  );
}

/* =========================================================
   RISK COUNT
   ========================================================= */

function countRisk(devices, risk) {
  return devices.filter(
    (device) =>
      String(
        device.risk || "Low"
      ).toLowerCase() === risk
  ).length;
}

/* =========================================================
   DEVICE ICON
   ========================================================= */


/* =========================================================
   SIMPLE TRAFFIC
   ========================================================= */

function getSimpleTraffic(device) {
  const seed =
    getNumericSeed(device);

  const risk =
    String(
      device?.risk || "Low"
    ).toLowerCase();

  const multiplier =
    risk === "critical"
      ? 3
      : risk === "high"
      ? 2
      : risk === "medium"
      ? 1.4
      : 1;

  return (
    (
      (1 + (seed % 7) * 0.35) *
      multiplier
    ).toFixed(1)
  );
}

/* =========================================================
   CONNECTIONS
   ========================================================= */

function getConnections(device) {
  const seed =
    getNumericSeed(device);

  return 4 + (seed % 8);
}

/* =========================================================
   NUMERIC DEVICE SEED
   ========================================================= */

function getNumericSeed(device) {
  const numericId =
    Number(device?.id);

  if (
    Number.isFinite(numericId) &&
    numericId > 0
  ) {
    return numericId;
  }

  const text =
    `${device?.name || ""}${
      device?.ip || ""
    }`;

  let hash = 0;

  for (let i = 0; i < text.length; i++) {
    hash =
      (hash * 31 +
        text.charCodeAt(i)) %
      100000;
  }

  return Math.max(
    1,
    hash
  );
}

/* =========================================================
   RISK SCORE
   ========================================================= */

function getRiskScore(device) {
  const risk =
    String(
      device?.risk || "Low"
    ).toLowerCase();

  if (risk === "critical") return 95;

  if (risk === "high") return 78;

  if (risk === "medium") return 48;

  return 12;
}

/* =========================================================
   FORMAT ACTIVITY
   ========================================================= */

function formatActivity(device) {
  if (!device?.lastSeen) {
    return "Just now";
  }

  /*
   If the existing device store uses the text
   "Just now", don't try to parse it as a date.
  */
  if (
    String(device.lastSeen)
      .toLowerCase() ===
    "just now"
  ) {
    return "Just now";
  }

  const time =
    new Date(device.lastSeen);

  if (
    Number.isNaN(
      time.getTime()
    )
  ) {
    return String(
      device.lastSeen
    );
  }

  const minutes =
    Math.max(
      0,
      Math.floor(
        (Date.now() -
          time.getTime()) /
          60000
      )
    );

  if (minutes === 0) {
    return "Just now";
  }

  if (minutes === 1) {
    return "1 min ago";
  }

  if (minutes < 60) {
    return `${minutes} min ago`;
  }

  const hours =
    Math.floor(
      minutes / 60
    );

  if (hours === 1) {
    return "1 hour ago";
  }

  if (hours < 24) {
    return `${hours} hours ago`;
  }

  const days =
    Math.floor(
      hours / 24
    );

  if (days === 1) {
    return "1 day ago";
  }

  return `${days} days ago`;
}