import { APP_NAME } from "@mail-intendant/shared";
import { MailIntendantLogo } from "./components/Logo";
import { GmailLogo, OutlookLogo } from "./components/Logos";
import { ArrowRight, Play } from "lucide-react";
import styles from "./page.module.css";

// Interface for metrics
interface StatItem {
  value: string;
  label: string;
}

// Keep the metrics empty for now. The section will be conditionally rendered.
const stats: StatItem[] = [];

export default function Home() {

  return (
    <div className={styles.container}>
      {/* ── Header ────────────────────────── */}
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <div className={styles.logoGroup}>
            <MailIntendantLogo className={styles.logoIcon} />
            <span className={styles.logoText}>{APP_NAME}</span>
          </div>
          <div className={styles.headerNav}>
            <a href="#signin" className={styles.navLink}>
              Sign in
            </a>
            <a href="#getstarted" className={styles.btnHeader}>
              Get Started
            </a>
          </div>
        </div>
      </header>

      {/* ── Background Decorative Blobs ────── */}
      <div className={styles.blobContainer}>
        <div className={`${styles.blob} ${styles.blobPrimary}`}></div>
        <div className={`${styles.blob} ${styles.blobSecondary}`}></div>
      </div>

      {/* ── Main Landing Layout ────────────── */}
      <main className={styles.main}>
        {/* Hero Section */}
        <section className={styles.hero}>
          <h1 className={styles.headline}>
            Handle your email clutter <span className="gradient-text">like never before</span>
          </h1>
          <p className={styles.tagline}>
            {APP_NAME} brings your inbox together with powerful AI tools designed to
            streamline workflows, automate smart replies, and boost your overall productivity.
          </p>

          <div className={styles.ctaGroup}>
            <a href="#signup" className={styles.btnPrimary}>
              Start free trial
              <ArrowRight className={styles.btnIconRight} />
            </a>
            <a href="#demo" className={styles.btnSecondary}>
              <Play className={styles.btnIconLeft} />
              Watch demo
            </a>
          </div>

          <p className={styles.disclaimer}>
            No credit card required &middot; 14-day free trial
          </p>

          <div className={styles.compatibility}>
            <span className={styles.compatibilityText}>compatible with</span>
            <div className={styles.brandLogoGroup}>
              <GmailLogo className={styles.brandLogo} title="Gmail" />
              <OutlookLogo className={styles.brandLogo} title="Outlook" />
            </div>
          </div>
        </section>

        {/* Stats Section — Rendered only if stats list contains items */}
        {stats.length > 0 && (
          <section className={styles.statsSection}>
            <div className={styles.statsGrid}>
              {stats.map((stat, idx) => (
                <div key={idx} className={styles.statCard}>
                  <div className={styles.statValue}>{stat.value}</div>
                  <div className={styles.statLabel}>{stat.label}</div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* ── Footer ────────────────────────── */}
      <footer className={styles.footer}>
        <div className={styles.footerLinks}>
          <a href="#documentation" className={styles.footerLink}>
            Documentation
          </a>
          <a href="#contact" className={styles.footerLink}>
            Contact us
          </a>
          <a href="https://github.com" className={styles.footerLink} target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          <a href="#discord" className={styles.footerLink}>
            Discord
          </a>
          <span className={styles.footerDivider}>|</span>
          <a href="#terms" className={styles.footerLink}>
            Terms
          </a>
          <a href="#privacy" className={styles.footerLink}>
            Privacy
          </a>
        </div>
        <p className={styles.footerPowered}>Powered by {APP_NAME}</p>
      </footer>
    </div>
  );
}
