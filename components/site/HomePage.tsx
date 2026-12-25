import type { CSSProperties } from 'react';
import Link from 'next/link';
import { getSiteContent, makeT, pick, resolveSiteUrl } from '@/lib/content';
import { getLevelInfo, getToday } from '@/lib/level';
import { asset } from '@/lib/paths';
import type { Lang, SiteContent } from '@/lib/types';
import { AvatarImage, CopyButton, CountUp, CursorFx, Effects, MotionToggle, SoundFx, SoundToggle, ThemeToggle, Tilt } from './client';
import { Icon, type IconName } from './icons';

type T = (key: string) => string;

/** Staggered scroll-reveal: each sibling starts a little later. */
function delay(index: number, step = 80): CSSProperties {
  return { '--reveal-delay': `${index * step}ms` } as CSSProperties;
}
function rise(ms: number): CSSProperties {
  return { '--rise-delay': `${ms}ms` } as CSSProperties;
}

const NAV = [
  { id: 'profile', key: 'nav.profile' },
  { id: 'career', key: 'nav.career' },
  { id: 'loadout', key: 'nav.loadout' },
  { id: 'partners', key: 'nav.partners' },
  { id: 'contact', key: 'nav.contact' },
] as const;

function Header({ lang, t, nickname }: { lang: Lang; t: T; nickname: string }) {
  const langClass = (active: boolean) =>
    `flex min-h-9 items-center px-2.5 transition ${active ? 'text-accent' : 'text-muted hover:text-fg'}`;

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-bg/80 backdrop-blur-md">
      <div className="scroll-progress absolute inset-x-0 top-0 h-0.5 bg-linear-to-r from-accent to-accent-2" aria-hidden="true" />
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <a href="#top" className="flex items-center gap-3 font-display text-lg font-bold tracking-[0.25em] uppercase">
          {/* eslint-disable-next-line @next/next/no-img-element -- tiny static logo */}
          <img src={asset('/logo.png')} alt="" width={32} height={32} className="size-8" />
          <span>{nickname}</span>
        </a>

        <nav className="hidden items-center gap-6 font-display text-sm tracking-widest text-muted uppercase lg:flex xl:gap-8">
          {NAV.map((item) => (
            <a key={item.id} href={`#${item.id}`} data-nav={item.id} className="transition hover:text-accent">
              {t(item.key)}
            </a>
          ))}
        </nav>

        {/* one quiet toolbar: language | sound | effects | theme */}
        <div className="flex shrink-0 items-center divide-x divide-line border border-line">
          <div role="group" aria-label={t('a11y.lang')} className="flex items-center px-1 font-display text-xs font-semibold">
            <Link href="/" hrefLang="vi" aria-current={lang === 'vi' ? 'true' : undefined} className={langClass(lang === 'vi')}>
              VI
            </Link>
            <span aria-hidden="true" className="text-line">/</span>
            <Link href="/en" hrefLang="en" aria-current={lang === 'en' ? 'true' : undefined} className={langClass(lang === 'en')}>
              EN
            </Link>
          </div>
          <SoundToggle label={t('a11y.sound')} />
          <MotionToggle label={t('a11y.motion')} />
          <ThemeToggle label={t('a11y.theme')} />
        </div>
      </div>

      <nav className="flex justify-center gap-3 overflow-x-auto border-t border-line/70 px-4 py-2 font-display text-[11px] tracking-wider whitespace-nowrap text-muted uppercase lg:hidden">
        {NAV.map((item) => (
          <a key={item.id} href={`#${item.id}`} data-nav={item.id} className="px-1 py-1 hover:text-accent">
            {t(item.key)}
          </a>
        ))}
      </nav>
    </header>
  );
}

function Hero({ c, lang, t, today }: { c: SiteContent; lang: Lang; t: T; today: string }) {
  const { profile } = c;
  const level = getLevelInfo(profile.birthDate, today);
  const percent = level ? Math.round(level.progress * 100) : 0;
  const levelUp = level
    ? t('card.levelUp').replace('{level}', String(level.level + 1)).replace('{days}', String(level.daysLeft))
    : '';
  const birthYear = profile.birthDate.slice(0, 4);

  return (
    <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pt-14 pb-20 sm:px-6 md:grid-cols-[1.15fr_1fr] md:pt-24">
      <div>
        <p className="rise inline-flex items-center gap-2 border border-ok/40 bg-ok/10 px-3 py-1 font-display text-xs font-semibold tracking-[0.25em] text-ok uppercase">
          <span className="relative flex size-2">
            <span className="ping-dot absolute inline-flex size-full animate-ping rounded-full bg-ok opacity-60" />
            <span className="relative inline-flex size-2 rounded-full bg-ok" />
          </span>
          {t('hero.ready')}
        </p>

        <p className="rise mt-8 font-display text-lg text-muted" style={rise(80)}>
          {t('hero.greeting')}
        </p>
        {/* aria-label keeps the name readable as one word; the per-letter spans are visual only */}
        <h1 className="mt-1 font-display text-6xl leading-none font-bold tracking-wider uppercase sm:text-8xl" aria-label={profile.nickname}>
          <span className="glitch" data-text={profile.nickname} aria-hidden="true">
            {[...profile.nickname].map((char, i) => (
              <span key={i} className="hero-letter" style={{ '--i': i } as CSSProperties}>
                {char === ' ' ? ' ' : char}
              </span>
            ))}
          </span>
        </h1>
        <p className="rise mt-4 font-display text-xl font-semibold sm:text-2xl" style={rise(220)}>
          {pick(profile.fullName, lang)}
        </p>
        <p className="rise mt-1 font-display text-lg font-semibold sm:text-xl" style={rise(260)}>
          <span className="wipe inline-block bg-linear-to-r from-accent to-accent-2 bg-clip-text text-transparent">{pick(profile.role, lang)}</span>
        </p>
        <p className="rise mt-6 max-w-xl leading-relaxed text-muted" style={rise(320)}>
          {pick(profile.tagline, lang)}
        </p>

        <div className="rise mt-9 flex flex-wrap gap-3" style={rise(400)}>
          <a href="#contact" className="btn-primary">
            <span>{t('hero.cta.contact')}</span>
            <Icon name="arrowRight" className="size-4" />
          </a>
          <a href="#profile" className="btn-ghost">
            {t('hero.cta.profile')}
          </a>
        </div>
      </div>

      {/* player card */}
      <div className="rise mx-auto w-full max-w-sm" style={rise(200)}>
        <Tilt className="ember-glow">
          <aside className="hud-frame [--cut:22px]">
            <div className="hud-inner relative">
              <div className="relative aspect-4/5 overflow-hidden bg-surface-2">
                <AvatarImage src={asset(profile.avatar)} alt={`${profile.nickname} — ${pick(profile.fullName, lang)}`} />
                {/* scrims only behind the labels; the face area stays at full brightness */}
                <div className="scanline" aria-hidden="true" />
                <div className="absolute inset-x-0 top-0 h-20 bg-linear-to-b from-black/45 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-black/90 via-black/45 to-transparent" />
                <div className="absolute inset-x-0 top-0 flex items-center justify-between px-6 pt-5 font-display text-[11px] tracking-[0.3em] text-white/80 uppercase">
                  <span>Player Card</span>
                  <span>#{birthYear}</span>
                </div>
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 px-6 pb-5 text-white">
                  <div className="min-w-0">
                    <p className="font-display text-3xl font-bold tracking-wider uppercase">{profile.nickname}</p>
                    <p className="truncate font-display text-xs tracking-widest text-white/70 uppercase">
                      {t('card.class')}: <span className="text-amber-300">{pick(profile.roleShort, lang)}</span>
                    </p>
                  </div>
                  {level && (
                    <p className="flex shrink-0 flex-col items-center border border-orange-400/60 bg-black/50 px-3 py-1 font-display text-orange-400 backdrop-blur-sm">
                      <span className="text-[10px] tracking-widest uppercase">{t('card.level')}</span>
                      <span className="text-2xl leading-none font-bold">
                        <CountUp value={level.level} />
                      </span>
                    </p>
                  )}
                </div>
              </div>

              <div className="p-6">
                {level && (
                  <div>
                    <div className="flex justify-between font-display text-[11px] tracking-widest text-muted uppercase">
                      <span>XP</span>
                      <span>{levelUp}</span>
                    </div>
                    <div
                      role="progressbar"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={percent}
                      aria-label="XP"
                      className="mt-2 h-2 overflow-hidden bg-surface-2"
                    >
                      <div className="h-full" style={{ width: `${percent}%` }}>
                        <div className="xp-fill h-full bg-linear-to-r from-accent to-accent-2" />
                      </div>
                    </div>
                  </div>
                )}

                <dl className="mt-5 divide-y divide-dashed divide-line border-t border-line text-sm">
                  <div className="flex items-center justify-between gap-4 py-2.5">
                    <dt className="font-display text-[11px] tracking-widest text-muted uppercase">{t('card.base')}</dt>
                    <dd className="min-w-0 text-right font-semibold break-words">{pick(profile.location, lang)}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-4 py-2.5">
                    <dt className="font-display text-[11px] tracking-widest text-muted uppercase">{t('card.main')}</dt>
                    <dd className="min-w-0 text-right font-semibold break-words">{profile.mainGame}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-4 pt-2.5">
                    <dt className="font-display text-[11px] tracking-widest text-muted uppercase">{t('card.status')}</dt>
                    <dd className="flex min-w-0 items-center gap-2 text-right font-semibold text-ok">
                      <span className="size-2 rounded-full bg-ok" />
                      {pick(profile.status, lang)}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </aside>
        </Tilt>
      </div>
    </section>
  );
}

function SectionHead({ t, name }: { t: T; name: string }) {
  return (
    <div className="reveal">
      <p className="kicker">{t(`${name}.kicker`)}</p>
      <h2 className="section-title">{t(`${name}.title`)}</h2>
      <p className="mt-4 max-w-4xl leading-relaxed text-pretty text-muted">{t(`${name}.lead`)}</p>
    </div>
  );
}

const SECTION = 'scroll-mt-28 mx-auto max-w-6xl px-4 py-20 sm:px-6';

function ProfileSection({ c, lang, t }: { c: SiteContent; lang: Lang; t: T }) {
  return (
    <section id="profile" className={SECTION}>
      <SectionHead t={t} name="profile" />

      <h3 className="reveal sub-title mt-10">{t('profile.info')}</h3>
      <div className="reveal hud-frame mt-4">
        <dl className="hud-inner grid grid-cols-2 gap-px bg-line! lg:grid-cols-4">
          {c.info.map((row) => (
            <div key={row.id} className="bg-surface px-5 py-4 sm:px-6 sm:py-5">
              <dt className="font-display text-[11px] tracking-widest text-muted uppercase">{pick(row.label, lang)}</dt>
              <dd className="mt-1.5 font-semibold break-words sm:text-lg">{pick(row.value, lang)}</dd>
            </div>
          ))}
        </dl>
      </div>

      <h3 className="reveal sub-title mt-12">{t('profile.about')}</h3>
      <div className="mt-4 grid gap-5 lg:grid-cols-3">
        {c.bio.map((card, i) => (
          <article key={card.id} className="reveal hud-frame hud-lift" style={delay(i)}>
            <div className="hud-inner p-6">
              <p className="font-display text-xs font-semibold tracking-[0.25em] text-accent">{String(i + 1).padStart(2, '0')}</p>
              <h4 className="mt-2 font-display text-xl font-bold">{pick(card.title, lang)}</h4>
              <p className="mt-3 leading-relaxed text-muted">{pick(card.text, lang)}</p>
            </div>
          </article>
        ))}
      </div>

      <h3 className="reveal sub-title mt-12">{t('profile.perks')}</h3>
      <ul className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {c.perks.map((perk, i) => {
          const buff = perk.kind !== 'debuff';
          return (
            <li key={perk.id} className="reveal hud-frame hud-lift" style={delay(i)}>
              <div className="hud-inner flex flex-col p-5">
                <span
                  className={`inline-flex h-6 items-center self-start border px-2 font-display text-[11px] font-semibold tracking-wider uppercase ${
                    buff ? 'border-ok/40 bg-ok/10 text-ok' : 'border-warn/40 bg-warn/10 text-warn'
                  }`}
                >
                  {buff ? '▲' : '▼'} {t(buff ? 'perk.buff' : 'perk.debuff')}
                </span>
                <p className="mt-4 font-display text-lg font-semibold">{pick(perk.name, lang)}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{pick(perk.desc, lang)}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function CareerSection({ c, lang, t }: { c: SiteContent; lang: Lang; t: T }) {
  const edu = c.education;
  const eduRows = [
    ['edu.degree', pick(edu.degree, lang)],
    ['edu.faculty', pick(edu.faculty, lang)],
    ['edu.major', pick(edu.major, lang)],
  ].filter(([, value]) => value);

  return (
    <section id="career" className={SECTION}>
      <SectionHead t={t} name="career" />

      <h3 className="reveal sub-title mt-10">{t('career.experience')}</h3>
      <ol className="mt-4 grid gap-5 md:grid-cols-2">
        {c.experiences.map((item, i) => (
          <li key={item.id} className="reveal hud-frame hud-lift" style={delay(i, 60)}>
            <div className="hud-inner flex items-center gap-5 p-5">
              <span className="font-display text-3xl font-bold text-accent/40">{String(i + 1).padStart(2, '0')}</span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  {pick(item.title, lang) && (
                    <p className="font-display text-xs font-semibold tracking-widest text-accent uppercase">{pick(item.title, lang)}</p>
                  )}
                  {item.from && (
                    <p className="font-display text-xs tracking-wider whitespace-nowrap text-muted">
                      {item.from} - {item.to || t('career.present')}
                    </p>
                  )}
                </div>
                <p className="mt-1.5 font-display text-lg font-semibold">{pick(item.company, lang)}</p>
                {item.game && (
                  <p className="mt-1 text-sm text-muted">
                    {t('career.game')}: <span className="font-medium text-fg">{item.game}</span>
                  </p>
                )}
              </div>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-12 grid gap-x-6 gap-y-12 lg:grid-cols-[1.7fr_1fr]">
        <div className="reveal flex flex-col">
          <h3 className="sub-title">{t('career.skills')}</h3>
          <div className="hud-frame mt-4 flex-1">
            <ul className="hud-inner grid content-center gap-x-10 gap-y-6 p-6 sm:grid-cols-2">
              {c.skills.map((skill) => (
                <li key={skill.id}>
                  <p className="font-medium">{pick(skill.name, lang)}</p>
                  <div className="mt-2 h-1.5 bg-surface-2">
                    <div className="h-full" style={{ width: `${Math.min(100, Math.max(0, skill.level))}%` }}>
                      <div className="bar-fill h-full bg-linear-to-r from-accent to-accent-2" />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="reveal flex flex-col" style={delay(1)}>
          <h3 className="sub-title">{t('career.education')}</h3>
          <div className="hud-frame mt-4 flex-1">
            <div className="hud-inner flex flex-col justify-center p-6">
              <p className="font-display text-xs font-semibold tracking-widest text-accent uppercase">{edu.period}</p>
              <p className="mt-1 font-display text-lg font-semibold">{pick(edu.school, lang)}</p>
              <dl className="mt-4 divide-y divide-dashed divide-line border-t border-line text-sm">
                {eduRows.map(([key, value]) => (
                  <div key={key} className="flex items-baseline justify-between gap-4 py-2.5">
                    <dt className="font-display text-[11px] tracking-widest text-muted uppercase">{t(key)}</dt>
                    <dd className="text-right font-semibold">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function LoadoutSection({ c, lang, t }: { c: SiteContent; lang: Lang; t: T }) {
  return (
    <section id="loadout" className={SECTION}>
      <SectionHead t={t} name="loadout" />

      <h3 className="reveal sub-title mt-10">{t('loadout.games')}</h3>
      <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {c.games.map((game, i) => (
          <article key={game.id} className="reveal hud-frame hud-lift group" style={delay(i)}>
            <div className="hud-inner relative overflow-hidden p-5">
              <span className="pointer-events-none absolute -top-4 -right-2 font-display text-7xl font-bold text-fg/5 transition-colors group-hover:text-accent/10">
                {String(i + 1).padStart(2, '0')}
              </span>
              <div className="mb-4 inline-flex size-10 items-center justify-center bg-accent/10 text-accent">
                <Icon name="crosshair" />
              </div>
              <p className="font-display text-xs tracking-widest text-accent-2 uppercase">{pick(game.genre, lang)}</p>
              <h4 className="mt-1 font-display text-xl font-bold">{game.name}</h4>
              <p className="mt-2 text-sm text-muted">{pick(game.note, lang)}</p>
            </div>
          </article>
        ))}
      </div>

      <h3 className="reveal sub-title mt-12">{t('loadout.hobbies')}</h3>
      <ul className="mt-4 grid gap-5 md:grid-cols-3">
        {c.hobbies.map((hobby, i) => (
          <li key={hobby.id} className="reveal hud-frame hud-lift" style={delay(i)}>
            <div className="hud-inner flex gap-4 p-5">
              <span className="inline-flex size-10 shrink-0 items-center justify-center bg-accent/10 text-accent">
                <Icon name={hobby.icon} />
              </span>
              <div>
                <p className="font-display text-lg font-semibold">{pick(hobby.label, lang)}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted">{pick(hobby.desc, lang)}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Defence in depth: only ever render http(s), mailto and tel links, whatever is stored. */
function safeHref(url: string): string {
  return /^(https?:\/\/|mailto:|tel:)/i.test(url) ? url : '#';
}

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

function PartnersSection({ c, lang, t }: { c: SiteContent; lang: Lang; t: T }) {
  if (c.partners.length === 0) return null;
  return (
    <section id="partners" className={SECTION}>
      <SectionHead t={t} name="partners" />

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {c.partners.map((partner, i) => (
          <article key={partner.id} className="reveal hud-frame hud-lift" style={delay(i)}>
            <div className="hud-inner flex flex-col p-6">
              <div className="flex items-center justify-between">
                <span className="font-display text-xs tracking-widest text-muted uppercase">
                  {t('partners.slot')} {String(i + 1).padStart(2, '0')}
                </span>
                <span className="size-2 bg-accent shadow-[0_0_12px_var(--accent)]" />
              </div>
              <p className="mt-5 font-display text-sm font-semibold tracking-wider text-accent uppercase">{pick(partner.category, lang)}</p>
              <h3 className="mt-1 font-display text-3xl font-bold">{partner.name}</h3>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{pick(partner.desc, lang)}</p>
              <ul className="mt-5 flex flex-wrap gap-2">
                {partner.tags
                  .split(',')
                  .map((tag) => tag.trim())
                  .filter(Boolean)
                  .map((tag) => (
                    <li key={tag} className="border border-line px-2 py-0.5 font-display text-[11px] tracking-wider text-muted uppercase">
                      {tag}
                    </li>
                  ))}
              </ul>
              <a href={safeHref(partner.url)} target="_blank" rel="sponsored noopener noreferrer" data-track={`partner:${partner.name}`} className="btn-primary mt-6 w-full justify-between">
                <span>
                  {t('partners.visit')} · {hostOf(partner.url)}
                </span>
                <Icon name="arrowOut" className="size-4" />
              </a>
            </div>
          </article>
        ))}
      </div>

      <p className="reveal mt-8 flex gap-2 border-l-2 border-accent-2 bg-accent-2/5 px-4 py-3 text-sm text-muted">
        <span aria-hidden="true">ⓘ</span>
        <span>{t('partners.disclosure')}</span>
      </p>
    </section>
  );
}

function ContactSection({ c, lang, t }: { c: SiteContent; lang: Lang; t: T }) {
  return (
    <section id="contact" className={SECTION}>
      <SectionHead t={t} name="contact" />

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {c.contacts.map((item, i) => {
          const external = /^https?:/i.test(item.href);
          return (
            <div key={item.id} className="reveal hud-frame hud-lift" style={delay(i)}>
              <div className="hud-inner flex flex-col p-6">
                <div className="flex items-center gap-3 text-accent">
                  <Icon name={item.type as IconName} className="size-6" />
                  <span className="font-display text-xs font-semibold tracking-[0.25em] uppercase">{pick(item.label, lang)}</span>
                </div>
                <p className="selectable mt-4 flex-1 font-display text-2xl font-bold break-all sm:text-3xl">{item.display}</p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <a href={safeHref(item.href)} data-track={`contact:${item.type}`} className="btn-primary" {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                    {pick(item.action, lang) || pick(item.label, lang)}
                  </a>
                  <CopyButton value={item.copy || item.display} label={t('contact.copy')} copiedLabel={t('contact.copied')} track={`copy:${item.type}`} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function JsonLd({ c, lang }: { c: SiteContent; lang: Lang }) {
  const siteUrl = resolveSiteUrl(c.seo);
  const pageUrl = lang === 'vi' ? `${siteUrl}/` : `${siteUrl}/en`;
  const sameAs = c.contacts.filter((contact) => /^https?:/i.test(contact.href)).map((contact) => contact.href);
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        url: `${siteUrl}/`,
        name: c.seo.siteName,
        inLanguage: ['vi', 'en'],
      },
      {
        '@type': 'ProfilePage',
        '@id': `${pageUrl}#page`,
        url: pageUrl,
        name: pick(c.seo.title, lang),
        description: pick(c.seo.description, lang),
        inLanguage: lang,
        isPartOf: { '@id': `${siteUrl}/#website` },
        mainEntity: { '@id': `${siteUrl}/#person` },
      },
      {
        '@type': 'Person',
        '@id': `${siteUrl}/#person`,
        name: pick(c.profile.fullName, lang),
        alternateName: c.profile.nickname,
        url: `${siteUrl}/`,
        image: `${siteUrl}${c.profile.avatar}`,
        jobTitle: pick(c.profile.role, lang),
        birthDate: c.profile.birthDate,
        address: { '@type': 'PostalAddress', addressLocality: pick(c.profile.location, lang), addressCountry: 'VN' },
        alumniOf: { '@type': 'CollegeOrUniversity', name: pick(c.education.school, lang) },
        sameAs,
      },
    ],
  };
  // "<" is escaped so content can never close the script tag
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}

export async function HomePage({ lang }: { lang: Lang }) {
  const [c, today] = await Promise.all([getSiteContent(), getToday()]);
  const t = makeT(c.ui, lang);

  return (
    <div id="top" className="site-cursor">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:bg-accent focus:px-4 focus:py-2 focus:text-bg"
      >
        {t('a11y.skip')}
      </a>

      {/* background decor */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
        <div className="absolute -top-40 left-1/2 h-96 w-[48rem] max-w-[120vw] -translate-x-1/2 rounded-full bg-accent/15 blur-3xl" />
        <div className="absolute top-1/3 -right-32 h-80 w-80 rounded-full bg-accent-2/10 blur-3xl" />
        <div className="absolute inset-x-0 bottom-0 h-64 bg-linear-to-t from-accent/10 to-transparent" />
        <div className="absolute inset-0">
          {Array.from({ length: 10 }, (_, i) => (
            <span key={i} className="ember" />
          ))}
        </div>
      </div>

      <Header lang={lang} t={t} nickname={c.profile.nickname} />

      <main id="main">
        <Hero c={c} lang={lang} t={t} today={today} />
        <ProfileSection c={c} lang={lang} t={t} />
        <CareerSection c={c} lang={lang} t={t} />
        <LoadoutSection c={c} lang={lang} t={t} />
        <PartnersSection c={c} lang={lang} t={t} />
        <ContactSection c={c} lang={lang} t={t} />
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-muted sm:flex-row sm:px-6">
          <p>
            © {today.slice(0, 4)} {c.profile.nickname} · {t('footer.tagline')}
          </p>
          <a href="#top" className="font-display tracking-widest uppercase transition hover:text-accent">
            ▲ {t('footer.top')}
          </a>
        </div>
      </footer>

      <JsonLd c={c} lang={lang} />
      <Effects />
      <CursorFx />
      <SoundFx />
    </div>
  );
}
