import { useState, useEffect } from "react";
import vedalexLogo from "../assets/vedalex-logo.png";
import "../styles/Navbar.css";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("home");

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 25);

      // Dynamic active section detection
      const sectionIds = [
        "home",
        "about",
        "products",
        "applications",
        "quality",
        "faq",
        "contact",
      ];
      const scrollPosition = window.scrollY + 180;

      for (let i = sectionIds.length - 1; i >= 0; i--) {
        const el = document.getElementById(sectionIds[i]);
        if (el && el.offsetTop <= scrollPosition) {
          setActiveSection(sectionIds[i]);
          break;
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "Home", href: "#home", id: "home" },
    { name: "About", href: "#about", id: "about" },
    { name: "Products", href: "#products", id: "products" },
    { name: "Applications", href: "#applications", id: "applications" },
    { name: "Quality", href: "#quality", id: "quality" },
    { name: "FAQ", href: "#faq", id: "faq" },
    { name: "Contact", href: "#contact", id: "contact" },
  ];

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const handleNavClick = (id) => {
    setActiveSection(id);
    closeMenu();
  };

  return (
    <header className={`vedalex-header ${scrolled ? "is-scrolled" : ""}`}>
      {/* MAIN NAVBAR */}
      <div className="vedalex-navbar">
        {/* LOGO */}
        <a
          href="#home"
          className="vedalex-logo"
          aria-label="Vedalex home"
          onClick={() => handleNavClick("home")}
        >
          <img
            src={vedalexLogo}
            alt="VEDALEX - Glow Smarter - FR-PVC Insulated Industrial Cables"
            className="vedalex-logo-image"
          />
        </a>

        {/* MOBILE MENU BUTTON */}
        <button
          type="button"
          className={`vedalex-menu-toggle ${menuOpen ? "is-open" : ""}`}
          onClick={() => setMenuOpen((previous) => !previous)}
          aria-label={
            menuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={menuOpen}
          aria-controls="vedalex-navigation"
        >
          <span className="toggle-icon-line line-1"></span>
          <span className="toggle-icon-line line-2"></span>
          <span className="toggle-icon-line line-3"></span>
        </button>

        {/* NAVIGATION LINKS */}
        <nav
          id="vedalex-navigation"
          className={`vedalex-nav-links ${menuOpen ? "is-open" : ""}`}
          aria-label="Main navigation"
        >
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              className={`nav-link ${activeSection === link.id ? "active" : ""}`}
              onClick={() => handleNavClick(link.id)}
            >
              <span>{link.name}</span>
            </a>
          ))}
        </nav>

        {/* ENQUIRY BUTTON */}
        <a
          className="vedalex-enquiry-button"
          href="#contact"
          onClick={() => handleNavClick("contact")}
        >
          <span>Product Enquiry</span>
          <span className="enquiry-arrow">↗</span>
        </a>
      </div>
    </header>
  );
}

export default Navbar;
