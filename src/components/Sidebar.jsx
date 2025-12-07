import { toast } from "react-hot-toast";
import {
  HomeIcon,
  ChartBarIcon,
  ChatBubbleLeftRightIcon,
  UserIcon,
  ArrowRightOnRectangleIcon,
  BookOpenIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@heroicons/react/24/outline";

export default function Sidebar({
  active,
  onChange,
  collapsed,
  onToggle,
  isAuth,
}) {
  const topItems = [
    { name: "Home", icon: HomeIcon, public: true },
    { name: "Graph View", icon: ChartBarIcon, public: false },
    { name: "Chat", icon: ChatBubbleLeftRightIcon, public: false },
    { name: "Resources", icon: BookOpenIcon, public: false },
  ];

  const bottomItems = [
    { name: "Profile", icon: UserIcon, public: false },
    { name: "Logout", icon: ArrowRightOnRectangleIcon, public: false },
  ];

  const handleClick = (item) => {
    if (!item.public && !isAuth) {
      toast.error("Login or signup to continue");
      return;
    }
    if (item.name === "Logout") {
      localStorage.removeItem("token");
      toast.success("Logged out successfully");
      window.location.href = "/login";
      return;
    }
    onChange(item.name);
  };

  return (
    <div
      className={`fixed left-0 top-0 h-screen bg-white border-r shadow-md flex flex-col transition-all duration-300 z-50
      ${collapsed ? "w-20" : "w-64"}`}
    >
      {/* ✅ LOGO AREA (SIZE FIXED) */}
      <div className="flex items-center gap-3 p-4 border-b justify-center">
        <img
          src="/app_favicon_1.png"
          alt="Logo"
          className="h-10 w-10 object-contain"
        />
        {!collapsed && (
          <span className="text-lg font-bold text-cyan-600">5G NOC</span>
        )}
      </div>

      {/* ✅ TOGGLE BUTTON CENTERED */}
      <button
        onClick={onToggle}
        className="absolute top-1/2 -translate-y-1/2 -right-3 bg-white border shadow-md p-1 rounded-full hover:bg-gray-100 transition"
      >
        {collapsed ? (
          <ChevronRightIcon className="h-5 w-5 text-gray-600" />
        ) : (
          <ChevronLeftIcon className="h-5 w-5 text-gray-600" />
        )}
      </button>

      {/* ✅ TOP ITEMS */}
      <div className="flex flex-col gap-1 p-3 mt-4">
        {topItems.map((item) => (
          <SidebarItem
            key={item.name}
            item={item}
            active={active}
            collapsed={collapsed}
            onClick={() => handleClick(item)}
          />
        ))}
      </div>

      {/* ✅ BOTTOM ITEMS */}
      <div className="mt-auto p-3 flex flex-col gap-1 border-t">
        {bottomItems.map((item) => (
          <SidebarItem
            key={item.name}
            item={item}
            active={active}
            collapsed={collapsed}
            onClick={() => handleClick(item)}
          />
        ))}
      </div>
    </div>
  );
}

function SidebarItem({ item, active, collapsed, onClick }) {
  return (
    <div className="relative group">
      <button
        onClick={onClick}
        className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition
          ${
            active === item.name
              ? "bg-cyan-100 text-cyan-700"
              : "hover:bg-gray-100 text-gray-700"
          }
        `}
      >
        <item.icon className="h-5 w-5 shrink-0" />
        {!collapsed && <span>{item.name}</span>}
      </button>

      {/* ✅ TOOLTIP */}
      {collapsed && (
        <div className="absolute left-16 top-1/2 -translate-y-1/2 scale-0 group-hover:scale-100 transition bg-gray-900 text-white text-xs px-3 py-1 rounded shadow-md whitespace-nowrap z-50">
          {item.name}
        </div>
      )}
    </div>
  );
}
