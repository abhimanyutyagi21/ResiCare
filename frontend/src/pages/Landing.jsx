import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import ThemeToggle from '../components/ThemeToggle.jsx';
import LanguageSwitcher from '../components/LanguageSwitcher.jsx';
import { Button } from '../components/ui.jsx';
import { useTranslation } from 'react-i18next';

/* ───────────── Static content ───────────── */
// Only the non-text parts stay here; every visible string lives in src/i18n/*.json.
const FEATURE_META = [
  { icon: 'complaints', color: 'var(--accent-blue)' },
  { icon: 'history', color: 'var(--accent-orange)' },
  { icon: 'announcement', color: 'var(--accent-teal)' },
  { icon: 'dashboard', color: 'var(--accent-purple)' },
  { icon: 'feedback', color: 'var(--accent-pink)' },
];
const STEP_META = [['01', null], ['02', 'var(--accent-orange)'], ['03', 'var(--accent-teal)'], ['04', 'var(--accent-purple)']];
const MARQUEE = [1, 9, 2, 10, 3, 20, 21, 11, 5, 12, 6, 14, 20, 15, 8, 16];
const SOCIETY_IMAGES = [12, 18, 8];
const ROLE_META = [
  { key: 'resident', color: 'var(--accent-blue)', img: '/images/21.jpg' },
  { key: 'admin', color: 'var(--accent-orange)', img: '/images/admin.jpg' },
  { key: 'worker', color: 'var(--accent-teal)', img: '/images/worker.jpg' },
];
const STAT_META = [['5', 'blue'], ['3', 'orange'], ['8', 'teal'], ['100%', 'purple']];
const SPOT_META = [
  { to: '/signup', color: 'var(--accent-blue)', delay: undefined },
  { href: '#features', color: 'var(--accent-orange)', delay: '80ms' },
  { href: '#how-it-works', color: 'var(--accent-teal)', delay: '160ms' },
];

const h2 = { fontSize: '1.875rem', fontWeight: 700 };
const bodyText = { fontSize: '0.875rem', marginTop: '0.4rem', color: 'var(--text-secondary)' };
const wrap = { maxWidth: '72rem', margin: '0 auto', padding: '3rem 1.25rem 0' };

/* ───────────── Small hooks ───────────── */
function useCountUp(target) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let cur = 0;
    const step = Math.max(1, Math.round(target / 20));
    const iv = setInterval(() => { cur += step; if (cur >= target) { cur = target; clearInterval(iv); } setN(cur); }, 40);
    return () => clearInterval(iv);
  }, [target]);
  return n;
}
const Counter = ({ to }) => <>{useCountUp(to)}</>;

// Fades/slides `.reveal` and `.reveal-item` elements in as they scroll into view.
function useRevealOnScroll(rootRef) {
  useEffect(() => {
    const els = rootRef.current.querySelectorAll('.reveal, .reveal-item');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in-view'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [rootRef]);
}

/* ───────────── Sections ───────────── */
function Nav() {
  const { t } = useTranslation();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const anchors = (<><a href="#features">{t('landing.nav.features')}</a><a href="#how-it-works">{t('landing.nav.how')}</a><a href="#about">{t('landing.nav.about')}</a></>);
  return (
    <header className={`marketing-nav${scrolled ? ' scrolled' : ''}`}>
      <div className="marketing-nav-inner">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><div className="brand-mark">R</div><span className="font-display font-extrabold text-lg">ResiCare</span></div>
        <nav className="marketing-links md-only">{anchors}</nav>
        <div className="marketing-cta md-only">
          <LanguageSwitcher /><ThemeToggle />
          <Button variant="ghost" to="/login">{t('common.login')}</Button>
          <Button to="/signup">{t('landing.nav.getStarted')}</Button>
        </div>
        <div className="lg-hidden" style={{ alignItems: 'center', gap: 6 }}>
          <LanguageSwitcher /><ThemeToggle />
          <button type="button" className="focus-ring" onClick={() => setOpen((o) => !o)} style={{ padding: 6, borderRadius: '0.5rem' }} aria-label={t('landing.nav.toggleMenu')}><Icon name="menu" size={20} /></button>
        </div>
      </div>
      {open && (
        <div className="marketing-mobile-menu" onClick={() => setOpen(false)}>
          {anchors}
          <Button variant="secondary" to="/login" style={{ width: '100%' }}>{t('common.login')}</Button>
          <Button to="/signup" style={{ width: '100%' }}>{t('landing.nav.getStarted')}</Button>
        </div>
      )}
    </header>
  );
}

function Hero() {
  const { t } = useTranslation();
  const mock = useRef(null);
  const onMove = (e) => {
    const r = mock.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    mock.current.style.transform = `perspective(800px) rotateY(${px * 8}deg) rotateX(${py * -8}deg)`;
  };
  const pill = (bg, fg, text) => <span style={{ display: 'inline-flex', alignItems: 'center', padding: '0.3rem 0.6rem', borderRadius: '0.5rem', fontSize: '0.75rem', fontWeight: 500, whiteSpace: 'nowrap', background: bg, color: fg }}>{text}</span>;
  const row = (title, badge) => (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', border: '1px solid var(--border)', borderRadius: '0.65rem', padding: '0.5rem 0.75rem' }}>
      <span className="truncate" style={{ fontSize: '0.875rem' }}>{title}</span>{badge}
    </div>
  );
  const stat = (label, n) => (
    <div style={{ border: '1px solid var(--border)', borderRadius: '0.65rem', padding: '0.75rem' }}>
      <p style={{ fontSize: 11, color: 'var(--muted)' }}>{label}</p>
      <p className="font-display font-bold" style={{ fontSize: '1.25rem', marginTop: '0.25rem' }}><Counter to={n} /></p>
    </div>
  );
  return (
    <section className="hero-banner reveal">
      <video className="hero-video" autoPlay muted loop playsInline poster="https://images.pexels.com/videos/13761469/batiment-builder-building-construction-13761469.jpeg?auto=compress&cs=tinysrgb&h=627&fit=crop&w=1200">
        <source src="https://videos.pexels.com/video-files/13761469/13761469-uhd_2560_1440_30fps.mp4" type="video/mp4" />
      </video>
      <div className="hero-overlay" />
      <div className="hero-section">
        <div>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.14)', border: '1px solid rgba(255,255,255,0.3)', color: '#fff', fontSize: '0.75rem', fontWeight: 600, padding: '0.35rem 0.8rem', borderRadius: 9999, marginBottom: '1rem', backdropFilter: 'blur(6px)' }}>{t('landing.badge')}</span>
          <h1 className="font-display hero-title">{t('landing.heroTitle')}</h1>
          <p className="hero-sub">{t('landing.heroSub')}</p>
          <div style={{ marginTop: '2rem', display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <Button size="lg" to="/signup">{t('landing.nav.getStarted')}</Button>
            <button type="button" className="btn focus-ring hero-secondary-btn" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: '0.65rem', fontWeight: 500, cursor: 'pointer', padding: '0.75rem 1.5rem', fontSize: '1rem' }}
              onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}>{t('landing.seeHow')}</button>
          </div>
        </div>
        <div ref={mock} className="hero-mock float-anim" onMouseEnter={() => { mock.current.style.animationPlayState = 'paused'; }}
          onMouseMove={onMove} onMouseLeave={() => { mock.current.style.transform = ''; mock.current.style.animationPlayState = 'running'; }}>
          <div className="bg-white rounded-2xl border shadow-xl" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', gap: 8, marginBottom: '1rem' }}>
              <span className="dot" style={{ background: '#fca5a5' }} /><span className="dot" style={{ background: '#fcd34d' }} /><span className="dot" style={{ background: '#6ee7b7' }} />
            </div>
            <div className="grid grid-cols-3" style={{ gap: 12, marginBottom: '1rem' }}>{stat(t('landing.mockActive'), 6)}{stat(t('landing.mockPending'), 3)}{stat(t('landing.mockResolved'), 18)}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: '1rem' }}>
              {row(t('landing.mockRow1'), pill('var(--info-bg)', 'var(--info)', t('status.In Progress')))}
              {row(t('landing.mockRow2'), pill('var(--success-bg)', 'var(--success)', t('status.Resolved')))}
              {row(t('landing.mockRow3'), pill('var(--info-bg)', 'var(--info)', t('status.Assigned')))}
            </div>
            <div style={{ borderRadius: '0.65rem', padding: '0.75rem', background: 'var(--success-bg)' }}>
              <p style={{ fontSize: '0.75rem', fontWeight: 500, color: 'var(--primary)' }}>{t('landing.mockNotice')}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function RoleShowcase() {
  const { t } = useTranslation();
  const [active, setActive] = useState('resident');
  const tabs = useRef({});
  const glider = useRef(null);
  useLayoutEffect(() => {
    const btn = tabs.current[active];
    if (btn && glider.current) {
      glider.current.style.width = btn.offsetWidth + 'px';
      glider.current.style.transform = `translateX(${btn.offsetLeft - 5}px)`;
    }
  }, [active]);
  return (
    <section id="about" className="section-inner reveal">
      <h2 className="font-display" style={h2}>{t('landing.builtTitle')}</h2>
      <p style={{ marginTop: '0.6rem', color: 'var(--text-secondary)', maxWidth: '34rem' }}>{t('landing.builtSub')}</p>
      <div className="role-tabs">
        {ROLE_META.map((r) => (
          <button key={r.key} ref={(el) => { tabs.current[r.key] = el; }} type="button" className={`role-tab${active === r.key ? ' active' : ''}`} onClick={() => setActive(r.key)}>{t(`role.${r.key}`)}</button>
        ))}
        <span ref={glider} className="role-tab-glider" />
      </div>
      <div className="role-showcase">
        {ROLE_META.map((r) => {
          const copy = t(`landing.roles.${r.key}`, { returnObjects: true });
          return (
          <div key={r.key} className={`role-panel${active === r.key ? ' active' : ''}`}>
            <div className="role-panel-img-wrap"><img src={r.img} alt={t(`role.${r.key}`)} loading="lazy" /></div>
            <div className="role-panel-copy">
              <span className="role-chip" style={{ background: `${r.color}22`, color: r.color }}>{t(`role.${r.key}`)}</span>
              <h3 className="font-display font-bold" style={{ fontSize: '1.5rem', marginTop: '0.75rem' }}>{copy.title}</h3>
              <p style={{ marginTop: '0.6rem', color: 'var(--text-secondary)' }}>{copy.text}</p>
              <ul className="role-check-list">{copy.bullets.map((b) => <li key={b}>{b}</li>)}</ul>
              <Button to="/signup" style={{ marginTop: '1.25rem', padding: '0.7rem 1.35rem', fontSize: '0.9rem' }}>{copy.cta} &rarr;</Button>
            </div>
          </div>
          );
        })}
      </div>
    </section>
  );
}

function Testimonials() {
  const { t } = useTranslation();
  const TESTIMONIALS = t('landing.testimonials', { returnObjects: true });
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const iv = setInterval(() => setIdx((i) => (i + 1) % TESTIMONIALS.length), 5000);
    return () => clearInterval(iv);
  }, [idx]); // restart the timer after a manual click
  return (
    <section className="section-band reveal">
      <div className="section-inner-narrow">
        <h2 className="font-display" style={h2}>{t('landing.testimonialsTitle')}</h2>
        <div className="testimonial-slider">
          <div className="testimonial-track" style={{ transform: `translateX(-${idx * 100}%)` }}>
            {TESTIMONIALS.map(({ quote, name }) => (
              <div key={name} className="testimonial-slide">
                <p className="testimonial-stars">&#9733;&#9733;&#9733;&#9733;&#9733;</p>
                <p className="testimonial-quote">{quote}</p>
                <p className="testimonial-name">{name}</p>
              </div>
            ))}
          </div>
          <div className="testimonial-dots">
            {TESTIMONIALS.map((_, i) => <button key={i} type="button" className={`t-dot${i === idx ? ' active' : ''}`} onClick={() => setIdx(i)} aria-label={`${i + 1}`} />)}
          </div>
        </div>
      </div>
    </section>
  );
}

function Faq() {
  const { t } = useTranslation();
  const FAQS = t('landing.faqs', { returnObjects: true });
  const [open, setOpen] = useState(null);
  return (
    <section className="section-inner reveal">
      <h2 className="font-display" style={h2}>{t('landing.faqTitle')}</h2>
      <div className="faq-list" style={{ marginTop: '2rem', maxWidth: '44rem' }}>
        {FAQS.map(({ q, a }, i) => (
          <div key={q} className={`faq-item${open === i ? ' open' : ''}`}>
            <button type="button" className="faq-q" onClick={() => setOpen(open === i ? null : i)}>{q} <span className="faq-caret">+</span></button>
            <div className="faq-a"><p>{a}</p></div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ───────────── Page ───────────── */
export default function Landing() {
  const { t } = useTranslation();
  const spot = t('landing.spot', { returnObjects: true });
  const problems = t('landing.problems', { returnObjects: true });
  const features = t('landing.features', { returnObjects: true });
  const steps = t('landing.steps', { returnObjects: true });
  const societies = t('landing.societies', { returnObjects: true });
  const statLabels = t('landing.stats', { returnObjects: true });
  const root = useRef(null);
  useRevealOnScroll(root);

  // Parallax photo strip
  useEffect(() => {
    const imgs = root.current.querySelectorAll('.parallax-img');
    const onScroll = () => imgs.forEach((img) => { img.style.transform = `translateY(${window.scrollY * parseFloat(img.dataset.speed) * -0.15}px)`; });
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const label = { fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--muted)', marginBottom: '0.8rem' };

  return (
    <div ref={root}>
      <Nav />
      <Hero />

      <section className="reveal" style={wrap}>
        <div className="spotlight-grid">
          {SPOT_META.map((m, i) => {
            const props = { className: 'spotlight-card reveal-item', style: { background: m.color, ...(m.delay ? { transitionDelay: m.delay } : {}) } };
            const body = (<><span className="tag">{spot[i].tag}</span><h3>{spot[i].title}</h3><p>{spot[i].text}</p></>);
            return m.to ? <Link key={i} to={m.to} {...props}>{body}</Link> : <a key={i} href={m.href} {...props}>{body}</a>;
          })}
        </div>
      </section>

      <section className="marquee-wrap reveal" style={{ maxWidth: '100%', margin: '3rem auto 0' }}>
        <div className="marquee-track">{MARQUEE.map((n, i) => <img key={i} src={`/images/${n}.jpg`} alt="" loading="lazy" />)}</div>
      </section>

      <section className="section-band reveal">
        <div className="section-inner-narrow">
          <div className="problem-split">
            <div className="problem-photo-stack">
              <img src="/images/8.jpg" alt="Residential apartment building" loading="lazy" />
              <img src="/images/9.jpg" alt="Maintenance technician at work" loading="lazy" />
            </div>
            <div>
              <h2 className="font-display" style={{ ...h2, maxWidth: '42rem' }}>{t('landing.problemTitle')}</h2>
              <div className="grid" style={{ gap: '0.85rem', marginTop: '1.75rem' }}>
                {problems.map((p, i) => (
                  <div key={p} className="problem-card reveal-item" style={{ transitionDelay: `${i * 80}ms` }}>
                    <span className="dot-bullet" /><p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{p}</p>
                  </div>
                ))}
              </div>
              <p style={{ marginTop: '2rem', fontSize: '0.875rem', fontWeight: 500, color: 'var(--primary)' }}>{t('landing.better')}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="reveal" style={wrap}>
        <div className="parallax-strip">
          <img src="/images/13.jpg" alt="Residential apartment building" className="parallax-img" data-speed="0.06" loading="lazy" />
          <img src="/images/12.jpg" alt="Maintenance technician at work" className="parallax-img" data-speed="0.06" loading="lazy" />
          <img src="/images/20.jpg" alt="Resident at home" className="parallax-img" data-speed="0.06" loading="lazy" />
        </div>
      </section>

      <section className="reveal" style={wrap}>
        <div className="stats-strip">
          {STAT_META.map(([n, c], i) => (
            <div key={c}><p className="font-display stats-num" style={{ color: `var(--accent-${c})` }}>{n}</p><p className="stats-label">{statLabels[i]}</p></div>
          ))}
        </div>
      </section>

      <section id="features" className="section-inner reveal">
        <h2 className="font-display" style={h2}>{t('landing.featuresTitle')}</h2>
        <div className="grid feature-grid" style={{ gap: '1.25rem', marginTop: '2.5rem' }}>
          {FEATURE_META.map((f, i) => (
            <div key={i} className="feature-card reveal-item" style={{ transitionDelay: `${i * 70}ms` }}>
              <div className="feature-icon" style={{ background: `${f.color}22`, color: f.color }}><Icon name={f.icon} size={19} /></div>
              <h3 className="font-display font-bold">{features[i].title}</h3>
              <p style={bodyText}>{features[i].text}</p>
            </div>
          ))}
          <div className="feature-card reveal-item" style={{ transitionDelay: '350ms' }}>
            <div className="feature-icon" style={{ background: 'var(--chip-bg)', color: 'var(--text-secondary)' }}><Icon name="gate" size={17} /></div>
            <h3 className="font-display font-bold" style={{ fontSize: '0.875rem' }}>{t('landing.gateTitle')}</h3>
            <p style={{ ...bodyText, fontSize: '0.75rem' }}>{t('landing.gateText')}</p>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="section-band reveal">
        <div className="section-inner-narrow">
          <h2 className="font-display" style={h2}>{t('landing.howTitle')}</h2>
          <div className="grid steps-grid" style={{ gap: '1.5rem', marginTop: '2.5rem' }}>
            {STEP_META.map(([n, color], i) => (
              <div key={n} className="reveal-item" style={{ transitionDelay: `${i * 90}ms` }}>
                <div className="step-circle" style={color ? { background: color } : undefined}>{n}</div>
                <h3 className="font-display font-bold" style={{ marginTop: '0.25rem' }}>{steps[i].title}</h3>
                <p style={bodyText}>{steps[i].text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-band reveal">
        <div className="section-inner-narrow">
          <h2 className="font-display" style={h2}>{t('landing.fitsTitle')}</h2>
          <div className="society-grid" style={{ marginTop: '2rem' }}>
            {SOCIETY_IMAGES.map((img, i) => (
              <Link key={img} to="/signup" className="society-card reveal-item" style={{ transitionDelay: `${i * 90}ms` }}>
                <img src={`/images/${img}.jpg`} alt={societies[i].title} loading="lazy" />
                <div className="overlay" />
                <div className="label"><h4>{societies[i].title}</h4><span>{societies[i].sub}</span></div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <RoleShowcase />
      <Testimonials />
      <Faq />

      <section className="final-cta reveal" style={{ position: 'relative', overflow: 'hidden', backgroundImage: 'linear-gradient(rgba(18,58,107,0.82),rgba(18,58,107,0.88)),url(https://picsum.photos/seed/resicare-cta/1600/500)', backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <h2 className="font-display" style={{ ...h2, color: '#fff' }}>{t('landing.ctaTitle')}</h2>
        <p style={{ marginTop: '0.75rem', color: 'rgba(255,255,255,0.8)' }}>{t('landing.ctaText')}</p>
        <Button size="lg" to="/signup" style={{ background: 'var(--card)', color: 'var(--primary)', marginTop: '1.75rem' }}>{t('landing.nav.getStarted')}</Button>
      </section>

      <footer className="site-footer">
        <div className="footer-inner">
          <div style={{ maxWidth: '20rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '0.5rem' }}>
              <div className="brand-mark" style={{ width: 28, height: 28, fontSize: '0.875rem' }}>R</div><span className="font-display font-extrabold">ResiCare</span>
            </div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{t('landing.footerText')}</p>
          </div>
          <div>
            <p style={label}>{t('landing.product')}</p>
            <div className="footer-links" style={{ flexDirection: 'column', gap: '0.6rem' }}><a href="#features">{t('landing.nav.features')}</a><a href="#how-it-works">{t('landing.nav.how')}</a><a href="#about">{t('landing.whoFor')}</a></div>
          </div>
          <div>
            <p style={label}>{t('landing.account')}</p>
            <div className="footer-links" style={{ flexDirection: 'column', gap: '0.6rem' }}><Link to="/login">{t('common.login')}</Link><Link to="/signup">{t('landing.createAccount')}</Link></div>
          </div>
        </div>
        <p style={{ fontSize: '0.75rem', textAlign: 'center', marginTop: '2.5rem', color: 'var(--muted)' }}>{t('landing.rights')}</p>
      </footer>
    </div>
  );
}
