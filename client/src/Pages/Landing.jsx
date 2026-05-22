import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/Landing.css";
import FelisasLogo from "../assets/Felisa's Logo.png";
import FacebookLogo from "../assets/facebook-logo.svg";
import InstagramLogo from "../assets/instagram-logo.svg";
import TikTokLogo from "../assets/tiktok-logo.svg";
import AddressLogo from "../assets/address-pin-location-svgrepo-com.svg";
import HoursLogo from "../assets/business-hours-svgrepo-com.svg";
import PhoneLogo from "../assets/phone-504.svg";
import EmailLogo from "../assets/mail-142.svg";
import StarRatingIcon from "../assets/star-rating-check-mark-svgrepo-com.svg";

const CATEGORIES = [
  "All",
  "Caffeine Classics",
  "Latte Symphony",
  "Refreshment Rhapsody",
  "Signature Sips",
  "Add-Ons",
];

export default function Landing() {
  const [menuItems, setMenuItems] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const menuCount = menuItems.length;
  const navigate = useNavigate();

  const storedUser = localStorage.getItem("adminUser");
  const user = storedUser ? JSON.parse(storedUser) : null;

  useEffect(() => {
    axios
      .get("http://localhost:3001/menu")
      .then((res) => setMenuItems(res.data))
      .catch((err) => console.error(err));
  }, []);

  useEffect(() => {
    const sections = document.querySelectorAll(".section");
    if (sections.length === 0) return;

    const revealSection = (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("section--visible");
          observer.unobserve(entry.target);
        }
      });
    };

    const observer = new IntersectionObserver(revealSection, {
      threshold: 0.15,
    });

    sections.forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, []);

  const filtered =
    activeCategory === "All"
      ? menuItems
      : menuItems.filter((item) => item.category === activeCategory);

  function handleLogout() {
    localStorage.removeItem("adminUser");
    localStorage.removeItem("adminToken");
    window.location.reload();
  }

  function handleAdminPanel() {
    if (user?.role === "admin") {
      navigate("/admin");
    }
  }

  return (
    <div className="landing-page">
      {/* NAVBAR */}
      <nav className="landing-navbar">
        <div className="landing-brand">
          <div className="brand-icon">
            <img
              src={FelisasLogo}
              alt="Felisa's Grind and Brew logo"
              className="brand-image"
            />
          </div>
          <div className="landing-brand-text">
            <div className="landing-title">FELISA'S</div>
            <div className="landing-subtitle">GRIND AND BREW</div>
          </div>
        </div>
        <div className="landing-navbar-actions">
          {["about", "menu", "location", "social"].map((s) => (
            <a key={s} href={`#${s}`} className="landing-navbar-link">
              {s}
            </a>
          ))}
          <div className="landing-navbar-right">
            {user && user.role === "admin" ? (
              <>
                <span className="landing-user-email">{user.email}</span>
                <button
                  onClick={handleAdminPanel}
                  className="landing-navbar-button landing-navbar-button--secondary"
                >
                  Admin Panel
                </button>
                <button
                  onClick={handleLogout}
                  className="landing-navbar-button landing-navbar-button--tertiary"
                >
                  Logout
                </button>
              </>
            ) : (
              <a
                href="/login"
                className="landing-navbar-button landing-navbar-link-button"
              >
                Admin Login
              </a>
            )}
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section className="landing-hero">
        <div className="landing-hero-tagline">
          Nueva Vizcaya's Finest Coffee
        </div>
        <h1 className="landing-hero-heading">
          <span className="hero-heading-serif">FELISA'S</span>
          <span className="hero-heading-sans">GRIND AND BREW</span>
        </h1>
        <p className="landing-hero-copy">
          Coffee doesn't ask you to keep up.
          <br />
          We just ask you to slow down.
        </p>
        <div className="landing-hero-actions">
          <a href="#menu" className="landing-button landing-button--primary">
            VIEW MENU
          </a>
          <a href="#about" className="landing-button landing-button--secondary">
            OUR STORY
          </a>
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="section section-dark">
        <div className="section-grid">
          <div>
            <div className="section-header">
              <div className="eyebrow">Our Story</div>
              <h2 className="section-intro-heading">
                A Cup Born
                <br />
                from Passion
              </h2>
            </div>
            <p className="section-copy section-copy--body">
              Felisa's Grind and Brew was born from a deep love of coffee and
              community. Nestled in the cool highlands of Nueva Vizcaya, we
              source only the finest beans and craft each drink with precision
              and heart.
            </p>
            <p className="section-copy section-copy--body">
              From our signature Felisa's Choice to the indulgent Butterball,
              every sip is an experience. Whether you take it hot or over ice,
              we brew perfection in every cup — every single day.
            </p>
          </div>
          <div className="section-card">
            <img
              src={FelisasLogo}
              alt="Felisa's Logo"
              className="section-card-logo"
            />
            <div className="stats-number">Est. 2022</div>
            <div className="section-copy section-copy--card">
              Specialty Coffee | Manual Brewing | Espresso-based
              <br />
              Rooted in Nueva Vizcaya
              <br />
              Built for people who want to understand coffee - not just drink it
            </div>
            <div className="section-card--stats">
              {[
                { value: String(menuCount), label: "Menu Items" },
                { value: "4.9", label: "Rating", icon: StarRatingIcon },
                { value: "3 yrs", label: "Serving" },
              ].map(({ value, label, icon }) => (
                <div key={label}>
                  <div className="stats-number">
                    {icon ? (
                      <>
                        <img src={icon} alt="Rating" className="stats-icon" />
                        {value}
                      </>
                    ) : (
                      value
                    )}
                  </div>
                  <div className="stats-label">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* MENU */}
      <section id="menu" className="section">
        <div className="section-header">
          <div className="eyebrow">What We Serve</div>
          <h2>Our Menu</h2>
        </div>

        <div className="category-filter">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={
                activeCategory === cat
                  ? "category-pill active"
                  : "category-pill"
              }
            >
              {cat}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">
            {menuItems.length === 0
              ? "No menu items yet. Admin can add them from the admin panel."
              : "No items in this category."}
          </div>
        ) : (
          <div className="menu-grid">
            {filtered.map((item) => (
              <div key={item._id} className="menu-card">
                {item.image ? (
                  <img
                    src={`http://localhost:3001/uploads/${item.image}`}
                    alt={item.name}
                    className="menu-card__image"
                  />
                ) : (
                  <img
                    src={FelisasLogo}
                    alt="Felisa's logo"
                    className="menu-card__image"
                  />
                )}
                <div className="menu-card__content">
                  <div className="menu-card__category">{item.category}</div>
                  <div className="menu-card__title">{item.name}</div>
                  <div className="menu-card__description">
                    {item.description}
                  </div>
                  <div className="menu-card__price-row">
                    {item.category === "Add-Ons" ? (
                      item.priceHot !== null &&
                      item.priceHot !== "" && (
                        <div className="menu-card__price-block">
                          <div className="menu-card__price-label">PRICE</div>
                          <div className="menu-card__price">
                            {Number(item.priceHot) === 0
                              ? "XX"
                              : `₱${Number(item.priceHot).toFixed(2)}`}
                          </div>
                        </div>
                      )
                    ) : (
                      <>
                        {item.priceHot !== null && item.priceHot !== "" && (
                          <div className="menu-card__price-block">
                            <div className="menu-card__price-label">HOT</div>
                            <div className="menu-card__price">
                              {Number(item.priceHot) === 0
                                ? "XX"
                                : `₱${Number(item.priceHot).toFixed(2)}`}
                            </div>
                          </div>
                        )}
                        {item.priceOverIce !== null &&
                          item.priceOverIce !== "" && (
                            <div className="menu-card__price-block">
                              <div className="menu-card__price-label">
                                OVER ICE
                              </div>
                              <div className="menu-card__price">
                                {Number(item.priceOverIce) === 0
                                  ? "XX"
                                  : `₱${Number(item.priceOverIce).toFixed(2)}`}
                              </div>
                            </div>
                          )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* LOCATION */}
      <section id="location" className="section section-dark">
        <div className="section-header">
          <div className="eyebrow">Find Us</div>
          <h2>Our Location</h2>
        </div>
        <div className="location-grid">
          <div>
            {[
              [
                AddressLogo,
                "Address",
                "#118 Provincial Road, Barangay District IV, Bayombong, Nueva Vizcaya, Philippines 3700",
              ],
              [HoursLogo, "Hours", "Daily Hours: 08:00AM - 11:00PM"],
              [PhoneLogo, "Phone", "+63 927 715 4185"],
              [EmailLogo, "Email", "felisasgb.cafe@gmail.com"],
            ].map(([icon, label, value]) => {
              const googleMapsUrl =
                "https://www.google.com/maps/search/?api=1&query=118+Provincial+Road+Barangay+District+IV+Bayombong+Nueva+Vizcaya+Philippines";
              const isAddress = label === "Address";
              const isEmail = label === "Email";
              const gmailComposeUrl =
                "https://mail.google.com/mail/?view=cm&fs=1&to=felisasgb.cafe@gmail.com";
              return (
                <div key={label} className="info-card">
                  <img
                    src={icon}
                    alt={label}
                    className={
                      label === "Hours"
                        ? "info-card-icon info-card-icon--hours"
                        : "info-card-icon"
                    }
                  />
                  <div>
                    <div className="info-card-title">{label}</div>
                    <div className="info-card-value">
                      {isAddress ? (
                        <a
                          href={googleMapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="location-link"
                        >
                          {value}
                        </a>
                      ) : isEmail ? (
                        <a
                          href={gmailComposeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="location-link"
                        >
                          {value}
                        </a>
                      ) : (
                        value
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="location-card">
            <iframe
              title="Felisa's Grind and Brew location"
              src="https://www.google.com/maps?q=16.4878245,121.1578893&z=16&output=embed"
              className="location-map"
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            <div className="location-card-content">
              <div className="info-card-title">Nueva Vizcaya</div>
              <div className="info-card-value">Philippines</div>
            </div>
          </div>
        </div>
      </section>

      {/* SOCIAL */}
      <section id="social" className="section section-center">
        <div className="eyebrow">Stay Connected</div>
        <h2>Follow Us</h2>
        <p className="section-copy">
          Follow us for daily specials, brewing tips, and behind-the-scenes
          moments.
        </p>
        <div className="social-grid">
          {[
            [
              FacebookLogo,
              "Facebook",
              "Felisa's Grind and Brew",
              "https://www.facebook.com/felisas.gb",
            ],
            [
              InstagramLogo,
              "Instagram",
              "@felisasgrindandbrew",
              "https://www.instagram.com/felisasgrindandbrew",
            ],
            [
              TikTokLogo,
              "TikTok",
              "Felisa's Grind and Brew",
              "https://www.tiktok.com/@felisasgrindandbrew",
            ],
          ].map(([icon, platform, handle, link]) => (
            <a key={platform} href={link} className="social-card">
              <div className="social-card-icon">
                <img src={icon} alt={`${platform} logo`} />
              </div>
              <div className="social-card-title">{platform}</div>
              <div className="social-card-handle">{handle}</div>
            </a>
          ))}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="page-footer">
        <div className="footer-brand">FELISA'S GRIND AND BREW</div>
        <div className="footer-text">
          © 2026 Felisa's Grind and Brew. Nueva Vizcaya, Philippines.
        </div>
      </footer>
    </div>
  );
}
