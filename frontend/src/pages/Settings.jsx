import { useEffect, useState } from "react";

const SETTINGS_KEY = "iotGuardianSettings";

const DEFAULT_SETTINGS = {
  monitor: true,
  ai: true,
  email: true,
  push: true,
  sensitivity: "Balanced",
  retention: "30 days",
  theme: "Dark",
  autoResolve: false,
};

function getSavedSettings() {
  try {
    const saved = localStorage.getItem(
      SETTINGS_KEY
    );

    if (saved) {
      return {
        ...DEFAULT_SETTINGS,
        ...JSON.parse(saved),
      };
    }
  } catch {}

  return DEFAULT_SETTINGS;
}

export default function Settings() {
  const [settings, setSettings] =
    useState(getSavedSettings);

  const [saved, setSaved] = useState(false);

  useEffect(() => {
    applyTheme(settings.theme);
  }, [settings.theme]);

  const update = (key, value) => {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));

    setSaved(false);
  };

  const saveChanges = () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify(settings)
    );

    applyTheme(settings.theme);

    setSaved(true);

    setTimeout(() => {
      setSaved(false);
    }, 2500);
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>⚙️ Settings</h1>

          <p>
            Control monitoring, AI sensitivity,
            notifications, privacy and appearance.
          </p>
        </div>

        <button
          className="btn primary"
          onClick={saveChanges}
        >
          💾 Save Changes
        </button>
      </div>

      {/* NETWORK & AI */}

      <div className="settings-section">
        <h3>🌐 Network & AI</h3>

        <Setting
          title="Network Monitoring"
          description="Continuously monitor connected IoT devices and network traffic."
          control={
            <Toggle
              value={settings.monitor}
              onChange={(value) =>
                update("monitor", value)
              }
            />
          }
        />

        <Setting
          title="AI Anomaly Detection"
          description="Allow the AI engine to analyze unusual network behavior."
          control={
            <Toggle
              value={settings.ai}
              onChange={(value) =>
                update("ai", value)
              }
            />
          }
        />

        <Setting
          title="ML Sensitivity"
          description="Choose how aggressively unusual behavior is detected."
          control={
            <select
              value={settings.sensitivity}
              onChange={(e) =>
                update(
                  "sensitivity",
                  e.target.value
                )
              }
            >
              <option>Low</option>
              <option>Balanced</option>
              <option>High</option>
            </select>
          }
        />
      </div>

      {/* NOTIFICATIONS */}

      <div className="settings-section">
        <h3>🔔 Notifications</h3>

        <Setting
          title="Email Alerts"
          description="Receive important security alerts."
          control={
            <Toggle
              value={settings.email}
              onChange={(value) =>
                update("email", value)
              }
            />
          }
        />

        <Setting
          title="In-app Notifications"
          description="Show device and security events inside Notification Center."
          control={
            <Toggle
              value={settings.push}
              onChange={(value) =>
                update("push", value)
              }
            />
          }
        />
      </div>

      {/* PRIVACY */}

      <div className="settings-section">
        <h3>🔒 Privacy & Data</h3>

        <Setting
          title="Log Retention"
          description="Choose how long activity logs are kept."
          control={
            <select
              value={settings.retention}
              onChange={(e) =>
                update(
                  "retention",
                  e.target.value
                )
              }
            >
              <option>7 days</option>
              <option>30 days</option>
              <option>90 days</option>
              <option>1 year</option>
            </select>
          }
        />

        <Setting
          title="Automatic Resolution"
          description="Automatically resolve low-risk events."
          control={
            <Toggle
              value={settings.autoResolve}
              onChange={(value) =>
                update("autoResolve", value)
              }
            />
          }
        />
      </div>

      {/* APPEARANCE */}

      <div className="settings-section">
        <h3>🎨 Appearance</h3>

        <Setting
          title="Theme"
          description="Choose between Dark and Light monitoring themes."
          control={
            <select
              value={settings.theme}
              onChange={(e) =>
                update(
                  "theme",
                  e.target.value
                )
              }
            >
              <option>Dark</option>
              <option>Light</option>
            </select>
          }
        />
      </div>

      {saved && (
        <div className="success-box">
          ✓ Settings saved successfully.
        </div>
      )}
    </div>
  );
}

function Setting({
  title,
  description,
  control,
}) {
  return (
    <div className="setting-row card">
      <div>
        <h3>{title}</h3>
        <p>{description}</p>
      </div>

      {control}
    </div>
  );
}

function Toggle({ value, onChange }) {
  return (
    <button
      type="button"
      className={`toggle ${
        value ? "on" : ""
      }`}
      onClick={() => onChange(!value)}
      aria-label={
        value ? "Turn off" : "Turn on"
      }
    >
      <span />
    </button>
  );
}

function applyTheme(theme) {
  document.documentElement.setAttribute(
    "data-theme",
    theme.toLowerCase()
  );
}