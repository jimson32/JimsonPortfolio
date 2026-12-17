import { cleanPath } from "../seo";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { navItems, person, socials } from "../data";
import { Icon, NAV_ICONS, SOCIAL_ICONS } from "../icons";
import { openViber } from "../viber";

const EASE = [0.22, 1, 0.36, 1];

/* The nav item for the current page is highlighted. */
function useActivePage() {
  const { pathname } = useLocation();
  return navItems.find((n) => n.path === cleanPath(pathname))?.id;
}

function NavList({ active, onNavigate, layoutKey }) {
  return (
    <ul className="nav-list">
      {navItems.map((item) => {
        const isActive = active === item.id;
        return (
          <li key={item.id}>
            <Link
              to={item.path}
              className={`nav-item${isActive ? " is-active" : ""}`}
              aria-current={isActive ? "page" : undefined}
              onClick={onNavigate}
            >
              {isActive && (
                <motion.span
                  layoutId={`nav-pill-${layoutKey}`}
                  className="nav-item__pill"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
              <Icon
                name={NAV_ICONS[item.id]}
                size={26}
                weight={isActive ? "fill" : "regular"}
                className="nav-item__icon"
              />
              <span className="nav-item__label">{item.label}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function Socials() {
  return (
    <ul className="profile__socials" aria-label="Social links">
      {socials.map((s) => (
        <li key={s.id}>
          <motion.a
            href={s.href}
            onClick={s.id === "viber" ? openViber : undefined}
            aria-label={s.label}
            title={s.label}
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.92 }}
            {...(s.href.startsWith("http")
              ? { target: "_blank", rel: "noopener noreferrer" }
              : {})}
          >
            <Icon name={SOCIAL_ICONS[s.id]} size={24} weight="fill" />
          </motion.a>
        </li>
      ))}
    </ul>
  );
}

/* Photo, name, handle and social buttons at the top of the sidebar. */
function Profile() {
  return (
    <div className="profile">
      <Link
        to="/"
        className="profile__photo"
        aria-label={`${person.name} — home`}
      >
        <img
          src="/assets/jimson.png"
          alt=""
          width="480"
          height="800"
          decoding="async"
        />
      </Link>
      <p className="profile__name">{person.name}</p>
      <p className="profile__handle">{person.handle}</p>
      <p className="profile__role">{person.role}</p>
      <Socials />
    </div>
  );
}

function Brand() {
  return (
    <Link to="/" className="brand" aria-label={`${person.name} — home`}>
      <img
        className="brand__photo"
        src="/assets/jimson.png"
        alt=""
        width="48"
        height="48"
      />
      <span className="brand__text">
        <strong>{person.name}</strong>
        <small>{person.handle}</small>
      </span>
    </Link>
  );
}

export default function Sidebar() {
  const active = useActivePage();
  const [open, setOpen] = useState(false);
  const menuButton = useRef(null);
  const drawer = useRef(null);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);

  // Escape closes the drawer; focus moves into it on open and back on close.
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    drawer.current?.querySelector("a, button")?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      menuButton.current?.focus();
    };
  }, [open]);

  return (
    <>
      {/* Desktop: fixed left sidebar */}
      <motion.aside
        className="sidebar"
        aria-label="Profile and site navigation"
        initial={{ x: -40, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: EASE }}
      >
        <Profile />
        <nav aria-label="Main" className="sidebar__nav">
          <NavList active={active} layoutKey="desk" />
        </nav>
        <div className="sidebar__bottom">
          <p className="sidebar__copy">
            © <span suppressHydrationWarning>{new Date().getFullYear()}</span>{" "}
            {person.name}
          </p>
        </div>
      </motion.aside>

      {/* Mobile / tablet: top bar + slide-in drawer */}
      <header className="topbar">
        <Brand />
        <button
          ref={menuButton}
          type="button"
          className="menu-button"
          aria-expanded={open}
          aria-controls="mobile-drawer"
          onClick={() => setOpen(true)}
        >
          <Icon name="List" size={28} /> Menu
        </button>
      </header>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            <motion.div
              id="mobile-drawer"
              ref={drawer}
              className="drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.4, ease: EASE }}
            >
              <div className="drawer__head">
                <button
                  type="button"
                  className="icon-button"
                  aria-label="Close menu"
                  onClick={() => setOpen(false)}
                >
                  <Icon name="X" size={28} />
                </button>
              </div>
              <Profile />
              <nav aria-label="Main" className="sidebar__nav">
                <NavList
                  active={active}
                  layoutKey="mobile"
                  onNavigate={() => setOpen(false)}
                />
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
