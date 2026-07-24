import { useMemo, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Hand,
  History,
  LayoutDashboard,
  LogOut,
  Search,
  User,
  Users,
  KeyRound,
  ChevronDown,
  Archive, // Imported for the dropdown arrow indicator
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { useAuth } from "../../hooks/authHooks";
import hfsLogo from "../../assets/images/hfs-logo.png";
import ChangePasswordModal from "@/pages/ChangePasswordModal";

const Layout = ({ children }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false); // State to track dropdown open/close for arrow animation

  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const currentUser = useMemo(
    () => ({
      name: user?.name || user?.user_name || user?.user_id || "Operations User",
      role: user?.role || "Operations Team",
    }),
    [user],
  );
  const navSections = [
    {
      label: "Overview",
      items: [
        {
          label: "Dashboard",
          path: "/dashboard",
          icon: LayoutDashboard,
        },
      ],
    },
    {
      label: "Operations",
      items: [
        {
          label: "Pulled Cases",
          path: "/my-pulled-cases",
          icon: Hand,
        },
        {
          label: "Archive",
          path: "/archive-cases",
          icon: Archive,
        },
      ],
    },
    ...(currentUser.role === "Admin"
      ? [
          {
            label: "Administration",
            items: [
              {
                label: "User Management",
                path: "/user-management",
                icon: Users,
              },
            ],
          },
        ]
      : []),
  ];

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const handleChangePassword = () => {
    setIsPasswordModalOpen(true);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-canvas font-sans text-base text-text-primary">
      {/* SIDEBAR */}
      <aside
        className={`flex shrink-0 flex-col overflow-hidden bg-sidebar-bg text-sidebar-text transition-[width] duration-200 ${
          isCollapsed ? "w-[70px]" : "w-[180px]"
        }`}
      >
        <div className="flex h-20 flex-col justify-center border-b border-white/10 px-5">
          {!isCollapsed && (
            <>
              <div className="text-lg font-semibold text-white">HFS DAP</div>
              <div className="text-xs text-sidebar-text/60">
                Disbursement Authorization Portal
              </div>
            </>
          )}
          {isCollapsed && (
            <div className="flex h-20 items-center justify-center">
              <span className="text-lg font-bold text-accent">DA</span>
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-2 py-3">
          {navSections.map((section) => (
            <div key={section.label} className="mb-4">
              {!isCollapsed && (
                <div className="mb-2 px-2 text-2xs font-semibold uppercase tracking-[0.08em] text-sidebar-text/50">
                  {section.label}
                </div>
              )}

              <div className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      title={isCollapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        `relative flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium transition-all duration-150 ${
                          isActive
                            ? "bg-white/10 text-white before:absolute before:left-0 before:top-1 before:bottom-1 before:w-[3px] before:rounded-r-md before:bg-sidebar-accent"
                            : "text-sidebar-text hover:bg-white/10 hover:text-white"
                        }`
                      }
                    >
                      <Icon className="h-4 w-4 shrink-0" />

                      {!isCollapsed && (
                        <>
                          <span className="flex-1 truncate">{item.label}</span>
                          {item.badge && (
                            <span className="rounded-full bg-error px-2 py-0.5 text-xs font-semibold text-white">
                              {item.badge}
                            </span>
                          )}
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </aside>

      {/* MAIN SECTION */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* HEADER */}
        <header className="flex h-[55px] shrink-0 items-center gap-3 border-b border-border bg-surface px-5 shadow-sm">
          {/* Sidebar Toggle */}
          <button
            type="button"
            onClick={() => setIsCollapsed((prev) => !prev)}
            title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
            className="flex h-10 w-10 items-center justify-center rounded-md text-text-secondary transition hover:bg-canvas hover:text-text-primary"
          >
            {isCollapsed ? (
              <ChevronRight className="h-5 w-5" />
            ) : (
              <ChevronLeft className="h-5 w-5" />
            )}
          </button>

          {/* Portal Title */}
          <div className="hidden items-center gap-5 md:flex">
            <img
              src={hfsLogo}
              alt="HFS"
              className="h-12 w-auto object-contain"
            />
            <div>
              <div className="text-lg font-semibold text-text-primary">
                Disbursement Authorization Portal
              </div>
              <div className="text-xs text-text-muted">
                Manual Loan Processing & Case Authorization
              </div>
            </div>
          </div>

          {/* Right Side */}
          <div className="ml-auto flex items-center gap-2">
            {/* User Dropdown Section */}
            <DropdownMenu onOpenChange={setIsDropdownOpen}>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className={`hidden items-center gap-3 rounded-lg border px-3 py-1.5 text-left outline-none transition-all duration-200 select-none cursor-pointer md:flex shadow-sm
                    ${
                      isDropdownOpen
                        ? "border-primary bg-canvas ring-2 ring-primary/10 text-text-primary"
                        : "border-border bg-surface text-text-secondary hover:border-text-muted hover:bg-canvas/50 hover:text-text-primary active:scale-[0.98]"
                    }`}
                >
                  {/* User Initials Avatar */}
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-accent transition-transform duration-200">
                    {currentUser.name.slice(0, 2).toUpperCase()}
                  </div>

                  {/* Identity Context */}
                  <div className="leading-tight">
                    <div className="max-w-32 truncate text-sm font-semibold tracking-wide text-text-primary">
                      {currentUser.name}
                    </div>
                    <div className="text-2xs text-text-muted font-medium mt-0.5">
                      {currentUser.role}
                    </div>
                  </div>

                  {/* Dropdown Indicator Arrow */}
                  <ChevronDown
                    className={`h-4 w-4 text-text-muted shrink-0 transition-transform duration-200 ease-in-out ml-1
                      ${isDropdownOpen ? "rotate-180 text-text-primary" : "rotate-0"}`}
                  />
                </button>
              </DropdownMenuTrigger>

              <DropdownMenuGroup>
                <DropdownMenuContent
                  align="end"
                  className="w-52 bg-surface border-border p-1 shadow-md rounded-lg mt-1 animate-in fade-in-50 slide-in-from-top-1"
                >
                  <DropdownMenuLabel className="text-xs text-text-muted font-normal px-2 py-1.5">
                    My Account
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-border mx-1" />

                  {/* Change Password Item */}
                  <DropdownMenuItem
                    onClick={handleChangePassword}
                    className="flex items-center gap-2 text-sm text-text-primary cursor-pointer px-2 py-2 rounded-md transition-colors focus:bg-canvas focus:text-text-primary outline-none"
                  >
                    <KeyRound className="h-4 w-4 text-text-secondary" />
                    <span className="font-medium">Change Password</span>
                  </DropdownMenuItem>

                  <DropdownMenuSeparator className="bg-border mx-1" />

                  {/* Logout Item */}
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="flex items-center gap-2 text-sm text-error cursor-pointer px-2 py-2 rounded-md transition-colors focus:bg-error/10 focus:text-error outline-none"
                  >
                    <LogOut className="h-4 w-4" />
                    <span className="font-semibold">Logout</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenuGroup>
            </DropdownMenu>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="flex-1 overflow-y-auto p-2 sm:p-4">{children}</main>
      </div>

      <ChangePasswordModal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
      />
    </div>
  );
};

export default Layout;
