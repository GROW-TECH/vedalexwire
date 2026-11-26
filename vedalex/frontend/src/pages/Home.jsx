import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useInView } from "motion/react";
import "../styles/Home.css";
import vedalexLogo from "../assets/vedalex-logo.png";
import TextReveal from "../components/TextReveal";
import { useReducedMotion } from "../hooks/useReducedMotion";
import heroImage from "../assets/hero.png";
import aboutImage from "../assets/about.png";
import { ArrowRight, ExternalLink } from "lucide-react";
/* ─── Static data (preserved from project) ─── */
const faqs = [
  {
    question: "What products does Vedalex offer?",
    answer:
      "Vedalex offers a specialized range of FR-PVC insulated industrial electrical cables engineered for power, commercial, and industrial infrastructure. Contact us for technical specifications and variants.",
  },
  {
    question: "How can I request product details and specifications?",
    answer:
      "Submit an enquiry through the contact form below or reach out directly. Our team provides comprehensive technical data sheets and compliance certifications upon request.",
  },
  {
    question: "How can I partner or place project orders with Vedalex?",
    answer:
      "Fill in the project enquiry form with your bill of quantities or project requirements, and our technical sales representatives will respond with customized proposals.",
  },
];

const highlights = [
  {
    number: "01",
    title: "Product Focus",
    description:
      "FR-PVC insulated electrical cable categories engineered for safety",
  },
  {
    number: "02",
    title: "Technical Clarity",
    description:
      "Specification-led product selection with complete technical data",
  },
  {
    number: "03",
    title: "Project Support",
    description:
      "Dedicated enquiry handling for infrastructure & industrial projects",
  },
  {
    number: "04",
    title: "Customer First",
    description:
      "Uncompromising quality commitment and transparent communication",
  },
];

const products = [
  {
    number: "01",
    title: "Product Category One",
    description:
      "Explore product information and enquire about available variants, flame retardancy ratings, and electrical specifications.",
    imageClass: "product-image-one",
  },
  {
    number: "02",
    title: "Product Category Two",
    description:
      "Request details about available conductor configurations, insulation grades, and suitability for high-load installations.",
    imageClass: "product-image-two",
  },
  {
    number: "03",
    title: "Product Category Three",
    description:
      "Contact the company for verified industrial applications, custom cable length requirements, and supply schedules.",
    imageClass: "product-image-three",
  },
];

const applications = [
  {
    number: "01",
    title: "Power & Energy",
    text: "Heavy-duty electrical infrastructure, sub-station lines, and power distribution grids.",
    image:
      "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=900&q=85",
  },
  {
    number: "02",
    title: "Manufacturing",
    text: "Industrial facilities, automated plant machinery, and demanding manufacturing environments.",
    image:
      "https://images.unsplash.com/photo-1567789884554-0b844b597180?auto=format&fit=crop&w=900&q=85",
  },
  {
    number: "03",
    title: "Commercial Spaces",
    text: "High-rise towers, commercial complexes, and critical indoor power installations.",
    image:
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=85",
  },
  {
    number: "04",
    title: "Infrastructure Projects",
    text: "Smart city electrical planning, transit hubs, and long-term public works infrastructure.",
    image:
      "https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=900&q=85",
  },
];

/* ─── Motion variants ─── */
const cardVariants = {
  initial: { opacity: 0, y: 35, scale: 0.98 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.6, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] },
  }),
};

const highlightVariants = {
  initial: { opacity: 0, y: 25 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] },
  }),
};

/* ─── Scroll-reveal wrapper ─── */
function RevealOnScroll({
  children,
  className = "",
  delay = 0,
  direction = "up",
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-6% 0px" });
  const reducedMotion = useReducedMotion();

  const dirMap = {
    up: [0, 40],
    down: [0, -40],
    left: [-40, 0],
    right: [40, 0],
  };
  const [dx, dy] = dirMap[direction] || [0, 40];

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={
        reducedMotion
          ? false
          : { opacity: 0, x: dx, y: dy, filter: "blur(4px)" }
      }
      animate={
        inView || reducedMotion
          ? { opacity: 1, x: 0, y: 0, filter: "blur(0px)" }
          : {}
      }
      transition={{ duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

/* ─── Eyebrow with indicator line ─── */
function Eyebrow({ children, className = "home-section-eyebrow" }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-5% 0px" });
  return (
    <motion.p
      ref={ref}
      className={className}
      initial={{ opacity: 0, x: -16 }}
      animate={inView ? { opacity: 1, x: 0 } : {}}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      <span className="eyebrow-accent-line" />
      {children}
    </motion.p>
  );
}

/* ─── Main page ─── */
function Home() {
  const [activeFaq, setActiveFaq] = useState(-1);
  const [form, setForm] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const reducedMotion = useReducedMotion();

  const updateForm = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setSubmitted(false);
  };

  const submitForm = async (event) => {
    event.preventDefault();

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: import.meta.env.VITE_WEB3FORMS_ACCESS_KEY,
          name: form.name,
          email: form.email,
          message: form.message,
          subject: `Vedalex Website Enquiry - ${form.name}`,
        }),
      });

      const result = await response.json();

      if (result.success) {
        setSubmitted(true);
        setForm({ name: "", email: "", message: "" });
      } else {
        alert(result.message || "Email send failed. Please try again.");
      }
    } catch (error) {
      alert("Network error. Please check your internet connection.");
    }
  };

  /* GSAP ScrollTrigger for parallax and stagger */
  useEffect(() => {
    let ctx = null;
    async function initGSAP() {
      if (reducedMotion) return;
      try {
        const gsapMod = await import("gsap");
        const { ScrollTrigger } = await import("gsap/ScrollTrigger");
        const gsap = gsapMod.default || gsapMod.gsap;
        gsap.registerPlugin(ScrollTrigger);

        ctx = gsap.context(() => {
          // Parallax on about and quality images
          gsap.utils.toArray(".gsap-parallax-img").forEach((img) => {
            gsap.fromTo(
              img,
              { yPercent: -8 },
              {
                yPercent: 8,
                ease: "none",
                scrollTrigger: {
                  trigger: img.parentElement,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 1.2,
                },
              },
            );
          });

          // Quality points stagger
          gsap.utils.toArray(".quality-point").forEach((el, i) => {
            gsap.fromTo(
              el,
              { opacity: 0, x: -24 },
              {
                opacity: 1,
                x: 0,
                duration: 0.55,
                scrollTrigger: {
                  trigger: el,
                  start: "top 88%",
                  toggleActions: "play none none none",
                },
                delay: i * 0.1,
              },
            );
          });

          // Product card image tilt on scroll
          gsap.utils.toArray(".product-card-image").forEach((el) => {
            gsap.fromTo(
              el,
              { scale: 1.05 },
              {
                scale: 1,
                ease: "none",
                scrollTrigger: {
                  trigger: el,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 1.5,
                },
              },
            );
          });
        });
      } catch (e) {
        console.warn("GSAP init failed, using CSS fallbacks", e);
      }
    }
    initGSAP();
    return () => {
      if (ctx) ctx.revert();
    };
  }, [reducedMotion]);

  const heroRef = useRef(null);

  return (
    <div className="home-page">
      {/* ══════════════════════════════════════════
    HERO
══════════════════════════════════════════ */}

      <section id="home" className="hero-section" ref={heroRef}>
        <div
          className="hero-bg-layer"
          style={{ backgroundImage: `url(${heroImage})` }}
        />

        <div className="hero-bg-overlay" />

        <motion.div
          className="hero-content"
          initial={{ opacity: 0, y: 45 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <motion.div
            className="hero-eyebrow"
            initial={{ opacity: 0, x: -25 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <span className="hero-badge-dot" />
            Premium Industrial Electrical Solutions
          </motion.div>

          {/* Animated heading — original text unchanged */}
          <motion.h1
            className="hero-title"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: false, amount: 0.6 }}
            variants={{
              hidden: {},
              visible: {
                transition: {
                  staggerChildren: 0.18,
                },
              },
            }}
          >
            <motion.span
              variants={{
                hidden: { opacity: 0, y: 60, rotateX: -15 },
                visible: {
                  opacity: 1,
                  y: 0,
                  rotateX: 0,
                  transition: { duration: 0.75, ease: "easeOut" },
                },
              }}
            >
              GLOW
            </motion.span>

            <motion.span
              className="hero-accent-text"
              variants={{
                hidden: { opacity: 0, y: 60, rotateX: -15 },
                visible: {
                  opacity: 1,
                  y: 0,
                  rotateX: 0,
                  transition: { duration: 0.85, ease: "easeOut" },
                },
              }}
            >
              SMARTER.
            </motion.span>
          </motion.h1>
          <motion.p
            className="hero-description"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.35 }}
          >
            High-performance FR-PVC insulated industrial electrical cables
            engineered for uncompromising conductivity, thermal resistance, and
            long-term infrastructure reliability.
          </motion.p>

          <motion.div
            className="hero-buttons"
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.5 }}
          >
            <a href="#products" className="hero-btn primary-btn">
              Explore Products <ArrowRight size={18} />
            </a>

            <a href="#contact" className="hero-btn secondary-btn">
              Contact Us <ExternalLink size={16} />
            </a>
          </motion.div>
        </motion.div>
      </section>

      {/* ══════════════════════════════════════════
          HIGHLIGHTS
      ══════════════════════════════════════════ */}
      <section className="home-highlights-wrap">
        <div className="home-highlights">
          {highlights.map((item, i) => (
            <motion.article
              className="home-highlight-card"
              key={item.number}
              custom={i}
              initial="initial"
              whileInView="visible"
              viewport={{ once: true, margin: "-5% 0px" }}
              variants={highlightVariants}
              whileHover={{
                y: -6,
                borderColor: "rgba(237, 37, 45, 0.4)",
                boxShadow:
                  "0 18px 40px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(237, 37, 45, 0.25)",
                transition: { duration: 0.25 },
              }}
            >
              <div className="home-highlight-header">
                <span className="home-highlight-number">{item.number}</span>
                <span className="home-highlight-arrow">↗</span>
              </div>
              <div className="home-highlight-body">
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════
          ABOUT
      ══════════════════════════════════════════ */}
      <section className="home-about-section" id="about">
        <div className="home-about">
          <RevealOnScroll direction="left" className="home-about-left-col">
            <div className="home-about-visual">
              <img
                className="gsap-parallax-img"
                src={aboutImage}
                alt="Vedalex industrial electrical cable solutions"
                loading="lazy"
              />
              <div className="home-about-image-overlay" />
              <div className="home-about-image-label">
                <div>
                  <strong>VEDALEX</strong>
                  <p>Glow Smarter &bull; World Class Products</p>
                </div>
              </div>
             
            </div>
          </RevealOnScroll>

          {/* DESKTOP RIGHT SIDE: Eyebrow, headline, intro, description, facts, CTA */}
          <RevealOnScroll
            direction="right"
            delay={0.12}
            className="home-about-right-col"
          >
            <div className="home-about-content">
              <p className="home-about-eyebrow">ABOUT VEDALEX</p>
              <TextReveal
                text="A vision for a brighter, safer future."
                as="h2"
                delay={0.1}
              />

              <p className="home-about-lead">
                Introducing Vedalex World Class Products Private Limited —
                advancing electrical safety and high-conductivity engineering.
              </p>

              <p className="home-about-description">
                Vedalex World Class Products Private Limited is an Indian
                private limited company incorporated on 19 April 2023 and
                registered in Jaipur, Rajasthan.
              </p>

              <p className="home-about-description">
                Engineered to meet the rigorous demands of power utilities,
                industrial manufacturing, and commercial installations, Vedalex
                products combine precision metallurgy with high-grade
                flame-retardant PVC insulation.
              </p>

              <div className="home-about-facts">
                <div className="home-about-fact">
                  <span className="fact-value">2023</span>
                  <p className="fact-label">Year Incorporated</p>
                </div>
                <div className="home-about-fact">
                  <span className="fact-value">India</span>
                  <p className="fact-label">Jaipur, Rajasthan</p>
                </div>
                <div className="home-about-fact">
                  <span className="fact-value">FR-PVC</span>
                  <p className="fact-label">Insulation Standard</p>
                </div>
              </div>

              <motion.a
                href="#contact"
                className="home-text-link"
                whileHover={{ x: 6 }}
                transition={{ duration: 0.25 }}
              >
                <span>Get in Touch with our Technical Team</span>
                <span className="link-arrow">↗</span>
              </motion.a>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          PRODUCTS
      ══════════════════════════════════════════ */}
      <section className="products-section" id="products">
        <div className="products-container">
          <RevealOnScroll>
            <div className="products-heading">
              <div className="products-heading-left">
                <p className="home-about-eyebrow">OUR PRODUCTS</p>
                <TextReveal
                  text="Discover our engineered cable portfolio."
                  as="h2"
                  delay={0.08}
                />
              </div>
              <p className="products-heading-description">
                Explore product categories presented under the Vedalex brand.
                Contact our team to confirm conductor sizing, insulation
                thickness, and custom project availability.
              </p>
            </div>
          </RevealOnScroll>

          <div className="products-grid">
            {products.map((product, i) => (
              <motion.article
                className="product-card"
                key={product.number}
                custom={i}
                initial="initial"
                whileInView="visible"
                viewport={{ once: true, margin: "-5% 0px" }}
                variants={cardVariants}
                whileHover={{
                  y: -8,
                  borderColor: "rgba(237, 37, 45, 0.45)",
                  boxShadow:
                    "0 24px 50px rgba(0, 0, 0, 0.7), 0 0 25px rgba(237, 37, 45, 0.15)",
                  transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] },
                }}
              >
                <div className={`product-card-image ${product.imageClass}`}>
                  <div className="product-image-overlay" />
                  <span className="product-card-number">{product.number}</span>
                  
                </div>

                <div className="product-card-content">
                  <p className="product-card-label">
                    VEDALEX INDUSTRIAL SERIES
                  </p>
                
                  <p>{product.description}</p>
                  <a href="#contact" className="product-card-link">
                    <span>Enquire Specifications</span>
                    <span className="link-arrow">↗</span>
                  </a>
                </div>
              </motion.article>
            ))}
          </div>

          <RevealOnScroll delay={0.2}>
            <div className="products-bottom">
              <div className="products-bottom-text">
                <strong>Need custom engineering or project quotations?</strong>
                <p>
                  Our team is available to assist with technical compliance and
                  specifications.
                </p>
              </div>
              <motion.a
                href="#contact"
                className="products-contact-button"
                whileHover={{
                  y: -3,
                  boxShadow: "0 10px 28px rgba(237, 37, 45, 0.45)",
                }}
                whileTap={{ y: 1, scale: 0.98 }}
              >
                <span>Contact Vedalex</span>
                <span className="btn-arrow">↗</span>
              </motion.a>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          APPLICATIONS
      ══════════════════════════════════════════ */}
      <section className="applications-section" id="applications">
        <div className="applications-container">
          <RevealOnScroll>
            <div className="applications-heading">
              <div className="applications-heading-left">
                <p className="home-about-eyebrow">APPLICATION AREAS</p>
                <TextReveal
                  text="Powering progress across high-demand sectors."
                  as="h2"
                  delay={0.08}
                />
              </div>
              <p className="applications-intro">
                Explore key industrial sectors where Vedalex cable solutions
                provide robust, flame-retardant power delivery and certified
                electrical performance.
              </p>
            </div>
          </RevealOnScroll>

          <div className="applications-grid">
            {applications.map((item, i) => (
              <motion.article
                className="application-card"
                key={item.number}
                custom={i}
                initial="initial"
                whileInView="visible"
                viewport={{ once: true, margin: "-5% 0px" }}
                variants={cardVariants}
                whileHover={{
                  y: -6,
                  borderColor: "rgba(237, 37, 45, 0.4)",
                  boxShadow: "0 22px 48px rgba(0, 0, 0, 0.65)",
                  transition: { duration: 0.3 },
                }}
              >
                <img src={item.image} alt={item.title} loading="lazy" />
                <div className="application-card-overlay" />
                <div className="application-card-content">
              
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
                <span className="application-card-arrow">↗</span>
              </motion.article>
            ))}
          </div>

          <RevealOnScroll delay={0.2}>
            <div className="applications-footer">
              <div className="applications-footer-text">
                <p>
                  Planning an electrical installation or infrastructure rollout?
                  <br />
                  <strong>
                    Consult our specialists for verified cable ratings.
                  </strong>
                </p>
              </div>
              <motion.a
                href="#contact"
                className="applications-button"
                whileHover={{
                  y: -3,
                  boxShadow: "0 10px 28px rgba(237, 37, 45, 0.45)",
                }}
                whileTap={{ y: 1, scale: 0.98 }}
              >
                <span>Discuss Your Requirement</span>
                <span className="btn-arrow">↗</span>
              </motion.a>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          QUALITY
      ══════════════════════════════════════════ */}
      <section className="quality-section" id="quality">
        <div className="quality-container">
          <RevealOnScroll direction="left" className="quality-left-col">
            <div className="quality-visual">
              <img
                className="gsap-parallax-img"
                src="https://images.unsplash.com/photo-1581092334651-ddf26d9a09d0?auto=format&fit=crop&w=1200&q=85"
                alt="Engineering and technical inspection workspace"
                loading="lazy"
              />
              <div className="quality-image-overlay" />
              <div className="quality-image-caption">
                <span className="quality-caption-line" />
                <div>
                  <strong>VEDALEX</strong>
                  <p>Quality &bull; Glow Smarter</p>
                </div>
              </div>
        
            </div>
          </RevealOnScroll>

          <RevealOnScroll
            direction="right"
            delay={0.12}
            className="quality-right-col"
          >
            <div className="quality-content">
              <p className="home-about-eyebrow">OUR QUALITY APPROACH</p>

              <TextReveal
                text="Engineered precision with zero compromise."
                as="h2"
                delay={0.08}
              />

              <p className="quality-lead">
                Clear specifications. Stringent testing. Superior
                flame-retardant protection.
              </p>

              <p className="quality-description">
                Choosing industrial electrical cables requires meticulous
                verification of conductor purity, insulation resistance, and
                environmental thermal thresholds. Our quality process ensures
                every batch conforms to rigorous standards.
              </p>

              <div className="quality-points">
                {[
                  {
                    n: "01",
                    h: "Product Specifications",
                    d: "Comprehensive verification of technical ratings, conductor gauges, and current-carrying capacities.",
                  },
                  {
                    n: "02",
                    h: "Testing & Documentation",
                    d: "Complete access to available datasheets, test certificates, and compliance documentation.",
                  },
                  {
                    n: "03",
                    h: "Application Suitability",
                    d: "Expert verification ensuring cables match specific voltage, environmental, and mechanical stresses.",
                  },
                ].map((pt) => (
                  <motion.div
                    className="quality-point"
                    key={pt.n}
                    whileHover={{
                      x: 6,
                      backgroundColor: "rgba(22, 34, 50, 0.65)",
                      borderColor: "rgba(237, 37, 45, 0.4)",
                      transition: { duration: 0.25 },
                    }}
                  >
                    <span className="quality-point-number">{pt.n}</span>
                    <div className="quality-point-info">
                      <h3>{pt.h}</h3>
                      <p>{pt.d}</p>
                    </div>
                  </motion.div>
                ))}
              </div>

              <motion.a
                href="#contact"
                className="quality-button"
                whileHover={{
                  y: -3,
                  boxShadow: "0 10px 28px rgba(237, 37, 45, 0.45)",
                }}
                whileTap={{ y: 1, scale: 0.98 }}
              >
                <span>Request Product Details</span>
                <span className="btn-arrow">↗</span>
              </motion.a>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          FAQ
      ══════════════════════════════════════════ */}
      <section className="faq-section" id="faq">
        <div className="faq-container">
          <RevealOnScroll>
            <div className="faq-heading">
              <p className="home-about-eyebrow">FREQUENTLY ASKED QUESTIONS</p>
              <h2>
                Quick <span>Answers.</span>
              </h2>
              <p className="faq-subtitle">
                Find clear information regarding Vedalex products, technical
                documentation, and order enquiries.
              </p>
            </div>
          </RevealOnScroll>

          <div className="faq-list">
            {faqs.map((faq, index) => (
              <motion.article
                className={`faq-item ${activeFaq === index ? "is-expanded" : ""}`}
                key={faq.question}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.45,
                  delay: index * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                <button
                  type="button"
                  className="faq-question"
                  onClick={() => setActiveFaq(activeFaq === index ? -1 : index)}
                  aria-expanded={activeFaq === index}
                >
                  <span className="faq-question-text">{faq.question}</span>
                  <motion.span
                    className="faq-toggle-icon"
                    animate={{ rotate: activeFaq === index ? 45 : 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    +
                  </motion.span>
                </button>

                <AnimatePresence initial={false}>
                  {activeFaq === index && (
                    <motion.div
                      className="faq-answer-wrap"
                      key="answer"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <p className="faq-answer">{faq.answer}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          CONTACT
      ══════════════════════════════════════════ */}
      <section className="contact-section" id="contact">
        <div className="contact-container">
          <RevealOnScroll direction="left" className="contact-copy-col">
            <div className="contact-copy">
              <p className="home-about-eyebrow">CONTACT US</p>
              <TextReveal
                text="Let's Talk About Your Project Requirements."
                as="h2"
                delay={0.08}
              />
              <p className="contact-description">
                Have specific cable requirements or need detailed technical
                parameters? Our engineering and sales desk in Jaipur, Rajasthan
                is ready to assist.
              </p>

              <div className="contact-info-blocks">
                <div className="contact-info-card">
                  <span className="contact-info-label">Company</span>
                  <strong>Vedalex World Class Products Pvt. Ltd.</strong>
                  <p>Incorporated 19 April 2023 &bull; Jaipur, India</p>
                </div>
                <div className="contact-info-card">
                  <span className="contact-info-label">Brand Tagline</span>
                  <strong>Glow Smarter.</strong>
                  <p>FR-PVC Insulated Industrial Electrical Cables</p>
                </div>
              </div>
            </div>
          </RevealOnScroll>

          <RevealOnScroll
            direction="right"
            delay={0.15}
            className="contact-form-col"
          >
            <motion.form
              className="contact-form"
              onSubmit={submitForm}
              whileFocusWithin={{
                boxShadow:
                  "0 24px 60px rgba(0, 0, 0, 0.8), 0 0 0 1px rgba(237, 37, 45, 0.3)",
              }}
              transition={{ duration: 0.3 }}
            >
              <h3>Send an Enquiry</h3>
              <p className="contact-form-subtitle">
                Fill in your information to receive product specifications.
              </p>

              <div className="form-group">
                <label htmlFor="contact-name">Full Name *</label>
                <input
                  id="contact-name"
                  name="name"
                  value={form.name}
                  onChange={updateForm}
                  placeholder="e.g. Rahul Sharma"
                  autoComplete="name"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="contact-email">Email Address *</label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={updateForm}
                  placeholder="e.g. rahul@company.com"
                  autoComplete="email"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="contact-message">
                  Message / Specifications *
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  value={form.message}
                  onChange={updateForm}
                  placeholder="Describe your cable requirements, quantities, or project details..."
                  rows={4}
                  required
                />
              </div>

              <motion.button
                type="submit"
                className="contact-submit-button"
                whileHover={{
                  y: -3,
                  boxShadow: "0 10px 28px rgba(237, 37, 45, 0.5)",
                }}
                whileTap={{ y: 1, scale: 0.98 }}
              >
                <span>Submit Enquiry</span>
                <span className="btn-arrow">↗</span>
              </motion.button>

              {submitted && (
                <motion.div
                  className="contact-form-notice"
                  role="status"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35 }}
                >
                  <span className="notice-icon">✓</span>
                  <div>
                    <strong>Enquiry Sent Successfully!</strong>
                    <p>
                      Thank you for contacting Vedalex. Your enquiry has been
                      submitted successfully. We will get back to you soon.
                    </p>
                  </div>
                </motion.div>
              )}
            </motion.form>
          </RevealOnScroll>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          FOOTER
      ══════════════════════════════════════════ */}
      <footer className="site-footer">
        <div className="footer-sweep-accent" />

        <div className="footer-main">
          <div className="footer-brand">
            <a href="#home" className="vedalex-logo" aria-label="Vedalex home">
              <img
                src={vedalexLogo}
                alt="Vedalex logo"
                className="vedalex-logo-image"
              />
            </a>
            <p className="footer-tagline">Glow Smarter.</p>
            <p className="footer-meta">
              Vedalex World Class Products Private Limited
              <br />
              Registered in Jaipur, Rajasthan, India
            </p>
          </div>

          <div className="footer-column">
            <h4>Explore</h4>
            <motion.a
              href="#home"
              whileHover={{ x: 4 }}
              transition={{ duration: 0.2 }}
            >
              Home
            </motion.a>
            <motion.a
              href="#about"
              whileHover={{ x: 4 }}
              transition={{ duration: 0.2 }}
            >
              About
            </motion.a>
            <motion.a
              href="#products"
              whileHover={{ x: 4 }}
              transition={{ duration: 0.2 }}
            >
              Products
            </motion.a>
            <motion.a
              href="#applications"
              whileHover={{ x: 4 }}
              transition={{ duration: 0.2 }}
            >
              Applications
            </motion.a>
          </div>

          <div className="footer-column">
            <h4>Information</h4>
            <motion.a
              href="#quality"
              whileHover={{ x: 4 }}
              transition={{ duration: 0.2 }}
            >
              Quality Approach
            </motion.a>
            <motion.a
              href="#faq"
              whileHover={{ x: 4 }}
              transition={{ duration: 0.2 }}
            >
              FAQ
            </motion.a>
            <motion.a
              href="#contact"
              whileHover={{ x: 4 }}
              transition={{ duration: 0.2 }}
            >
              Contact & Enquiries
            </motion.a>
          </div>
        </div>

        <div className="footer-bottom">
          <p>
            © {new Date().getFullYear()} Vedalex World Class Products Private
            Limited. All rights reserved.
          </p>
        
<a
  href="#home"
  className="back-to-top"
  aria-label="Back to top"
>
  <span>↑</span>
</a>

        </div>
      </footer>
    </div>
  );
}

export default Home;
