from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from pathlib import Path
import json

app = FastAPI(
    title="IoT Guardian API",
    version="1.0.0",
)

# --------------------------------------------------
# CORS
# --------------------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
    ],
    allow_origin_regex=r"https://.*\.netlify\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------------------------
# HOME
# --------------------------------------------------

@app.get("/")
def root():
    return {
        "message": "IoT Guardian Backend is running",
        "status": "success",
        "ai_module": "ready",
        "network_monitor": "ready",
        "security_monitor": "ready",
    }


# --------------------------------------------------
# DASHBOARD
# --------------------------------------------------

@app.get("/api/dashboard")
def dashboard():

    return {
        "network_status": "Protected",
        "total_devices": 12,
        "online_devices": 10,
        "offline_devices": 2,
        "total_traffic": "2.84 GB",
        "threats_detected": 5,
        "security_score": 94,

        "alerts": [
            {
                "id": 1,
                "severity": "Critical",
                "device": "Smart Camera",
                "message": "Unusual traffic detected",
                "risk": 94,
                "connected": 4,
                "time": "5 min ago",
            },
            {
                "id": 2,
                "severity": "High",
                "device": "Unknown Device",
                "message": "Unknown device detected",
                "risk": 82,
                "connected": 6,
                "time": "9 min ago",
            },
            {
                "id": 3,
                "severity": "Medium",
                "device": "Smart TV",
                "message": "Open port detected",
                "risk": 61,
                "connected": 3,
                "time": "18 min ago",
            },
        ],
    }


# --------------------------------------------------
# DEVICES
# --------------------------------------------------

@app.get("/api/devices")
def devices():

    return {
        "devices": [
            {
                "id": 1,
                "name": "Smart Camera",
                "ip": "192.168.1.8",
                "mac": "AA:BB:CC:11:22:33",
                "type": "Camera",
                "manufacturer": "HomeSecure",
                "status": "Online",
                "last_active": "Now",
                "risk": "High",
            },
            {
                "id": 2,
                "name": "Smart TV",
                "ip": "192.168.1.5",
                "mac": "AA:BB:CC:44:55:66",
                "type": "Television",
                "manufacturer": "SmartTech",
                "status": "Online",
                "last_active": "1 min ago",
                "risk": "Low",
            },
            {
                "id": 3,
                "name": "Smart Bulb",
                "ip": "192.168.1.10",
                "mac": "AA:BB:CC:77:88:99",
                "type": "Lighting",
                "manufacturer": "HomeLight",
                "status": "Online",
                "last_active": "2 min ago",
                "risk": "Low",
            },
            {
                "id": 4,
                "name": "Smart AC",
                "ip": "192.168.1.12",
                "mac": "AA:BB:CC:12:34:56",
                "type": "Air Conditioner",
                "manufacturer": "CoolHome",
                "status": "Offline",
                "last_active": "35 min ago",
                "risk": "Medium",
            },
        ]
    }


# --------------------------------------------------
# TRAFFIC
# --------------------------------------------------

@app.get("/api/traffic")
def traffic():

    return {
        "upload": "420 MB",
        "download": "2.42 GB",
        "packets": 184320,
        "bandwidth": "48.2 Mbps",
        "traffic_rate": "12.4 MB/s",

        "protocols": {
            "HTTPS": 52,
            "HTTP": 18,
            "DNS": 15,
            "MQTT": 10,
            "Other": 5,
        },
    }


# --------------------------------------------------
# THREATS
# --------------------------------------------------

@app.get("/api/threats")
def threats():

    return {
        "total": 5,
        "critical": 1,
        "high": 2,
        "medium": 2,

        "threats": [
            {
                "type": "Abnormal Traffic",
                "device": "Smart Camera",
                "risk": 94,
                "status": "Detected",
            },
            {
                "type": "Unknown Device",
                "device": "192.168.1.25",
                "risk": 82,
                "status": "Detected",
            },
            {
                "type": "Open Port",
                "device": "Smart TV",
                "risk": 61,
                "status": "Detected",
            },
        ],
    }


# --------------------------------------------------
# ML PERFORMANCE
# --------------------------------------------------

@app.get("/api/ml-performance")
def ml_performance():

    return {
        "model": "Isolation Forest",
        "accuracy": 96,
        "precision": 94,
        "recall": 92,
        "f1_score": 93,
        "false_positives": 4,
        "false_negatives": 3,
    }


# --------------------------------------------------
# SECURITY SCORE
# --------------------------------------------------

@app.get("/api/security-score")
def security_score():

    return {
        "score": 94,
        "level": "EXCELLENT",
        "unknown_devices": 1,
        "anomalies": 3,
        "open_ports": 2,
        "weak_passwords": 0,
        "outdated_devices": 1,
    }


# --------------------------------------------------
# DISCOVERY
# --------------------------------------------------

@app.get("/api/discovery")
def discovery():

    return {
        "scanning": False,
        "devices_found": 4,
        "devices": [
            {
                "ip": "192.168.1.1",
                "name": "Router",
            },
            {
                "ip": "192.168.1.5",
                "name": "Smart TV",
            },
            {
                "ip": "192.168.1.8",
                "name": "Smart Camera",
            },
            {
                "ip": "192.168.1.10",
                "name": "Smart Bulb",
            },
        ],
    }


# --------------------------------------------------
# LOGS
# --------------------------------------------------

@app.get("/api/logs")
def logs():

    return {
        "logs": [
            {
                "time": "10:30",
                "device": "Smart Camera",
                "activity": "Data Upload",
                "status": "Normal",
            },
            {
                "time": "10:35",
                "device": "Smart TV",
                "activity": "Connection",
                "status": "Normal",
            },
            {
                "time": "10:40",
                "device": "Smart Camera",
                "activity": "High Traffic",
                "status": "Warning",
            },
            {
                "time": "10:45",
                "device": "Unknown",
                "activity": "Port Scan",
                "status": "Critical",
            },
        ]
    }


# --------------------------------------------------
# RECOMMENDATIONS
# --------------------------------------------------

@app.get("/api/recommendations")
def recommendations():

    return {
        "recommendations": [
            "Update Smart Camera firmware",
            "Change Smart Camera password",
            "Disable unused services",
            "Monitor unusual traffic",
        ]
    }


# --------------------------------------------------
# AI INSIGHTS
# --------------------------------------------------

@app.get("/api/ai-insights")
def ai_insights():

    return {
        "model": "IoT Guardian Anomaly Detector",
        "status": "Ready",
        "anomalies_today": 3,
        "highest_risk_device": "Smart Camera",
        "risk_score": 94,
        "analysis": "Unusual network behavior detected.",
    }

# ==========================================================
# INTEGRATION / DEMO ACTION ENDPOINTS
# These endpoints keep the presentation interactive while
# the full ML/network hardware layer is being developed.
# ==========================================================

class DeviceInput(BaseModel):
    name: str
    ip: str
    mac: str = ""
    type: str = "IoT Device"
    manufacturer: str = "Unknown"

class LoginInput(BaseModel):
    email: str
    password: str

class SignupInput(BaseModel):
    name: str
    email: str
    phone: str
    password: str

class ProfileInput(BaseModel):
    name: str
    email: str
    phone: str
    network: str
    photo: str = ""

demo_devices = [
    {"id": 1, "name": "Smart Camera", "ip": "192.168.1.8", "mac": "AA:BB:CC:11:22:33", "type": "Camera", "manufacturer": "HomeSecure", "status": "Online"},
    {"id": 2, "name": "Smart TV", "ip": "192.168.1.5", "mac": "AA:BB:CC:44:55:66", "type": "Television", "manufacturer": "SmartTech", "status": "Online"},
    {"id": 3, "name": "Smart Bulb", "ip": "192.168.1.10", "mac": "AA:BB:CC:77:88:99", "type": "Lighting", "manufacturer": "HomeLight", "status": "Online"},
    {"id": 4, "name": "Smart Speaker", "ip": "192.168.1.12", "mac": "AA:BB:CC:10:20:30", "type": "Audio", "manufacturer": "SoundHome", "status": "Offline"},
    {"id": 5, "name": "Smart AC", "ip": "192.168.1.15", "mac": "AA:BB:CC:40:50:60", "type": "Air Conditioner", "manufacturer": "CoolHome", "status": "Online"},
    {"id": 6, "name": "Smart Lock", "ip": "192.168.1.18", "mac": "AA:BB:CC:70:80:90", "type": "Security", "manufacturer": "SafeHome", "status": "Online"},
]
# ==========================================================
# PERMANENT PROFILE STORAGE
# ==========================================================

PROFILE_FILE = Path(__file__).resolve().parent.parent / "profile_data.json"

DEFAULT_PROFILE = {
    "name": "Thanush Kumar",
    "email": "admin@iotguardian.local",
    "phone": "+91 90000 00000",
    "network": "IoT Guardian Home Network",
    "photo": "",
}


def load_profile():
    """
    Load profile from profile_data.json.
    If the file doesn't exist, create it with default data.
    """

    try:
        if PROFILE_FILE.exists():
            with open(PROFILE_FILE, "r", encoding="utf-8") as file:
                data = json.load(file)

            return {
                **DEFAULT_PROFILE,
                **data,
            }

    except Exception as error:
        print("Profile loading error:", error)

    save_profile(DEFAULT_PROFILE)

    return DEFAULT_PROFILE.copy()


def save_profile(profile):
    """
    Permanently save profile data to disk.
    """

    try:
        with open(PROFILE_FILE, "w", encoding="utf-8") as file:
            json.dump(
                profile,
                file,
                indent=4,
                ensure_ascii=False,
            )

    except Exception as error:
        print("Profile saving error:", error)
        raise HTTPException(
            status_code=500,
            detail="Unable to save profile",
        )
@app.post("/api/devices")
def add_device(payload: DeviceInput):
    item = payload.model_dump()
    item.update({"id": max([d["id"] for d in demo_devices], default=0) + 1, "status": "Online"})
    demo_devices.append(item)
    return item

@app.delete("/api/devices/{device_id}")
def delete_device(device_id: int):
    for i, device in enumerate(demo_devices):
        if device["id"] == device_id:
            return {"deleted": demo_devices.pop(i)}
    raise HTTPException(status_code=404, detail="Device not found")

@app.post("/api/discovery/scan")
def scan_network():
    return {
        "scanning": False,
        "devices_found": 4,
        "devices": [
            {"ip": "192.168.1.1", "name": "Router", "mac": "00:11:22:33:44:55"},
            {"ip": "192.168.1.5", "name": "Smart TV", "mac": "AA:BB:CC:44:55:66"},
            {"ip": "192.168.1.8", "name": "Smart Camera", "mac": "AA:BB:CC:11:22:33"},
            {"ip": "192.168.1.10", "name": "Smart Bulb", "mac": "AA:BB:CC:77:88:99"},
        ],
    }

@app.post("/api/auth/login")
def login(payload: LoginInput):
    if payload.email == "admin@iotguardian.local" and payload.password == "admin123":
        return {"success": True, "user": {"name": "Thanush Kumar", "email": payload.email, "role": "Administrator"}}
    raise HTTPException(status_code=401, detail="Invalid email or password")

@app.post("/api/auth/signup")
def signup(payload: SignupInput):
    return {"success": True, "message": "Account created", "user": payload.model_dump(exclude={"password"})}

@app.get("/api/profile")
def get_profile():
    """
    Return the permanently saved profile.
    """
    return load_profile()


@app.put("/api/profile")
def update_profile(payload: ProfileInput):
    """
    Update and permanently save the user's profile.
    """

    profile = load_profile()

    updated_profile = {
        "name": payload.name.strip(),
        "email": payload.email.strip(),
        "phone": payload.phone.strip(),
        "network": payload.network.strip(),
        "photo": payload.photo,
    }

    # Basic validation
    if not updated_profile["name"]:
        raise HTTPException(
            status_code=400,
            detail="Full name is required",
        )

    if not updated_profile["email"]:
        raise HTTPException(
            status_code=400,
            detail="Email address is required",
        )

    save_profile(updated_profile)

    return updated_profile

@app.get("/api/notifications")
def notifications():
    return {
        "notifications": [
            {"id": 1, "title": "Unknown device detected", "message": "192.168.1.25 joined the network.", "time": "5 min ago", "severity": "High"},
            {"id": 2, "title": "Smart Camera anomaly", "message": "Traffic deviation reached 94%.", "time": "7 min ago", "severity": "Critical"},
            {"id": 3, "title": "Report ready", "message": "Weekly security summary is available.", "time": "1 hr ago", "severity": "Info"},
        ]
    }
