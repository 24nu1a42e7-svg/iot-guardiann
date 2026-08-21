const API_BASE_URL = "https://iot-guardiann.onrender.com";

export async function getBackendStatus() {
  const response = await fetch(`${API_BASE_URL}/`);

  if (!response.ok) {
    throw new Error("Backend connection failed");
  }

  return response.json();
}

export { API_BASE_URL };