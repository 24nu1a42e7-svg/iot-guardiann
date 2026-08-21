import {
  Bell,
  UserCircle,
  ShieldCheck,
} from "lucide-react";

import {
  Link,
} from "react-router-dom";

import {
  useEffect,
  useState,
} from "react";

import { API_BASE_URL } from "../../services/api";

import {
  getUnreadCount,
} from "../../services/notificationService";

export default function Navbar() {
  const [
    count,
    setCount,
  ] = useState(
    getUnreadCount()
  );

  const [
    online,
    setOnline,
  ] = useState(false);

  const updateCount = () => {
    setCount(
      getUnreadCount()
    );
  };

  useEffect(() => {
    updateCount();

    window.addEventListener(
      "iot-notifications-updated",
      updateCount
    );

    window.addEventListener(
      "storage",
      updateCount
    );

    const timer = setInterval(
      updateCount,
      1000
    );

    fetch(API_BASE_URL + "/")
      .then((response) => {
        if (response.ok) {
          setOnline(true);
        }
      })
      .catch(() => {
        setOnline(false);
      });

    return () => {
      window.removeEventListener(
        "iot-notifications-updated",
        updateCount
      );

      window.removeEventListener(
        "storage",
        updateCount
      );

      clearInterval(timer);
    };
  }, []);

  return (
    <header className="navbar">
      <div>
        <h2>
          Home Network Security
        </h2>

        <p>
          AI-powered IoT monitoring
          and protection
        </p>
      </div>

      <div className="top-actions">
        <div
          className={`backend-chip ${
            online
              ? "online"
              : "offline"
          }`}
        >
          <span />

          {online
            ? "Backend Online"
            : "Backend Offline"}
        </div>

        <Link
          className="icon-btn notification-bell"
          to="/notifications"
          title="Notifications"
        >
          <Bell size={20} />

          {count > 0 && (
            <em>{count > 99 ? "99+" : count}</em>
          )}
        </Link>

        <Link
          className="profile-chip"
          to="/profile"
        >
          <UserCircle size={22} />

          <span>
            Thanush Kumar
          </span>
        </Link>

        <div className="protected">
          <ShieldCheck size={16} />

          Protected
        </div>
      </div>
    </header>
  );
}