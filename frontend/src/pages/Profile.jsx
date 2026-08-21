import { useEffect, useRef, useState } from "react";
import { Camera, Save, User, Mail, Phone, Wifi } from "lucide-react";
import { API_BASE_URL } from "../services/api";

const DEFAULT_PROFILE = {
  name: "Thanush Kumar",
  email: "admin@iotguardian.local",
  phone: "+91 90000 00000",
  network: "IoT Guardian Home Network",
  photo: "",
};

export default function Profile() {
  const [form, setForm] = useState(DEFAULT_PROFILE);
  const [photoPreview, setPhotoPreview] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const fileInputRef = useRef(null);

  // --------------------------------------------------
  // LOAD SAVED PROFILE
  // --------------------------------------------------
  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/profile`);

      if (!response.ok) {
        throw new Error("Unable to load profile");
      }

      const data = await response.json();

      setForm({
        name: data.name || "",
        email: data.email || "",
        phone: data.phone || "",
        network: data.network || "IoT Guardian Home Network",
        photo: data.photo || "",
      });

      setPhotoPreview(data.photo || "");
    } catch (err) {
      console.error("Profile loading error:", err);
      setError("Could not load saved profile.");
    }
  };

  // --------------------------------------------------
  // FORM CHANGE
  // --------------------------------------------------
  const handleChange = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setSaved(false);
    setError("");
  };

  // --------------------------------------------------
  // PHOTO SELECT
  // --------------------------------------------------
  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    // Limit image size to 2 MB
    if (file.size > 2 * 1024 * 1024) {
      setError("Please select an image smaller than 2 MB.");
      return;
    }

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const imageData = reader.result;

      setPhotoPreview(imageData);

      setForm((previous) => ({
        ...previous,
        photo: imageData,
      }));

      setSaved(false);
      setError("");
    };

    reader.readAsDataURL(file);
  };

  // --------------------------------------------------
  // SAVE PROFILE
  // --------------------------------------------------
  const saveProfile = async () => {
    setSaving(true);
    setSaved(false);
    setError("");

    try {
      const response = await fetch(`${API_BASE_URL}/api/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Profile update failed");
      }

      setForm(data);
      setPhotoPreview(data.photo || "");

      // Update locally logged-in user information
      const existingUser = JSON.parse(
        localStorage.getItem("iotGuardianUser") || "{}"
      );

      const updatedUser = {
        ...existingUser,
        name: data.name,
        email: data.email,
        phone: data.phone,
        photo: data.photo || "",
      };

      localStorage.setItem(
        "iotGuardianUser",
        JSON.stringify(updatedUser)
      );

      setSaved(true);

window.dispatchEvent(
  new Event("profileUpdated")
);
    } catch (err) {
      console.error("Profile save error:", err);
      setError(err.message || "Unable to save profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="profile-page">

      {/* PAGE HEADER */}
      <div className="page-head">
        <div>
          <h1>👤 User Profile</h1>
          <p>
            Manage your personal information and profile photo.
          </p>
        </div>

        <button
          className="btn primary"
          onClick={saveProfile}
          disabled={saving}
        >
          <Save size={16} />

          {saving ? "Saving..." : "Save Profile"}
        </button>
      </div>

      {/* SUCCESS MESSAGE */}
      {saved && (
        <div className="success-box">
          ✓ Profile saved successfully. Your changes are stored permanently.
        </div>
      )}

      {/* ERROR MESSAGE */}
      {error && (
        <div className="error-box">
          ⚠ {error}
        </div>
      )}

      {/* PROFILE CARD */}
      <div className="profile-layout card">

        {/* PHOTO SECTION */}
        <div className="avatar-editor">

          <div className="big-avatar">

            {photoPreview ? (
              <img
                src={photoPreview}
                alt="Profile"
              />
            ) : (
              <User size={52} />
            )}

          </div>

          <button
            type="button"
            className="btn secondary"
            onClick={() => fileInputRef.current?.click()}
          >
            <Camera size={16} />

            {photoPreview
              ? "Change Photo"
              : "Add Profile Photo"}
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/jpg,image/webp"
            hidden
            onChange={handlePhotoChange}
          />

          <p className="profile-photo-help">
            JPG, PNG or WEBP • Maximum 2 MB
          </p>
        </div>

        {/* FORM */}
        <div className="form-grid profile-form">

          {/* FULL NAME */}
          <label>
            <span>
              <User size={14} />
              Full Name
            </span>

            <input
              type="text"
              value={form.name}
              placeholder="Enter your full name"
              onChange={(e) =>
                handleChange("name", e.target.value)
              }
            />
          </label>

          {/* EMAIL */}
          <label>
            <span>
              <Mail size={14} />
              Email Address
            </span>

            <input
              type="email"
              value={form.email}
              placeholder="Enter your email"
              onChange={(e) =>
                handleChange("email", e.target.value)
              }
            />
          </label>

          {/* PHONE */}
          <label>
            <span>
              <Phone size={14} />
              Phone Number
            </span>

            <input
              type="tel"
              value={form.phone}
              placeholder="+91 XXXXX XXXXX"
              onChange={(e) =>
                handleChange("phone", e.target.value)
              }
            />
          </label>

          {/* HOME NETWORK */}
          <label>
            <span>
              <Wifi size={14} />
              Home Network
            </span>

            <input
              type="text"
              value={form.network}
              placeholder="Home network"
              onChange={(e) =>
                handleChange("network", e.target.value)
              }
            />
          </label>

        </div>
      </div>

      {/* ACCOUNT INFORMATION */}
      <div className="card profile-info-card">

        <h3>🔐 Profile Information</h3>

        <div className="profile-info-grid">

          <div>
            <span>Account Type</span>
            <strong>Administrator</strong>
          </div>

          <div>
            <span>Network</span>
            <strong>{form.network}</strong>
          </div>

          <div>
            <span>Profile Status</span>
            <strong className="profile-active">
              ● Active
            </strong>
          </div>

        </div>

      </div>

    </div>
  );
}