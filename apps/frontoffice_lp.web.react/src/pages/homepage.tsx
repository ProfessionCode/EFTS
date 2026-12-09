import { m } from "../paraglide/messages.js";
import EFTSRedirectButton from "../components/eftsredirectbutton";

interface SectionIntroProps {
  headingId: string;
  eyebrow: string;
  title: string;
  description: string;
}

interface FeatureCardProps {
  number: string;
  title: string;
  description: string;
}

const SectionIntro = ({ headingId, eyebrow, title, description }: SectionIntroProps) => (
  <div className="section-intro">
    <p className="eyebrow">{eyebrow}</p>
    <h2 id={headingId}>{title}</h2>
    <p className="section-intro__description">{description}</p>
  </div>
);

const FeatureCard = ({ number, title, description }: FeatureCardProps) => (
  <article className="feature-card">
    <span className="feature-card__number" aria-hidden="true">{number}</span>
    <h3>{title}</h3>
    <p>{description}</p>
  </article>
);

const HomePage = () => (
  <>
    <main id="main-content">
      <section className="hero" id="home" aria-labelledby="hero-title">
        <div className="page-container hero__inner">
          <div className="hero__copy">
            <p className="hero__eyebrow">{m.hero_eyebrow()}</p>
            <h1 id="hero-title">{m.hero_title()}</h1>
            <p className="hero__description">{m.hero_description()}</p>
            <div className="hero__actions">
              <EFTSRedirectButton
                text={m.hero_cta()}
                url="#contact"
                variant="primary"
                showArrow
              />
              <a className="text-link text-link--light" href="#services">
                {m.hero_secondary_cta()}
                <span aria-hidden="true">↓</span>
              </a>
            </div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="hero-art__orb hero-art__orb--one" />
            <div className="hero-art__orb hero-art__orb--two" />
            <div className="hero-art__device">
              <div className="hero-art__device-top">
                <span />
                <span />
                <span />
              </div>
              <div className="hero-art__device-content">
                <div className="hero-art__device-label" />
                <div className="hero-art__device-line hero-art__device-line--long" />
                <div className="hero-art__device-line" />
                <div className="hero-art__device-chart">
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
                <div className="hero-art__device-footer">
                  <span />
                  <span />
                </div>
              </div>
            </div>
            <div className="hero-art__accent" />
          </div>
        </div>
        <div className="hero__glow" aria-hidden="true" />
      </section>

      <section className="content-section" id="services" aria-labelledby="services-title">
        <div className="page-container">
          <SectionIntro
            headingId="services-title"
            eyebrow={m.services_eyebrow()}
            title={m.services_title()}
            description={m.services_description()}
          />
          <div className="feature-grid">
            <FeatureCard number="01" title={m.service_one_title()} description={m.service_one_body()} />
            <FeatureCard number="02" title={m.service_two_title()} description={m.service_two_body()} />
            <FeatureCard number="03" title={m.service_three_title()} description={m.service_three_body()} />
          </div>
        </div>
      </section>

      <section className="content-section content-section--soft" id="products" aria-labelledby="products-title">
        <div className="page-container">
          <SectionIntro
            headingId="products-title"
            eyebrow={m.products_eyebrow()}
            title={m.products_title()}
            description={m.products_description()}
          />
          <div className="product-panel">
            <div className="product-panel__mark" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <div>
              <p className="eyebrow">{m.product_panel_eyebrow()}</p>
              <h3>{m.product_panel_title()}</h3>
              <p>{m.product_panel_body()}</p>
            </div>
            <a className="round-link" href="#contact" aria-label={m.product_panel_cta_label()}>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </section>

      <section className="content-section" id="blog" aria-labelledby="blog-title">
        <div className="page-container">
          <SectionIntro
            headingId="blog-title"
            eyebrow={m.blog_eyebrow()}
            title={m.blog_title()}
            description={m.blog_description()}
          />
          <div className="coming-soon-card">
            <span className="coming-soon-card__badge">{m.blog_coming_soon()}</span>
            <h3>{m.blog_preview_title()}</h3>
            <p>{m.blog_preview_body()}</p>
          </div>
        </div>
      </section>

      <section className="content-section content-section--dark" id="about" aria-labelledby="about-title">
        <div className="page-container about-layout">
          <SectionIntro
            headingId="about-title"
            eyebrow={m.about_eyebrow()}
            title={m.about_title()}
            description={m.about_description()}
          />
          <div className="about-values">
            <div><span>01</span><h3>{m.about_value_one()}</h3></div>
            <div><span>02</span><h3>{m.about_value_two()}</h3></div>
            <div><span>03</span><h3>{m.about_value_three()}</h3></div>
          </div>
        </div>
      </section>

      <section className="contact-section" id="contact" aria-labelledby="contact-title">
        <div className="page-container contact-section__inner">
          <div>
            <p className="eyebrow">{m.contact_eyebrow()}</p>
            <h2 id="contact-title">{m.contact_title()}</h2>
            <p>{m.contact_description()}</p>
          </div>
          <div className="contact-status">
            <span className="contact-status__indicator" aria-hidden="true" />
            <div>
              <h3>{m.contact_form_unavailable_title()}</h3>
              <p>{m.contact_form_unavailable_body()}</p>
            </div>
          </div>
        </div>
      </section>
    </main>

    <footer className="site-footer">
      <div className="page-container site-footer__inner">
        <a href="#home" className="site-footer__brand">{m.brand_name()}</a>
        <p>{m.footer_tagline()}</p>
        <a href="#home" className="site-footer__top">{m.back_to_top()} <span aria-hidden="true">↑</span></a>
      </div>
    </footer>
  </>
);

export default HomePage;
