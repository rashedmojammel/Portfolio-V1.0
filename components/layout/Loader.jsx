'use client';

import { useEffect, useState } from 'react';

const COMMAND_TEXT = 'systemctl start portfolio.target --now';
const BRAILLE_FRAMES = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];

const SYSTEM_SERVICES = [
  { unit: 'systemd-journald.service', desc: 'Kernel & System Logging', latency: '1.2ms', threshold: 18 },
  { unit: 'podman.socket', desc: 'Rootless Container Runtime', latency: '4.8ms', threshold: 44 },
  { unit: 'nginx.service', desc: 'HTTP Reverse Proxy (:80)', latency: '0.6ms', threshold: 70 },
  { unit: 'jenkins.service', desc: 'Automated CI/CD Pipeline', latency: '2.1ms', threshold: 92 },
];

const THEMES = {
  dark: {
    overlayBg: '#07090C',
    overlayImage: `
      radial-gradient(circle at 50% 35%, rgba(201, 168, 76, 0.09) 0%, transparent 60%),
      linear-gradient(rgba(255, 255, 255, 0.02) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255, 255, 255, 0.02) 1px, transparent 1px)
    `,
    textPrimary: '#E6EDF3',
    textSecondary: '#8B949E',
    cardBg: 'linear-gradient(180deg, rgba(20, 26, 34, 0.94) 0%, rgba(13, 17, 23, 0.97) 100%)',
    cardBorder: 'rgba(201, 168, 76, 0.22)',
    beamColor: 'rgba(226, 194, 117, 0.85)',
    cardShadow: '0 30px 80px rgba(0, 0, 0, 0.78), inset 0 1px 0 rgba(255, 255, 255, 0.06)',
    headerBg: 'rgba(255, 255, 255, 0.02)',
    headerBorder: '1px solid rgba(255, 255, 255, 0.06)',
    badgeBg: 'rgba(201, 168, 76, 0.12)',
    badgeColor: '#E2C275',
    badgeBorder: '1px solid rgba(201, 168, 76, 0.3)',
    accentGold: '#C9A84C',
    accentGoldStrong: '#E2C275',
    accentGreen: '#27C93F',
    cmdText: '#F0F6FC',
    rowReadyBg: 'rgba(39, 201, 63, 0.045)',
    rowIdleBg: 'rgba(255, 255, 255, 0.015)',
    rowReadyBorder: '1px solid rgba(39, 201, 63, 0.18)',
    rowIdleBorder: '1px solid rgba(255, 255, 255, 0.03)',
    latencyIdle: '#484F58',
    trackBg: 'rgba(255, 255, 255, 0.07)',
    trackGradient: 'linear-gradient(90deg, #9A7424 0%, #E2C275 55%, #27C93F 100%)',
  },
  light: {
    overlayBg: '#FAF8F5',
    overlayImage: `
      radial-gradient(circle at 50% 35%, rgba(180, 142, 54, 0.09) 0%, transparent 62%),
      linear-gradient(rgba(28, 25, 23, 0.035) 1px, transparent 1px),
      linear-gradient(90deg, rgba(28, 25, 23, 0.035) 1px, transparent 1px)
    `,
    textPrimary: '#1C1917',
    textSecondary: '#57534E',
    cardBg: 'linear-gradient(180deg, rgba(255, 255, 255, 0.95) 0%, rgba(250, 248, 244, 0.98) 100%)',
    cardBorder: 'rgba(180, 142, 54, 0.26)',
    beamColor: 'rgba(180, 142, 54, 0.85)',
    cardShadow: '0 24px 60px rgba(28, 25, 23, 0.08), 0 4px 16px rgba(180, 142, 54, 0.06), inset 0 1px 0 rgba(255, 255, 255, 1)',
    headerBg: 'rgba(28, 25, 23, 0.025)',
    headerBorder: '1px solid rgba(28, 25, 23, 0.07)',
    badgeBg: 'rgba(180, 142, 54, 0.1)',
    badgeColor: '#8F6D22',
    badgeBorder: '1px solid rgba(180, 142, 54, 0.28)',
    accentGold: '#9A7424',
    accentGoldStrong: '#8F6D22',
    accentGreen: '#15803D',
    cmdText: '#1C1917',
    rowReadyBg: 'rgba(21, 128, 61, 0.055)',
    rowIdleBg: 'rgba(28, 25, 23, 0.02)',
    rowReadyBorder: '1px solid rgba(21, 128, 61, 0.22)',
    rowIdleBorder: '1px solid rgba(28, 25, 23, 0.06)',
    latencyIdle: '#A8A29E',
    trackBg: 'rgba(28, 25, 23, 0.08)',
    trackGradient: 'linear-gradient(90deg, #D4AF37 0%, #9A7424 55%, #15803D 100%)',
  },
};

function detectCurrentTheme() {
  if (typeof window === 'undefined') return 'dark';
  const html = document.documentElement;
  const body = document.body;

  const dataTheme = html.getAttribute('data-theme') || body?.getAttribute('data-theme');
  if (dataTheme === 'light' || dataTheme === 'dark') return dataTheme;

  if (html.classList.contains('light') || body?.classList.contains('light')) return 'light';
  if (html.classList.contains('dark') || body?.classList.contains('dark')) return 'dark';

  const storedTheme = localStorage.getItem('theme') || localStorage.getItem('color-theme');
  if (storedTheme === 'light' || storedTheme === 'dark') return storedTheme;

  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

export default function Loader() {
  const [mode, setMode] = useState('light');
  const [typedCmd, setTypedCmd] = useState('');
  const [spinnerIdx, setSpinnerIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isExiting, setIsExiting] = useState(false);
  const [unmounted, setUnmounted] = useState(false);

  // Sync automatically with page theme & live toggle changes
  useEffect(() => {
    setMode(detectCurrentTheme());

    const observer = new MutationObserver(() => {
      setMode(detectCurrentTheme());
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme'],
    });

    if (document.body) {
      observer.observe(document.body, {
        attributes: true,
        attributeFilter: ['class', 'data-theme'],
      });
    }

    const onStorage = () => setMode(detectCurrentTheme());
    window.addEventListener('storage', onStorage);

    return () => {
      observer.disconnect();
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  useEffect(() => {
    // Lock background scroll while loader is active
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    let charIndex = 0;
    const typeInterval = setInterval(() => {
      charIndex += 1;
      setTypedCmd(COMMAND_TEXT.slice(0, charIndex));
      if (charIndex >= COMMAND_TEXT.length) clearInterval(typeInterval);
    }, 18);

    const spinInterval = setInterval(() => {
      setSpinnerIdx((prev) => (prev + 1) % BRAILLE_FRAMES.length);
    }, 75);

    const startTime = performance.now();
    const duration = 2300;
    let rafId;

    const easeInOutCubic = (t) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    const animate = (now) => {
      const elapsed = now - startTime;
      const ratio = Math.min(elapsed / duration, 1);
      const eased = easeInOutCubic(ratio);

      setProgress(eased * 100);

      if (ratio < 1) {
        rafId = requestAnimationFrame(animate);
      } else {
        setTimeout(() => {
          document.body.style.overflow = prevOverflow;
          setIsExiting(true);
        }, 260);
        setTimeout(() => setUnmounted(true), 980);
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      document.body.style.overflow = prevOverflow;
      clearInterval(typeInterval);
      clearInterval(spinInterval);
      cancelAnimationFrame(rafId);
    };
  }, []);

  const handleMouseMove = (e) => {
    const { innerWidth, innerHeight } = window;
    const rotateY = ((e.clientX / innerWidth) - 0.5) * 6;
    const rotateX = (0.5 - (e.clientY / innerHeight)) * 6;
    setTilt({ x: rotateX, y: rotateY });
  };

  if (unmounted) return null;

  const t = THEMES[mode] || THEMES.light;
  const displayPercent = Math.round(progress);

  return (
    <div
      id="portfolio-sys-loader"
      onMouseMove={handleMouseMove}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 2147483647,
        backgroundColor: t.overlayBg,
        backgroundImage: t.overlayImage,
        backgroundSize: '100% 100%, 36px 36px, 36px 36px',
        color: t.textPrimary,
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.25rem',
        perspective: '1000px',
        opacity: isExiting ? 0 : 1,
        transform: isExiting ? 'scale(1.03) translateY(-12px)' : 'scale(1) translateY(0)',
        filter: isExiting ? 'blur(10px)' : 'blur(0px)',
        transition:
          'background-color 0.3s ease, opacity 0.7s cubic-bezier(0.22, 1, 0.36, 1), transform 0.7s cubic-bezier(0.22, 1, 0.36, 1), filter 0.7s cubic-bezier(0.22, 1, 0.36, 1)',
        pointerEvents: isExiting ? 'none' : 'auto',
      }}
    >
      {/* Animated Border Beam Wrapper */}
      <div
        style={{
          width: 'min(93vw, 576px)',
          padding: '1.5px',
          borderRadius: '15px',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: t.cardShadow,
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          transition: 'transform 0.22s ease-out',
          willChange: 'transform',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: '-60%',
            background: `conic-gradient(from 0deg, transparent 0%, transparent 72%, ${t.beamColor} 88%, transparent 100%)`,
            animation: 'spinBorderBeam 3.2s linear infinite',
            zIndex: 0,
          }}
        />

        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '15px',
            border: `1px solid ${t.cardBorder}`,
            zIndex: 1,
            pointerEvents: 'none',
          }}
        />

        {/* Main Frosted Terminal Card */}
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            background: t.cardBg,
            borderRadius: '13.5px',
            backdropFilter: 'blur(16px)',
            overflow: 'hidden',
          }}
        >
          {/* Top Terminal Header Bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0.85rem 1.35rem',
              backgroundColor: t.headerBg,
              borderBottom: t.headerBorder,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#FF5F56' }} />
              <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#FFBD2E' }} />
              <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#27C93F' }} />
              <span
                style={{
                  marginLeft: '0.6rem',
                  fontSize: '0.74rem',
                  color: t.textSecondary,
                  fontWeight: 500,
                  letterSpacing: '0.02em',
                }}
              >
                rashed@rocky-linux-10:~
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  backgroundColor: displayPercent === 100 ? t.accentGreen : t.accentGold,
                  animation: displayPercent < 100 ? 'pulseDot 1.2s ease-in-out infinite' : 'none',
                }}
              />
              <span
                style={{
                  fontSize: '0.68rem',
                  padding: '0.18rem 0.55rem',
                  borderRadius: '5px',
                  background: t.badgeBg,
                  color: t.badgeColor,
                  border: t.badgeBorder,
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                }}
              >
                SYS-INIT v10.2
              </span>
            </div>
          </div>

          {/* Terminal Body */}
          <div style={{ padding: '1.35rem 1.5rem 1.5rem' }}>
            {/* Live Typed Command Prompt */}
            <div
              style={{
                marginBottom: '1.2rem',
                fontSize: '0.82rem',
                display: 'flex',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.4rem',
              }}
            >
              <span style={{ color: t.accentGreen, fontWeight: 700 }}>❯</span>
              <span style={{ color: t.accentGold, fontWeight: 700 }}>root@prod</span>
              <span style={{ color: t.cmdText, fontWeight: 500 }}>{typedCmd}</span>
              <span
                style={{
                  display: 'inline-block',
                  width: '7px',
                  height: '14px',
                  backgroundColor: t.accentGold,
                  animation: 'termBlink 0.9s infinite',
                }}
              />
            </div>

            {/* Systemd Service Boot Rows */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0.55rem',
                marginBottom: '1.45rem',
                fontSize: '0.76rem',
              }}
            >
              {SYSTEM_SERVICES.map((srv) => {
                const isReady = displayPercent >= srv.threshold;
                return (
                  <div
                    key={srv.unit}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0.45rem 0.7rem',
                      borderRadius: '8px',
                      backgroundColor: isReady ? t.rowReadyBg : t.rowIdleBg,
                      border: isReady ? t.rowReadyBorder : t.rowIdleBorder,
                      opacity: isReady ? 1 : 0.65,
                      transform: isReady ? 'translateX(0)' : 'translateX(-3px)',
                      transition: 'all 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
                      gap: '0.5rem',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', minWidth: 0 }}>
                      <span
                        className={isReady ? 'ok-pop' : ''}
                        style={{
                          color: isReady ? t.accentGreen : t.accentGold,
                          fontWeight: 700,
                          whiteSpace: 'nowrap',
                          display: 'inline-block',
                        }}
                      >
                        {isReady ? '[  OK  ]' : `[  ${BRAILLE_FRAMES[spinnerIdx]}   ]`}
                      </span>
                      <span
                        style={{
                          color: isReady ? t.textPrimary : t.textSecondary,
                          fontWeight: 600,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {srv.unit}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexShrink: 0 }}>
                      <span
                        className="srv-desc"
                        style={{ color: t.textSecondary, fontSize: '0.7rem' }}
                      >
                        {srv.desc}
                      </span>
                      <span
                        style={{
                          fontSize: '0.66rem',
                          fontWeight: 600,
                          color: isReady ? t.accentGold : t.latencyIdle,
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        {isReady ? srv.latency : '--'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom Telemetry Progress Bar with Packet Shimmer */}
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '0.71rem',
                  marginBottom: '0.45rem',
                  color: t.textSecondary,
                }}
              >
                <span style={{ color: displayPercent === 100 ? t.accentGreen : t.textSecondary, fontWeight: 500 }}>
                  {displayPercent < 100
                    ? `${BRAILLE_FRAMES[spinnerIdx]} Mounting rootless containers & verifying routes...`
                    : '✓ Session ready → launching /home/rashed...'}
                </span>
                <span
                  style={{
                    color: t.accentGoldStrong,
                    fontWeight: 700,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {String(displayPercent).padStart(3, '0')}%
                </span>
              </div>

              <div
                style={{
                  width: '100%',
                  height: '4.5px',
                  backgroundColor: t.trackBg,
                  borderRadius: '999px',
                  overflow: 'hidden',
                  position: 'relative',
                }}
              >
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    background: t.trackGradient,
                    transformOrigin: 'left center',
                    transform: `scaleX(${progress / 100})`,
                    willChange: 'transform',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background:
                        'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.65) 50%, transparent 100%)',
                      animation: 'packetShimmer 1.1s ease-in-out infinite',
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes termBlink {
          0%, 49% { opacity: 1; }
          50%, 100% { opacity: 0; }
        }
        @keyframes spinBorderBeam {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes packetShimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        @keyframes pulseDot {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.45; transform: scale(0.82); }
        }
        @keyframes badgePop {
          0% { transform: scale(0.88); }
          60% { transform: scale(1.12); }
          100% { transform: scale(1); }
        }
        .ok-pop {
          animation: badgePop 0.32s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        @media (max-width: 480px) {
          .srv-desc { display: none; }
        }
      `}</style>
    </div>
  );
}