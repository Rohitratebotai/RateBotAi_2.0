import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { nav } from '@/data/siteData';
import { useTheme } from '@/hooks/useTheme';
import { AnchorButton } from '@/components/ui/Button';
import logo from '@/assets/logo/logo.png';
import logo1 from '@/assets/logo/RATEBOTAI PNG LOGO WITH WHITE-01.png';

/**
 * Returns true if a hex color (#rgb or #rrggbb) is dark.
 * Uses perceived luminance so the navbar text can switch to white.
 */
function isDarkColor(color: string) {
  const hex = color.replace('#', '').trim();
  const full =
    hex.length === 3
      ? hex
          .split('')
          .map((c) => c + c)
          .join('')
      : hex;

  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);

  if ([r, g, b].some(Number.isNaN)) return false;

  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 < 0.5;
}

function Logo() {
  return (
    <Link
      to="/"
      className="flex items-center gap-2.5"
      aria-label="RateBotAI home"
    >
      <span className="flex items-center gap-2.5">
        <img className="h-8 w-auto" src={logo} alt="RateBotAI logo" />
        <img className="h-8 w-auto" src={logo1} alt="RateBotAI" />
      </span>
    </Link>
  );
}

function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggle } = useTheme();

  return (
    <button
      onClick={toggle}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      className={`relative flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
        className ??
        'text-navy-700 hover:bg-navy-50 dark:text-navy-200 dark:hover:bg-navy-800'
      }`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={theme}
          initial={{ opacity: 0, rotate: -45, scale: 0.6 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={{ opacity: 0, rotate: 45, scale: 0.6 }}
          transition={{ duration: 0.2 }}
          className="absolute"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

export function Navbar() {
  const { theme } = useTheme();

  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [headerBg, setHeaderBg] = useState<string | null>(null);

  const headerRef = useRef<HTMLDivElement>(null);

  // Scroll state (shrinks the navbar).
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);

    onScroll();

    window.addEventListener('scroll', onScroll, { passive: true });

    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Detect the section currently behind the navbar.
  // Sections can set data-header-bg, and optionally data-header-bg-dark
  // (used when the site is in dark mode).
  useEffect(() => {
    let frameId = 0;

    const updateHeaderBackground = () => {
      cancelAnimationFrame(frameId);

      frameId = requestAnimationFrame(() => {
        // Probe the middle of the real navbar height.
        const probeY = (headerRef.current?.offsetHeight ?? 80) / 2;

        const sections = document.querySelectorAll<HTMLElement>(
          '[data-header-bg]'
        );

        let activeBg: string | null = null;

        sections.forEach((section) => {
          const rect = section.getBoundingClientRect();

          if (rect.top <= probeY && rect.bottom > probeY) {
            activeBg =
              (theme === 'dark' && section.dataset.headerBgDark) ||
              section.dataset.headerBg ||
              null;
          }
        });

        setHeaderBg(activeBg);
      });
    };

    updateHeaderBackground();

    window.addEventListener('scroll', updateHeaderBackground, {
      passive: true,
    });
    window.addEventListener('resize', updateHeaderBackground);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('scroll', updateHeaderBackground);
      window.removeEventListener('resize', updateHeaderBackground);
    };
  }, [theme]);

  // Lock body scrolling when the mobile menu is open.
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';

    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const headerStyle = headerBg
    ? {
        backgroundColor: headerBg,
        backdropFilter: 'none',
      }
    : undefined;

  // null = no section override, fall back to the normal theme classes.
  const onDark = headerBg ? isDarkColor(headerBg) : null;

  const linkClass =
    onDark === null
      ? 'text-navy-600 hover:bg-navy-50 hover:text-navy-900 dark:text-navy-200 dark:hover:bg-navy-800 dark:hover:text-white'
      : onDark
        ? 'text-white/80 hover:bg-white/10 hover:text-white'
        : 'text-navy-600 hover:bg-navy-50 hover:text-navy-900';

  const iconClass =
    onDark === null
      ? undefined
      : onDark
        ? 'text-white hover:bg-white/10 hidden'
        : 'text-navy-800 hover:bg-navy-50 hidden';

  return (
    <>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-x-0 top-0 z-50"
      >
        <div
          ref={headerRef}
          style={headerStyle}
          className={`border-b transition-all duration-500 ${
            headerBg
              ? 'border-transparent'
              : scrolled
                ? 'border-canvas-line bg-canvas/80 backdrop-blur-xl dark:border-navy-700 dark:bg-navy-900/80'
                : 'border-transparent bg-transparent'
          }`}
        >
          <nav
            className={`container-px flex items-center justify-between transition-all duration-300 ${
              scrolled ? 'h-16' : 'h-20'
            }`}
            aria-label="Primary"
          >
            <Logo />

            {/* Desktop navigation */}
            <div className="hidden items-center gap-1 lg:flex">
              {nav.main.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${linkClass}`}
                >
                  {item.label}
                </a>
              ))}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
              <ThemeToggle className={iconClass} />

              <div className="hidden sm:block">
                <AnchorButton href={nav.actions[0].href} size="sm">
                  {nav.actions[0].label}
                </AnchorButton>
              </div>

              <button
                onClick={() => setOpen(true)}
                aria-label="Open menu"
                aria-expanded={open}
                className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors lg:hidden ${
                  iconClass ??
                  'text-navy-800 hover:bg-navy-50 dark:text-white dark:hover:bg-navy-800'
                }`}
              >
                <Menu size={20} />
              </button>
            </div>
          </nav>
        </div>
      </motion.header>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[60] bg-navy-900/95 backdrop-blur-xl lg:hidden"
          >
            <div className="container-px flex h-20 items-center justify-between">
              <Logo />

              <button
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="flex h-10 w-10 items-center justify-center rounded-full text-white transition-colors hover:bg-white/10"
              >
                <X size={22} />
              </button>
            </div>

            <motion.nav
              initial="hidden"
              animate="show"
              variants={{
                hidden: {},
                show: {
                  transition: {
                    staggerChildren: 0.06,
                    delayChildren: 0.05,
                  },
                },
              }}
              className="container-px mt-6 flex flex-col gap-2"
            >
              {nav.main.map((item) => (
                <motion.a
                  key={item.label}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  variants={{
                    hidden: { opacity: 0, x: -20 },
                    show: { opacity: 1, x: 0 },
                  }}
                  className="border-b border-white/10 py-5 text-2xl font-semibold text-white"
                >
                  {item.label}
                </motion.a>
              ))}

              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  show: { opacity: 1, y: 0 },
                }}
                className="mt-8"
              >
                <AnchorButton
                  href={nav.actions[0].href}
                  size="lg"
                  className="w-full"
                >
                  {nav.actions[0].label}
                </AnchorButton>
              </motion.div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}