import { Link } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';

const featureCards = [
  {
    title: 'AI Food Analysis',
    description: 'Know what’s in your food instantly and make smarter choices.'
  },
  {
    title: 'Personalized Plans',
    description: 'Get diet tips and meal guidance tailored to your goals.'
  },
  {
    title: 'Track Progress',
    description: 'Monitor calories, nutrients and health trends over time.'
  }
];

export default function AuthLayout({ title, subtitle, actionLink, actionText, sideCtaLink, sideCtaText, children, useBg = false }) {
  return (
    <div className="auth-bg-root-wrapper">
      {useBg && <AuthBackground />}
      <div className={useBg ? 'auth-shell auth-shell--with-bg' : 'auth-shell'}>
        {!useBg && <div className="auth-background"></div>}
      <div className="auth-grid glass-card">
        <aside className="auth-side">
          <div className="auth-side-brand">
            <div className="side-logo">SF</div>
            <div>
              <p className="side-eyebrow">Smart Foodie</p>
              <h2>Smart Foodie</h2>
            </div>
          </div>
          <p className="side-copy">
            Smarter food choices, simple tracking — start healthier habits today.
          </p>
          <div className="side-cta">
            <p>{sideCtaText || 'Your data is safe, secure, and private with us.'}</p>
            {sideCtaLink && <Link to={sideCtaLink}>{actionText || 'Sign In'}</Link>}
          </div>
        </aside>

        <div className="auth-card-body">
          <div className="auth-header">
            <div>
              <p className="eyebrow">Smart Foodie</p>
              <h1>{title}</h1>
              <p className="auth-subtitle">{subtitle}</p>
              <p className="auth-summary">Enter your details to create a personalized food profile and save your health goals securely.</p>
            </div>
            {actionLink && actionText && (
              <p className="auth-switch">
                <Link to={actionLink}>{actionText}</Link>
              </p>
            )}
          </div>
          <div className="auth-content">{children}</div>
        </div>
      </div>
    </div>
  </div>
  );
}

function AuthBackground() {
  // Choose initial image immediately, then update on resize.
  const LANDSCAPES = ['/bgImgLndscpe.jpg'];
  const PORTRAITS = ['/bgImgPrt.png'];
  const [current, setCurrent] = useState(() => (window.innerWidth > 768 ? LANDSCAPES[0] : PORTRAITS[0]));
  const prefer = useRef(current);
  const timer = useRef(null);

  useEffect(() => {
    const chooseCandidates = () => (window.innerWidth > 768 ? LANDSCAPES : PORTRAITS);

    const update = () => {
      const candidates = chooseCandidates();
      if (prefer.current === candidates[0]) return;
      prefer.current = candidates[0];
      setCurrent(candidates[0]);
    };

    const onResize = () => {
      clearTimeout(timer.current);
      timer.current = setTimeout(update, 120);
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);

    return () => {
      clearTimeout(timer.current);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, []);

  return (
    <div
      className="auth-bg-root"
      style={{
        backgroundImage: current ? `url(${current})` : 'none'
      }}
    >
      <div className="auth-bg-overlay" />
    </div>
  );
}
