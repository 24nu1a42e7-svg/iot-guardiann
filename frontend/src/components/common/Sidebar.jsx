// FILE 5
// frontend/src/components/common/Sidebar.jsx
//
// Attack Simulation, Recommendations and Reports removed.

import {
  NavLink,
  useNavigate,
} from "react-router-dom";

import {
  LayoutDashboard,
  Smartphone,
  Search,
  Activity,
  ShieldAlert,
  Bell,
  Brain,
  BarChart3,
  ShieldCheck,
  Network,
  History,
  Globe,
  Plug,
  MessageSquare,
  Settings,
  User,
  LogOut,
} from "lucide-react";


const groups = [

  {
    title: "Overview",

    items: [
      [
        "Dashboard",
        "/dashboard",
        LayoutDashboard,
      ],
    ],
  },

  {
    title: "Devices",

    items: [
      [
        "All Devices",
        "/devices",
        Smartphone,
      ],

      [
        "Device Security",
        "/device-security",
        ShieldCheck,
      ],

      [
        "Device Discovery",
        "/discovery",
        Search,
      ],
    ],
  },

  {
    title: "Network",

    items: [
      [
        "Traffic Monitor",
        "/traffic",
        Activity,
      ],

      [
        "Topology",
        "/topology",
        Network,
      ],

      [
        "IP Analysis",
        "/ip-analysis",
        Globe,
      ],

      [
        "Port Monitor",
        "/port-monitoring",
        Plug,
      ],
    ],
  },

  {
    title: "AI / ML",

    items: [
      [
        "Anomaly Detection",
        "/ai-insights",
        Brain,
      ],

      [
        "ML Performance",
        "/ml-performance",
        Brain,
      ],
    ],
  },

  {
    title: "Security",

    items: [
      [
        "Threat Detection",
        "/threats",
        ShieldAlert,
      ],

      [
        "Alerts",
        "/alerts",
        Bell,
      ],

      [
        "Security Score",
        "/security-score",
        ShieldCheck,
      ],
    ],
  },

  {
    title: "Analytics & Logs",

    items: [
      [
        "Analytics",
        "/analytics",
        BarChart3,
      ],

      [
        "Activity Logs",
        "/logs",
        History,
      ],

      [
        "Device History",
        "/device-history",
        History,
      ],
    ],
  },

  {
  title: "Account",
  items: [
    ["Notifications", "/notifications", Bell],
    ["Settings", "/settings", Settings],
    ["Profile", "/profile", User]
  ]
},

];


export default function Sidebar() {

  const navigate =
    useNavigate();


  const logout = () => {

    localStorage.removeItem(
      "iotGuardianUser"
    );

    navigate(
      "/login"
    );
  };


  return (

    <aside className="sidebar">

      <div className="brand">

        <div className="brand-icon">
          🛡️
        </div>

        <div>
          <b>
            IoT Guardian
          </b>

          <small>
            AI Network Security
          </small>
        </div>

      </div>


      <div className="live-pill">
        <span />
        Backend connected
      </div>


      {groups.map(
        (group) => (

          <div
            className="nav-group"
            key={group.title}
          >

            <div className="nav-title">
              {group.title}
            </div>


            {group.items.map(
              ([
                name,
                path,
                Icon,
              ]) => (

                <NavLink
                  key={path}
                  to={path}
                  className={({
                    isActive,
                  }) =>
                    `nav-link ${
                      isActive
                        ? "active"
                        : ""
                    }`
                  }
                >

                  <Icon size={16} />

                  <span>
                    {name}
                  </span>

                </NavLink>

              )
            )}

          </div>

        )
      )}


      <button
        className="logout-link"
        onClick={logout}
      >

        <LogOut size={16} />

        Logout

      </button>

    </aside>

  );
}