import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useState, useEffect, useRef, type ReactNode } from "react";
import {
  Home,
  BookOpen,
  Hash,
  Grid3X3,
  Gamepad2,
  Calculator,
  Shapes,
  Trophy,
  Rocket,
  Languages,
  Volume2,
  Music,
  Menu,
  X,
  UserPlus,
  LogIn,
  LogOut,
  UserCircle2,
  Crown,
  Atom,
} from "lucide-react";
import { PremiumPopup } from "./PremiumPopup";
import { SubscriptionModal } from "./SubscriptionModal";
import { PremiumBadgeModal } from "./PremiumBadgeModal";
import { useAuth } from "../lib/auth-client";
import { useProgress } from "../lib/progress";
import logo from "@/assets/logo.png";
import avatarBoy from "@/assets/avatar_boy.png";
import avatarGirl from "@/assets/avatar_girl.png";

const navItems = [
  { path: "/", label: "Home", icon: Home, color: "text-kid-blue" },
  { path: "/alphabets", label: "ABC", icon: BookOpen, color: "text-kid-green" },
  { path: "/numbers", label: "123", icon: Hash, color: "text-kid-orange" },
  { path: "/telugu", label: "తెలుగు", icon: Languages, color: "text-kid-blue" },
  { path: "/math", label: "Math", icon: Calculator, color: "text-kid-teal" },
  { path: "/tables", label: "Tables", icon: Grid3X3, color: "text-kid-purple" },
  { path: "/shapes", label: "Shapes", icon: Shapes, color: "text-kid-red" },
  { path: "/virtuallabs", label: "3D Labs", icon: Atom, color: "text-cyan-500" },
  { path: "/solarsystem", label: "Space", icon: Rocket, color: "text-indigo-500" },
  { path: "/playzone", label: "PlayZone", icon: Gamepad2, color: "text-kid-pink" },
  { path: "/rewards", label: "Rewards", icon: Trophy, color: "text-kid-yellow" },
  { path: "/signup", label: "Sign Up", icon: UserPlus, color: "text-kid-purple" },
] as const;

const landingSections = [
  { id: "about", label: "About Us" },
  { id: "stories", label: "Stories" },
  { id: "features", label: "Features" },
  { id: "contact", label: "Contact" },
] as const;

const FloatingParticles = () => {
  const emojis = ["⭐", "🌈", "✨", "🎈", "🦋", "💫", "🎀"];
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {emojis.map((emoji, i) => (
        <motion.div
          key={i}
          className="absolute text-2xl opacity-20"
          initial={{ x: `${10 + ((i * 12) % 80)}%`, y: `110%` }}
          animate={{
            y: "-10%",
            x: `${10 + ((i * 12) % 80) + Math.sin(i) * 10}%`,
            rotate: [0, 360],
          }}
          transition={{ duration: 15 + i * 3, repeat: Infinity, ease: "linear", delay: i * 2 }}
        >
          {emoji}
        </motion.div>
      ))}
    </div>
  );
};

const Layout = ({ children }: { children: ReactNode }) => {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const { isAuthenticated, username, gender, isLoading, logout } = useAuth();
  const progress = useProgress();
  const isActivePremium =
    progress.isPremium &&
    !!progress.subscriptionExpiryDate &&
    new Date(progress.subscriptionExpiryDate).getTime() > Date.now();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isSubscriptionModalOpen, setIsSubscriptionModalOpen] = useState(false);
  const [isPremiumBadgeOpen, setIsPremiumBadgeOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  const getAvatar = () => {
    if (gender === "girl" || gender === "female") return avatarGirl;
    return avatarBoy;
  };

  // Close menus whenever route changes
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsProfileMenuOpen(false);
  }, [pathname]);

  // Close profile dropdown on outside click
  useEffect(() => {
    if (!isProfileMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setIsProfileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isProfileMenuOpen]);

  const handleScroll = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    setIsMobileMenuOpen(false);
    if (pathname !== "/") {
      navigate({ to: "/" });
      return;
    }
    const element = document.getElementById(id);
    if (element) {
      const headerOffset = 90;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.scrollY - headerOffset;
      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
    }
  };

  // Protect routes globally inside Layout
  useEffect(() => {
    if (!isLoading) {
      const publicPaths = ["/", "/login", "/signup"];

      if (!isAuthenticated && !publicPaths.includes(pathname)) {
        navigate({ to: "/login", replace: true });
      }

      if (isAuthenticated && (pathname === "/login" || pathname === "/signup")) {
        navigate({ to: "/profile", replace: true });
      }
    }
  }, [isLoading, isAuthenticated, pathname, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center">
          <span className="text-2xl font-display font-bold">
            <span className="text-kid-blue">L</span>
            <span className="text-kid-orange">o</span>
            <span className="text-kid-green">a</span>
            <span className="text-kid-pink">d</span>
            <span className="text-kid-purple">i</span>
            <span className="text-kid-teal">n</span>
            <span className="text-kid-red">g</span>
            <span className="text-kid-yellow">.</span>
            <span className="text-kid-blue">.</span>
            <span className="text-kid-green">.</span>
          </span>
        </div>
      </div>
    );
  }

  const displayNavItems = isAuthenticated
    ? navItems.filter((item) => item.path !== "/signup")
    : navItems.filter((item) => item.path === "/" || item.path === "/signup");

  return (
    <div className="min-h-screen w-full max-w-full bg-background relative overflow-x-clip flex flex-col">
      {pathname !== "/virtuallabs" && <FloatingParticles />}
      <PremiumPopup />
      <SubscriptionModal
        isOpen={isSubscriptionModalOpen}
        onClose={() => setIsSubscriptionModalOpen(false)}
      />
      <PremiumBadgeModal
        isOpen={isPremiumBadgeOpen}
        onClose={() => setIsPremiumBadgeOpen(false)}
      />

      {pathname !== "/dashboard" && (
        <motion.nav
          initial={{ y: -80 }}
          animate={{ y: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="sticky top-0 lg:top-3 z-50 w-full lg:w-[calc(100%-2rem)] lg:max-w-[1440px] lg:mx-auto backdrop-blur-xl bg-card/90 border-b lg:border lg:rounded-full shadow-lg transition-all"
        >
          <div className="w-full px-3 sm:px-4 lg:px-5 py-2 flex items-center justify-between gap-2 sm:gap-3 min-w-0">
            {/* 1. LEFT BRAND ZONE (Never shrinks or clips) */}
            <Link
              to="/"
              preload="intent"
              className="flex items-center gap-2 shrink-0 min-w-0"
            >
              <motion.div
                animate={{ rotate: [0, 8, -8, 0] }}
                transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                className="shrink-0"
              >
                <img
                  src={logo}
                  alt="KinderKidsSpace Logo"
                  width="40"
                  height="40"
                  loading="lazy"
                  className="h-9 sm:h-10 w-auto object-contain"
                />
              </motion.div>
              <span className="font-display font-extrabold text-base sm:text-lg xl:text-xl tracking-tight whitespace-nowrap bg-[linear-gradient(to_right,#F43F5E,#F97316,#EAB308,#22C55E,#3B82F6,#8B5CF6,#D946EF)] bg-clip-text text-transparent drop-shadow-sm">
                KinderKidsSpace
              </span>
            </Link>

            {/* 2. CENTER NAV LINKS ZONE (Strictly bounded inside navbar, scrollable if needed on compact laptops!) */}
            <div className="hidden lg:flex flex-1 min-w-0 items-center justify-center overflow-hidden">
              {!isAuthenticated ? (
                <div className="flex items-center gap-4 xl:gap-6">
                  <button
                    onClick={() => {
                      if (pathname !== "/") navigate({ to: "/" });
                      else window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="font-bold text-sm text-[#6366F1] border-b-2 border-[#6366F1] pb-0.5 whitespace-nowrap cursor-pointer"
                  >
                    Home
                  </button>
                  {landingSections.map((sec) => (
                    <a
                      key={sec.id}
                      href={`#${sec.id}`}
                      onClick={(e) => handleScroll(e, sec.id)}
                      className="font-bold text-sm text-[#1E293B] hover:text-[#6366F1] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {sec.label}
                    </a>
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-0.5 xl:gap-1 overflow-x-auto max-w-full px-1 py-0.5">
                  {displayNavItems.map((item) => {
                    const isActive = pathname === item.path;
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        preload="intent"
                        className="shrink-0"
                      >
                        <motion.div
                          whileHover={{ scale: 1.05, y: -1 }}
                          whileTap={{ scale: 0.96 }}
                          className={`flex items-center gap-1 px-2 xl:px-2.5 py-1.5 rounded-xl font-display text-xs xl:text-[13px] font-semibold whitespace-nowrap transition-colors ${
                            isActive
                              ? "bg-primary/12 text-primary shadow-2xs"
                              : "text-muted-foreground hover:text-foreground hover:bg-muted"
                          }`}
                        >
                          <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? item.color : ""}`} />
                          <span>{item.label}</span>
                        </motion.div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 3. RIGHT ACTIONS ZONE (Desktop Auth/Profile + Mobile/Tablet Menu Trigger) */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {!isAuthenticated ? (
                <Link to="/login" preload="intent" className="hidden lg:block">
                  <motion.div
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    className="bg-[#6366F1] text-white px-5 py-2 rounded-full font-bold text-sm shadow-md flex items-center gap-1.5 hover:bg-[#4F46E5] transition-colors whitespace-nowrap"
                  >
                    Log In ⭐
                  </motion.div>
                </Link>
              ) : (
                <div className="hidden lg:flex items-center gap-1.5 xl:gap-2 relative" ref={profileRef}>
                  <motion.button
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() =>
                      isActivePremium
                        ? setIsPremiumBadgeOpen(true)
                        : setIsSubscriptionModalOpen(true)
                    }
                    className={`flex items-center gap-1.5 px-2.5 xl:px-3 py-1.5 rounded-full transition-colors group cursor-pointer shrink-0 ${
                      isActivePremium
                        ? "bg-gradient-to-r from-amber-400/30 to-yellow-500/30 border border-amber-400/50 hover:from-amber-400/40 hover:to-yellow-500/40"
                        : "bg-gradient-to-r from-amber-400/20 to-yellow-500/20 border border-amber-400/30 hover:from-amber-400/30 hover:to-yellow-500/30"
                    }`}
                    title={isActivePremium ? "View Premium Subscription" : "Upgrade to Premium"}
                  >
                    <Crown
                      className={`w-4 h-4 shrink-0 group-hover:scale-110 transition-transform ${
                        isActivePremium
                          ? "text-amber-500 drop-shadow-[0_0_6px_rgba(245,158,11,0.8)]"
                          : "text-amber-500"
                      }`}
                    />
                    <span className="font-display font-bold text-xs text-amber-600 dark:text-amber-400 hidden 2xl:inline whitespace-nowrap">
                      {isActivePremium ? "Premium ✓" : "Premium"}
                    </span>
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                    className="flex items-center gap-1.5 px-2 py-1 bg-kid-blue/10 hover:bg-kid-blue/20 transition-colors border border-kid-blue/20 rounded-full cursor-pointer focus:outline-none shrink-0"
                  >
                    <div className="w-7 h-7 rounded-full bg-white flex items-center justify-center overflow-hidden border border-kid-blue/20 shrink-0">
                      <img
                        src={getAvatar()}
                        alt="User Profile Avatar"
                        width="28"
                        height="28"
                        loading="lazy"
                        className="w-[120%] h-[120%] object-cover pt-1"
                      />
                    </div>
                    <span className="font-display font-bold text-xs xl:text-sm text-foreground max-w-[84px] xl:max-w-[110px] truncate">
                      {username || "Kid"}
                    </span>
                  </motion.button>

                  {isProfileMenuOpen && (
                    <div className="absolute right-0 top-full mt-2 w-48 bg-card border border-border rounded-2xl shadow-xl py-2 z-50">
                      <Link
                        to="/profile"
                        onClick={() => setIsProfileMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2 hover:bg-muted font-display text-sm text-foreground transition-colors"
                      >
                        <UserCircle2 className="w-4 h-4 text-kid-blue" />
                        View Profile
                      </Link>
                      <button
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          logout();
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2 hover:bg-muted font-display text-sm text-foreground transition-colors cursor-pointer"
                      >
                        <LogOut className="w-4 h-4 text-kid-red" />
                        Log Out
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Compact Mobile/Tablet Quick Actions (< lg) */}
              {isAuthenticated && (
                <button
                  onClick={() =>
                    isActivePremium
                      ? setIsPremiumBadgeOpen(true)
                      : setIsSubscriptionModalOpen(true)
                  }
                  className="lg:hidden p-2 rounded-full bg-amber-400/20 border border-amber-400/35 text-amber-500 cursor-pointer"
                  aria-label="Premium"
                >
                  <Crown className="w-4 h-4" />
                </button>
              )}

              {!isAuthenticated && (
                <Link
                  to="/login"
                  preload="intent"
                  className="lg:hidden bg-[#6366F1] text-white px-3.5 py-1.5 rounded-full font-bold text-xs shadow-sm whitespace-nowrap"
                >
                  Log In
                </Link>
              )}

              <button
                className="lg:hidden p-2 rounded-xl hover:bg-muted text-foreground focus:outline-none transition-transform active:scale-95 cursor-pointer"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                aria-label="Toggle navigation menu"
                aria-expanded={isMobileMenuOpen}
              >
                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>

          {/* RESPONSIVE MOBILE & TABLET MENU DRAWER (< lg) */}
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden border-t border-border bg-card/98 backdrop-blur-xl max-h-[calc(100dvh-4.25rem)] overflow-y-auto"
            >
              <div className="p-4 flex flex-col gap-3">
                {!isAuthenticated ? (
                  <div className="flex flex-col gap-1">
                    <button
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        if (pathname !== "/") navigate({ to: "/" });
                        else window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl font-display text-base font-semibold text-primary bg-primary/10 text-left cursor-pointer"
                    >
                      <Home className="w-5 h-5 text-kid-blue" />
                      <span>Home</span>
                    </button>
                    {landingSections.map((sec) => (
                      <a
                        key={sec.id}
                        href={`#${sec.id}`}
                        onClick={(e) => handleScroll(e, sec.id)}
                        className="flex items-center gap-3 px-4 py-3 rounded-xl font-display text-base font-semibold text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                      >
                        <span>{sec.label}</span>
                      </a>
                    ))}
                    <Link
                      to="/login"
                      preload="intent"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="mt-2 flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-display text-base font-bold bg-[#6366F1] text-white shadow-md"
                    >
                      <LogIn className="w-5 h-5" />
                      <span>Log In ⭐</span>
                    </Link>
                  </div>
                ) : (
                  <>
                    {/* Clean 2-col (phone) / 3-col (tablet) Nav Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {displayNavItems.map((item) => {
                        const isActive = pathname === item.path;
                        const Icon = item.icon;
                        return (
                          <Link
                            key={item.path}
                            to={item.path}
                            preload="intent"
                            onClick={() => setIsMobileMenuOpen(false)}
                            className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-display text-sm font-semibold transition-colors ${
                              isActive
                                ? "bg-primary/12 text-primary shadow-2xs"
                                : "bg-muted/40 text-muted-foreground hover:text-foreground hover:bg-muted"
                            }`}
                          >
                            <Icon className={`w-4 h-4 shrink-0 ${item.color}`} />
                            <span className="truncate">{item.label}</span>
                          </Link>
                        );
                      })}
                    </div>

                    {/* User Profile, Premium & Logout Row */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pt-3 border-t border-border">
                      <Link
                        to="/profile"
                        preload="intent"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 hover:bg-muted rounded-xl transition-colors cursor-pointer"
                      >
                        <div className="w-8 h-8 rounded-full bg-white overflow-hidden border border-kid-blue/25 shrink-0">
                          <img
                            src={getAvatar()}
                            alt="User Avatar"
                            className="w-[120%] h-[120%] object-cover pt-1"
                          />
                        </div>
                        <span className="font-display font-bold text-base text-foreground truncate">
                          {username || "Kid"}
                        </span>
                      </Link>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setIsMobileMenuOpen(false);
                            if (isActivePremium) setIsPremiumBadgeOpen(true);
                            else setIsSubscriptionModalOpen(true);
                          }}
                          className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400/20 border border-amber-400/40 font-display font-bold text-sm text-amber-700 dark:text-amber-300 cursor-pointer"
                        >
                          <Crown className="w-4 h-4 text-amber-500" />
                          <span>{isActivePremium ? "Premium ✓" : "Premium"}</span>
                        </button>

                        <button
                          onClick={() => {
                            logout();
                            setIsMobileMenuOpen(false);
                          }}
                          className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-muted hover:bg-destructive/10 font-display text-sm font-semibold text-foreground hover:text-destructive transition-colors cursor-pointer"
                        >
                          <LogOut className="w-4 h-4 text-kid-red" />
                          <span>Log Out</span>
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </motion.nav>
      )}

      <motion.main
        key={pathname}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -12 }}
        transition={{ duration: 0.12, ease: "easeOut" }}
        className="relative z-10 flex-1 w-full max-w-full"
      >
        {children}
      </motion.main>

      {pathname !== "/dashboard" && pathname !== "/virtuallabs" && (
        <footer className="relative z-10 border-t border-border bg-card/85 backdrop-blur-md mt-10 w-full">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-8 lg:gap-10">
              {/* Brand & Description */}
              <div className="col-span-2 lg:col-span-1 flex flex-col items-center lg:items-start text-center lg:text-left">
                <Link to="/" preload="intent" className="flex items-center gap-2 mb-3">
                  <img
                    src={logo}
                    alt="KinderKidsSpace Logo"
                    className="h-16 sm:h-20 w-auto object-contain"
                  />
                </Link>
                <p className="text-muted-foreground font-body text-sm max-w-xs">
                  Making learning fun, interactive, and engaging for little champions everywhere!
                </p>
              </div>

              {/* Quick Links */}
              <div className="col-span-1 flex flex-col items-start text-left">
                <h3 className="font-display font-bold text-foreground text-base sm:text-lg mb-3 flex items-center gap-2">
                  🚀 Quick Links
                </h3>
                <div className="flex flex-col gap-2.5">
                  {navItems.slice(0, 5).map((item) => (
                    <Link
                      key={item.path}
                      to={item.path}
                      className="text-muted-foreground hover:text-primary font-body text-sm transition-colors flex items-center gap-2 group"
                    >
                      <item.icon
                        className={`w-4 h-4 shrink-0 ${item.color} group-hover:scale-110 transition-transform`}
                      />
                      <span>{item.label}</span>
                    </Link>
                  ))}
                </div>
              </div>

              {/* More Games */}
              <div className="col-span-1 flex flex-col items-start text-left">
                <h3 className="font-display font-bold text-foreground text-base sm:text-lg mb-3 flex items-center gap-2">
                  🎯 More Games
                </h3>
                <div className="flex flex-col gap-2.5">
                  {navItems.slice(5).map((item) => (
                    <Link
                      key={item.path}
                      to={item.path}
                      className="text-muted-foreground hover:text-primary font-body text-sm transition-colors flex items-center gap-2 group"
                    >
                      <item.icon
                        className={`w-4 h-4 shrink-0 ${item.color} group-hover:scale-110 transition-transform`}
                      />
                      <span>{item.label}</span>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Features */}
              <div className="col-span-2 lg:col-span-1 flex flex-col items-center lg:items-start text-center lg:text-left">
                <h3 className="font-display font-bold text-foreground text-base sm:text-lg mb-3 flex items-center gap-2">
                  ⭐ Features
                </h3>
                <ul className="grid grid-cols-2 lg:grid-cols-1 gap-2.5 text-muted-foreground font-body text-sm">
                  <li className="flex items-center gap-2">
                    <Volume2 className="w-4 h-4 shrink-0 text-kid-blue" /> Voice assistance
                  </li>
                  <li className="flex items-center gap-2">
                    <Music className="w-4 h-4 shrink-0 text-kid-pink" /> Sound effects
                  </li>
                  <li className="flex items-center gap-2">
                    <Gamepad2 className="w-4 h-4 shrink-0 text-kid-green" /> Interactive games
                  </li>
                  <li className="flex items-center gap-2">
                    <Trophy className="w-4 h-4 shrink-0 text-kid-yellow" /> Progress tracking
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3">
              <p className="text-muted-foreground font-body text-xs sm:text-sm text-center sm:text-left">
                © 2026 KinderKidsSpace. All rights reserved.
              </p>
              <p className="text-muted-foreground font-body text-xs sm:text-sm text-center sm:text-right flex items-center gap-1">
                Made with <span className="text-kid-red">❤️</span> for little learners
              </p>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
};

export default Layout;
