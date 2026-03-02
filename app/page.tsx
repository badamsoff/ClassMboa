import Link from 'next/link'
import {
  BookOpen, Trophy, Zap, Target, Layers, ClipboardList,
  ArrowRight, CheckCircle2, Star, Sparkles, Users, TrendingUp,
  GraduationCap, ChevronRight, Play, Shield, Clock, Award
} from 'lucide-react'

const features = [
  {
    icon: BookOpen, title: 'Cours complets',
    desc: 'Leçons structurées couvrant tout le programme officiel camerounais (Terminale & 3ème)',
    gradient: 'linear-gradient(135deg, #1e40af, #3b6ef5)',
    glow: 'rgba(59,110,245,0.35)',
    tag: 'Contenus',
  },
  {
    icon: Trophy, title: 'Quiz interactifs',
    desc: 'Teste tes connaissances avec des quiz chronométrés et des épreuves blanches BAC',
    gradient: 'linear-gradient(135deg, #92400e, #f59e0b)',
    glow: 'rgba(245,158,11,0.35)',
    tag: 'Pratique',
  },
  {
    icon: Zap, title: 'Système XP & Niveaux',
    desc: 'Gagne de l\'expérience, monte en niveau et débloque des badges en étudiant',
    gradient: 'linear-gradient(135deg, #4c1d95, #8b5cf6)',
    glow: 'rgba(139,92,246,0.35)',
    tag: 'Gamification',
  },
  {
    icon: Target, title: 'Objectifs quotidiens',
    desc: '3 mini-objectifs par jour pour maintenir une routine d\'étude efficace',
    gradient: 'linear-gradient(135deg, #064e3b, #10b981)',
    glow: 'rgba(16,185,129,0.35)',
    tag: 'Routine',
  },
  {
    icon: Layers, title: 'Fiches de révision',
    desc: 'Cartes flash pour mémoriser rapidement les formules et définitions clés',
    gradient: 'linear-gradient(135deg, #831843, #ec4899)',
    glow: 'rgba(236,72,153,0.35)',
    tag: 'Mémorisation',
  },
  {
    icon: ClipboardList, title: 'Mode Examen BAC',
    desc: 'Simulations complètes dans les conditions réelles avec chronomètre',
    gradient: 'linear-gradient(135deg, #7f1d1d, #ef4444)',
    glow: 'rgba(239,68,68,0.35)',
    tag: 'Examen',
  },
]

const subjects = [
  { name: 'Mathématiques', emoji: '📐' },
  { name: 'Physique-Chimie', emoji: '⚗️' },
  { name: 'Sciences de la Vie', emoji: '🧬' },
  { name: 'Français', emoji: '📝' },
  { name: 'Anglais', emoji: '🌍' },
  { name: 'Histoire-Géo', emoji: '🗺️' },
  { name: 'Philosophie', emoji: '💭' },
  { name: 'Informatique', emoji: '💻' },
]

const stats = [
  { value: '500+', label: 'Leçons', icon: BookOpen },
  { value: '200+', label: 'Quiz', icon: Trophy },
  { value: '1 000+', label: 'Élèves', icon: Users },
  { value: '15+', label: 'Matières', icon: TrendingUp },
]

const testimonials = [
  {
    name: 'Aminata K.',
    class: 'Terminale C',
    text: 'ClassMboa m\'a aidée à décrocher 18/20 en Maths au BAC. Les quiz sont exactement comme les vraies épreuves !',
    stars: 5,
    avatar: 'AK',
    color: '#3b6ef5',
  },
  {
    name: 'Jean-Baptiste M.',
    class: 'Terminale D',
    text: 'Le système de points me motive vraiment. Je révise tous les jours et mes notes s\'améliorent.',
    stars: 5,
    avatar: 'JM',
    color: '#8b5cf6',
  },
  {
    name: 'Fatou N.',
    class: '3ème',
    text: 'Les fiches de révision sont parfaites. Je peux les consulter partout, même en déplacement.',
    stars: 5,
    avatar: 'FN',
    color: '#10b981',
  },
]

const whyItems = [
  { icon: Shield, text: 'Programme 100% adapté au BAC camerounais (A, C, D)' },
  { icon: Zap, text: 'Interface gamifiée qui rend l\'étude motivante' },
  { icon: TrendingUp, text: 'Suivi de progression détaillé par matière' },
  { icon: Star, text: 'Accès gratuit à tous les cours de base' },
  { icon: Clock, text: 'Disponible sur téléphone et ordinateur' },
  { icon: Award, text: 'Contenu vérifié par des enseignants certifiés' },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen overflow-x-hidden" style={{ background: '#070b16', color: '#e2e8f4' }}>

      {/* ─── Sticky Nav ─── */}
      <nav
        className="sticky top-0 z-50"
        style={{
          background: 'rgba(7,11,22,0.75)',
          backdropFilter: 'blur(24px) saturate(160%)',
          WebkitBackdropFilter: 'blur(24px) saturate(160%)',
          borderBottom: '1px solid rgba(255,255,255,0.05)',
        }}
      >
        <div className="max-w-6xl mx-auto px-5 py-3.5 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{
                background: 'linear-gradient(135deg, #3b6ef5 0%, #1d3fcc 100%)',
                boxShadow: '0 0 16px rgba(59,110,245,0.5)',
              }}
            >
              <GraduationCap size={17} className="text-white" />
            </div>
            <span className="font-black text-lg tracking-tight text-white">ClassMboa</span>
          </div>

          {/* Nav links */}
          <div className="hidden md:flex items-center gap-6 text-sm font-semibold" style={{ color: 'rgba(226,232,244,0.55)' }}>
            <a href="#features" className="hover:text-white transition-colors duration-200">Fonctionnalités</a>
            <a href="#subjects" className="hover:text-white transition-colors duration-200">Matières</a>
            <a href="#testimonials" className="hover:text-white transition-colors duration-200">Témoignages</a>
          </div>

          {/* CTA buttons */}
          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="px-4 py-2 text-sm font-semibold rounded-xl transition-all duration-200 hover:text-white"
              style={{ color: 'rgba(226,232,244,0.55)' }}
            >
              Connexion
            </Link>
            <Link
              href="/register"
              className="flex items-center gap-1.5 px-4 py-2 text-sm font-bold text-white rounded-xl transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
              style={{
                background: 'linear-gradient(135deg, #3b6ef5, #1d3fcc)',
                boxShadow: '0 4px 16px rgba(59,110,245,0.4)',
              }}
            >
              S&apos;inscrire <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      </nav>

      {/* ─── Hero ─── */}
      <section className="relative overflow-hidden min-h-screen flex items-center">
        {/* Layered ambient lights */}
        <div className="absolute inset-0 pointer-events-none select-none">
          <div
            className="absolute -top-32 left-1/2 -translate-x-1/2 w-[900px] h-[700px] rounded-full"
            style={{ background: 'radial-gradient(ellipse, rgba(59,110,245,0.18) 0%, transparent 70%)', filter: 'blur(10px)' }}
          />
          <div
            className="absolute top-1/3 -right-32 w-[500px] h-[500px] rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.12) 0%, transparent 70%)' }}
          />
          <div
            className="absolute bottom-0 -left-24 w-[400px] h-[400px] rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(16,185,129,0.08) 0%, transparent 70%)' }}
          />
          {/* Dot grid */}
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.04) 1px, transparent 0)',
              backgroundSize: '36px 36px',
            }}
          />
          {/* Horizontal accent line */}
          <div
            className="absolute left-0 right-0"
            style={{
              top: '55%',
              height: '1px',
              background: 'linear-gradient(90deg, transparent, rgba(59,110,245,0.25), rgba(139,92,246,0.25), transparent)',
            }}
          />
        </div>

        <div className="relative max-w-6xl mx-auto px-5 py-32 w-full">
          <div className="max-w-3xl mx-auto text-center">
            {/* Badge */}
           

            {/* Headline */}
            <h1 className="font-black leading-[1.06] tracking-tight mb-7" style={{ fontSize: 'clamp(2.6rem, 7vw, 5.5rem)' }}>
              <span className="block text-white">Apprends mieux,</span>
              <span
                className="block mt-1"
                style={{
                  background: 'linear-gradient(135deg, #5a93f8 0%, #3b6ef5 40%, #a78bfa 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                Réussis brillamment
              </span>
            </h1>

            <p
              className="text-lg md:text-xl mb-12 max-w-xl mx-auto font-medium leading-relaxed"
              style={{ color: 'rgba(226,232,244,0.55)' }}
            >
              La plateforme gamifiée qui aide les lycéens camerounais à maîtriser leur programme et décrocher leur Examen.
            </p>

            {/* CTA row */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-20">
              <Link
                href="/register"
                className="group inline-flex items-center justify-center gap-2.5 px-9 py-4.5 rounded-2xl font-black text-base text-white transition-all duration-300 hover:-translate-y-1"
                style={{
                  background: 'linear-gradient(135deg, #3b6ef5, #1d3fcc)',
                  boxShadow: '0 8px 32px rgba(59,110,245,0.45), 0 0 0 1px rgba(255,255,255,0.06)',
                  padding: '1rem 2.25rem',
                }}
              >
                Commencer gratuitement
                <ArrowRight size={18} className="group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl font-bold text-sm transition-all duration-200 hover:-translate-y-0.5"
                style={{
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  color: 'rgba(226,232,244,0.75)',
                  padding: '1rem 2rem',
                }}
              >
                <Play size={15} className="opacity-70" />
                J&apos;ai déjà un compte
              </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 max-w-2xl mx-auto">
              {stats.map(({ value, label, icon: Icon }) => (
                <div
                  key={label}
                  className="py-5 px-3 rounded-2xl text-center transition-all duration-300 hover:-translate-y-0.5 hover:border-white/10"
                  style={{
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.06)',
                    backdropFilter: 'blur(8px)',
                  }}
                >
                  <Icon size={16} className="mx-auto mb-2" style={{ color: '#5a93f8', opacity: 0.7 }} />
                  <p className="text-2xl font-black text-white leading-none">{value}</p>
                  <p className="text-xs font-semibold mt-1.5" style={{ color: 'rgba(226,232,244,0.4)' }}>{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── Features ─── */}
      <section id="features" className="py-28" style={{ background: '#0a0e1c' }}>
        <div className="max-w-6xl mx-auto px-5">
          {/* Section header */}
          <div className="text-center mb-18 mb-16">
            <div
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold mb-5"
              style={{ background: 'rgba(59,110,245,0.1)', border: '1px solid rgba(59,110,245,0.2)', color: '#93c5fd' }}
            >
              <Star size={11} className="text-yellow-400" /> Fonctionnalités
            </div>
            <h2 className="text-4xl md:text-5xl font-black text-white leading-tight mb-4">
              Tout ce dont tu as besoin<br />
              <span style={{ color: 'rgba(226,232,244,0.45)', fontWeight: 700, fontSize: '0.9em' }}>pour exceller</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            {features.map(({ icon: Icon, title, desc, gradient, glow, tag }, i) => (
              <div
                key={title}
                className="group p-6 rounded-2xl transition-all duration-300 hover:-translate-y-1.5 cursor-default"
                style={{
                  background: 'rgba(255,255,255,0.025)',
                  border: '1px solid rgba(255,255,255,0.07)',
                  transitionDelay: `${i * 40}ms`,
                }}
              >
                {/* Icon */}
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center mb-5 shadow-lg"
                  style={{ background: gradient, boxShadow: `0 6px 20px ${glow}` }}
                >
                  <Icon size={21} className="text-white" />
                </div>
                {/* Tag */}
                <span
                  className="inline-block text-[10px] font-black px-2 py-0.5 rounded-full mb-3 uppercase tracking-wider"
                  style={{ background: 'rgba(255,255,255,0.05)', color: 'rgba(226,232,244,0.4)' }}
                >
                  {tag}
                </span>
                <h3 className="font-bold text-white text-base mb-2 leading-snug">{title}</h3>
                <p className="text-sm leading-relaxed font-medium" style={{ color: 'rgba(226,232,244,0.45)' }}>
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Subjects ─── */}
      <section id="subjects" className="py-24" style={{ background: '#070b16' }}>
        <div className="max-w-4xl mx-auto px-5 text-center">
          <div
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold mb-5"
            style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', color: '#6ee7b7' }}
          >
            <BookOpen size={11} /> Matières disponibles
          </div>
          <h2 className="text-3xl md:text-4xl font-black text-white mb-3">Toutes tes matières</h2>
          <p className="mb-10 font-medium text-sm" style={{ color: 'rgba(226,232,244,0.45)' }}>
            Couverture complète du programme officiel camerounais
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            {subjects.map(({ name, emoji }) => (
              <span
                key={name}
                className="flex items-center gap-2 px-5 py-2.5 rounded-2xl font-bold text-sm transition-all duration-200 hover:-translate-y-0.5 cursor-default"
                style={{
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  color: 'rgba(226,232,244,0.75)',
                }}
              >
                <span>{emoji}</span>
                {name}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Testimonials ─── */}
      <section id="testimonials" className="py-24" style={{ background: '#0a0e1c' }}>
        <div className="max-w-6xl mx-auto px-5">
          <div className="text-center mb-14">
            <div
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold mb-5"
              style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)', color: '#fcd34d' }}
            >
              <Star size={11} className="fill-yellow-400 text-yellow-400" /> Témoignages
            </div>
            <h2 className="text-3xl md:text-4xl font-black text-white mb-3">Ce que disent nos élèves</h2>
            <p className="font-medium text-sm" style={{ color: 'rgba(226,232,244,0.45)' }}>
              Des résultats réels, des histoires vraies
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {testimonials.map(({ name, class: cls, text, stars, avatar, color }) => (
              <div
                key={name}
                className="p-6 rounded-2xl flex flex-col gap-4"
                style={{
                  background: 'rgba(255,255,255,0.025)',
                  border: '1px solid rgba(255,255,255,0.07)',
                }}
              >
                {/* Stars */}
                <div className="flex gap-1">
                  {Array.from({ length: stars }).map((_, i) => (
                    <Star key={i} size={13} className="text-yellow-400 fill-yellow-400" />
                  ))}
                </div>
                <p className="text-sm leading-relaxed font-medium flex-1" style={{ color: 'rgba(226,232,244,0.7)' }}>
                  &ldquo;{text}&rdquo;
                </p>
                {/* Author */}
                <div className="flex items-center gap-3 pt-2" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-black text-white shrink-0"
                    style={{ background: color, boxShadow: `0 4px 12px ${color}60` }}
                  >
                    {avatar}
                  </div>
                  <div>
                    <p className="font-bold text-white text-sm leading-none">{name}</p>
                    <p className="text-xs font-semibold mt-0.5" style={{ color: 'rgba(226,232,244,0.4)' }}>{cls}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Why ClassMboa ─── */}
      <section className="py-24" style={{ background: '#070b16' }}>
        <div className="max-w-6xl mx-auto px-5">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            {/* Left */}
            <div>
              <div
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold mb-6"
                style={{ background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.2)', color: '#c4b5fd' }}
              >
                <Sparkles size={11} /> Pourquoi nous choisir
              </div>
              <h2 className="text-4xl font-black text-white mb-8 leading-tight">
                La plateforme faite<br />
                <span
                  style={{
                    background: 'linear-gradient(135deg, #5a93f8, #a78bfa)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >
                  pour toi
                </span>
              </h2>
              <div className="space-y-3.5">
                {whyItems.map(({ icon: ItemIcon, text }, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3.5 p-3.5 rounded-xl transition-all duration-200 hover:bg-white/[0.02]"
                  >
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                      style={{ background: 'rgba(59,110,245,0.12)', border: '1px solid rgba(59,110,245,0.18)' }}
                    >
                      <ItemIcon size={15} style={{ color: '#5a93f8' }} />
                    </div>
                    <span className="text-sm font-medium leading-relaxed" style={{ color: 'rgba(226,232,244,0.7)' }}>
                      {text}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right – BAC card */}
            <div className="relative">
              {/* Glow behind card */}
              <div
                className="absolute -inset-4 rounded-3xl"
                style={{
                  background: 'radial-gradient(ellipse at center, rgba(29,63,204,0.25), transparent 70%)',
                  filter: 'blur(20px)',
                }}
              />
              <div
                className="relative p-8 rounded-3xl overflow-hidden text-white"
                style={{ background: 'linear-gradient(135deg, #0f1f5c, #1d3fcc 50%, #2550ea)' }}
              >
                {/* Decorative circles */}
                <div
                  className="absolute -top-12 -right-12 w-52 h-52 rounded-full opacity-10"
                  style={{ background: 'radial-gradient(circle, white, transparent)' }}
                />
                <div
                  className="absolute -bottom-8 -left-8 w-36 h-36 rounded-full opacity-08"
                  style={{ background: 'radial-gradient(circle, rgba(167,139,250,0.4), transparent)' }}
                />
                {/* Dot grid overlay */}
                <div
                  className="absolute inset-0"
                  style={{
                    backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.06) 1px, transparent 0)',
                    backgroundSize: '20px 20px',
                  }}
                />
                <div className="relative">
                  <div className="text-4xl mb-4">🏆</div>
                  <div
                    className="inline-block text-[10px] font-black px-3 py-1 rounded-full mb-3 uppercase tracking-wider"
                    style={{ background: 'rgba(255,255,255,0.12)', color: '#bfdbfe' }}
                  >
                    Mode premium
                  </div>
                  <h3 className="text-2xl font-black mb-2 leading-snug">Mode Examen BAC</h3>
                  <p className="text-blue-200 mb-7 text-sm leading-relaxed font-medium opacity-90">
                    Entraîne-toi avec de vraies simulations d&apos;épreuves dans les conditions réelles du BAC.
                  </p>
                  <div className="space-y-2.5 mb-7">
                    {['Chronomètre actif', 'Questions officielles', 'Correction détaillée', 'Suivi des progrès'].map(f => (
                      <div key={f} className="flex items-center gap-2.5 text-sm font-semibold">
                        <CheckCircle2 size={15} className="text-yellow-400" />
                        <span className="text-white">{f}</span>
                      </div>
                    ))}
                  </div>
                  <Link
                    href="/register"
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl font-black text-sm text-gray-900 transition-all hover:-translate-y-0.5"
                    style={{ background: '#fbbf24', boxShadow: '0 4px 20px rgba(251,191,36,0.45)' }}
                  >
                    Commencer <ChevronRight size={14} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section className="py-28 relative overflow-hidden" style={{ background: '#0a0e1c' }}>
        {/* Multi-layer ambient */}
        <div className="absolute inset-0 pointer-events-none">
          <div
            className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[700px] rounded-full"
            style={{ background: 'radial-gradient(ellipse, rgba(59,110,245,0.16) 0%, transparent 65%)', filter: 'blur(20px)' }}
          />
          <div
            className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full"
            style={{ background: 'radial-gradient(ellipse, rgba(139,92,246,0.1) 0%, transparent 70%)', filter: 'blur(20px)' }}
          />
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.03) 1px, transparent 0)',
              backgroundSize: '28px 28px',
            }}
          />
        </div>

        <div className="relative max-w-2xl mx-auto px-5 text-center">
          <div
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-8 mx-auto"
            style={{
              background: 'linear-gradient(135deg, #3b6ef5, #1d3fcc)',
              boxShadow: '0 0 40px rgba(59,110,245,0.4)',
            }}
          >
            <GraduationCap size={28} className="text-white" />
          </div>

          <h2
            className="font-black mb-5 leading-tight"
            style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)', color: '#ffffff' }}
          >
            Prêt à réussir<br />
            <span
              style={{
                background: 'linear-gradient(135deg, #5a93f8, #a78bfa)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              ton BAC ?
            </span>
          </h2>

          <p className="text-base mb-10 font-medium" style={{ color: 'rgba(226,232,244,0.5)' }}>
            Rejoins des milliers d&apos;élèves camerounais qui se préparent avec ClassMboa
          </p>

          <Link
            href="/register"
            className="group inline-flex items-center gap-3 px-10 py-4 rounded-2xl font-black text-base text-white transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl"
            style={{
              background: 'linear-gradient(135deg, #3b6ef5, #1d3fcc)',
              boxShadow: '0 8px 36px rgba(59,110,245,0.5)',
            }}
          >
            Créer mon compte gratuit
            <ArrowRight size={18} className="group-hover:translate-x-0.5 transition-transform" />
          </Link>

          <div className="flex items-center justify-center gap-6 mt-8">
            {['Gratuit', 'Sans carte bancaire', 'Toujours disponible'].map((item, i) => (
              <div key={item} className="flex items-center gap-1.5">
                {i > 0 && <span className="w-1 h-1 rounded-full bg-white/20 mr-4" />}
                <CheckCircle2 size={12} style={{ color: '#34d399' }} />
                <span className="text-xs font-semibold" style={{ color: 'rgba(226,232,244,0.4)' }}>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Footer ─── */}
      <footer
        className="py-10"
        style={{ background: '#040710', borderTop: '1px solid rgba(255,255,255,0.05)' }}
      >
        <div className="max-w-6xl mx-auto px-5 flex flex-col md:flex-row items-center justify-between gap-5">
          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #3b6ef5, #1d3fcc)' }}
            >
              <GraduationCap size={13} className="text-white" />
            </div>
            <span className="font-black text-white text-sm">ClassMboa</span>
          </div>
          <p className="text-xs font-semibold" style={{ color: 'rgba(226,232,244,0.25)' }}>
            © 2026 ClassMboa · Plateforme éducative camerounaise
          </p>
          <div className="flex items-center gap-5 text-xs font-semibold" style={{ color: 'rgba(226,232,244,0.35)' }}>
            <Link href="/login" className="hover:text-white transition-colors duration-200">Connexion</Link>
            <Link href="/register" className="hover:text-white transition-colors duration-200">Inscription</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
