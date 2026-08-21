// ============================================================
// IoT GUARDIAN - CORRECT DEVICE ICONS
// ============================================================

const DEVICE_ICONS = [
  // ---------------- HOME ----------------
  ["smartphone", "📱"],
  ["phone", "📱"],

  ["smart computer/laptop", "💻"],
  ["computer", "💻"],
  ["laptop", "💻"],

  ["smart tv", "📺"],
  ["smart television", "📺"],
  ["tv", "📺"],

  ["smart speaker", "🔊"],
  ["speaker", "🔊"],

  ["smart watch", "⌚"],
  ["smartwatch", "⌚"],
  ["watch", "⌚"],

  ["smart camera", "📹"],
  ["security camera", "📹"],
  ["city surveillance camera", "📹"],
  ["camera", "📹"],

  ["smart light bulb", "💡"],
  ["smart light", "💡"],
  ["light bulb", "💡"],
  ["street light", "💡"],

  ["smart plug", "🔌"],
  ["plug", "🔌"],

  ["smart thermostat", "🌡️"],
  ["thermostat", "🌡️"],

  ["smart door lock", "🔒"],
  ["smart lock", "🔒"],
  ["door lock", "🔒"],

  ["smart doorbell", "🔔"],
  ["doorbell", "🔔"],

  ["smart refrigerator", "🧊"],
  ["refrigerator", "🧊"],
  ["fridge", "🧊"],

  ["smart washing machine", "🧺"],
  ["washing machine", "🧺"],

  ["robot vacuum", "🧹"],
  ["vacuum", "🧹"],

  ["smart coffee maker", "☕"],
  ["coffee maker", "☕"],

  ["smart oven", "🔥"],
  ["oven", "🔥"],

  ["smart air purifier", "💨"],
  ["air purifier", "💨"],

  ["smart fan", "🌀"],
  ["fan", "🌀"],

  ["smart alarm", "🚨"],
  ["alarm", "🚨"],

  // ---------------- TRANSPORTATION ----------------
  ["smart bus", "🚌"],
  ["smart public transport", "🚌"],
  ["bus", "🚌"],

  ["smart train", "🚆"],
  ["train", "🚆"],

  ["connected car", "🚗"],
  ["smart car", "🚗"],
  ["car", "🚗"],

  ["smart bicycle", "🚲"],
  ["bicycle", "🚲"],
  ["bike", "🚲"],

  ["smart scooter", "🛴"],
  ["scooter", "🛴"],

  ["smart tractor", "🚜"],
  ["tractor", "🚜"],

  ["gps tracker", "📍"],

  ["smart traffic light", "🚦"],
  ["traffic light", "🚦"],

  ["smart parking sensor", "🅿️"],
  ["parking sensor", "🅿️"],

  // ---------------- HEALTHCARE ----------------
  ["smart watch", "⌚"],
  ["heart monitor", "❤️"],
  ["smart thermometer", "🌡️"],
  ["thermometer", "🌡️"],
  ["blood pressure monitor", "🩺"],
  ["glucose monitor", "🩸"],
  ["smart glucose", "🩸"],
  ["weighing scale", "⚖️"],
  ["medical equipment", "🏥"],
  ["medical", "🏥"],
  ["prosthetic", "🦾"],

  // ---------------- AGRICULTURE ----------------
  ["soil sensor", "🌱"],
  ["water moisture sensor", "💧"],
  ["moisture sensor", "💧"],
  ["temperature sensor", "🌡️"],
  ["humidity sensor", "💨"],
  ["light sensor", "☀️"],
  ["smart irrigation system", "🚿"],
  ["smart irrigation", "🚿"],
  ["irrigation", "🚿"],
  ["livestock tracker", "🐄"],
  ["agriculture gateway", "📡"],

  // ---------------- INDUSTRIAL ----------------
  ["industrial robot", "🤖"],
  ["industrial sensor", "🔧"],
  ["industrial computer", "🖥️"],
  ["smart machine", "⚙️"],
  ["connected equipment", "🏗️"],
  ["energy meter", "📊"],
  ["smart power meter", "⚡"],
  ["power meter", "⚡"],
  ["industrial alarm", "🚨"],

  // ---------------- SMART CITY ----------------
  ["smart street light", "💡"],
  ["smart waste bin", "🗑️"],
  ["smart traffic system", "🚦"],
  ["smart parking system", "🅿️"],
  ["air quality sensor", "🌫️"],
  ["water level sensor", "🌊"],
  ["emergency sensor", "🚨"],

  // ---------------- SECURITY ----------------
  ["motion sensor", "🚨"],
  ["window sensor", "🪟"],
  ["door sensor", "🚪"],
  ["smoke detector", "🔥"],
  ["gas sensor", "💨"],
  ["water leak sensor", "💧"],

  // ---------------- COMPONENTS ----------------
  ["iot gateway", "📡"],
  ["gateway", "📡"],

  ["wifi", "📶"],
  ["wi-fi", "📶"],

  ["bluetooth", "📲"],
  ["zigbee", "📡"],

  ["router", "📡"],
  ["server", "🖥️"],

  ["sensor", "📟"],
  ["actuator", "⚙️"],

  ["internet", "🌐"],
  ["cloud", "☁️"],
  ["database", "🗄️"],
  ["dashboard", "📊"],
];


// ============================================================
// GET DEVICE ICON
// ============================================================

export function getDeviceIcon(typeOrDevice, name) {

  const type =
    typeof typeOrDevice === "object"
      ? typeOrDevice?.type
      : typeOrDevice;

  const deviceName =
    typeof typeOrDevice === "object"
      ? typeOrDevice?.name
      : name;

  const value =
    `${type || ""} ${deviceName || ""}`
      .toLowerCase()
      .trim();

  // Longest matching keyword first
  const sortedIcons = [...DEVICE_ICONS].sort(
    (a, b) => b[0].length - a[0].length
  );

  for (const [keyword, icon] of sortedIcons) {

    if (value.includes(keyword)) {
      return icon;
    }

  }

  // Safe fallback
  return "📡";
}

export default getDeviceIcon;