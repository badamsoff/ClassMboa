import Link from 'next/link'
import { GraduationCap, BookOpen, Trophy, Zap, Target, Sparkles, CheckCircle2 } from 'lucide-react'

const highlights = [
  { icon: BookOpen,  text: '500+ leçons structurées',       color: '#5a93f8', bg: 'rgba(91,147,248,0.1)',   border: 'rgba(91,147,248,0.2)'  },
  { icon: Trophy,    text: 'Quiz & simulations BAC',         color: '#fbbf24', bg: 'rgba(251,191,36,0.1)',   border: 'rgba(251,191,36,0.2)'  },
  { icon: Zap,       text: 'Système XP & classements',       color: '#a78bfa', bg: 'rgba(167,139,250,0.1)',  border: 'rgba(167,139,250,0.2)' },
  { icon: Target,    text: 'Objectifs quotidiens motivants', color: '#34d399', bg: 'rgba(52,211,153,0.1)',   border: 'rgba(52,211,153,0.2)'  },
]

const proofAvatars = [
  { initials: 'AK', color: '#3b6ef5' },
  { initials: 'JM', color: '#8b5cf6' },
  { initials: 'FN', color: '#10b981' },
  { initials: 'CT', color: '#f59e0b' },
  { initials: 'BL', color: '#ec4899' },
]

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex" style={{ background: '#060a14' }}>

      {/* ══ LEFT PANEL ══ */}
      <div className="hidden lg:flex lg:w-[52%] xl:w-[54%] relative flex-col justify-between overflow-hidden p-14">

        {/* ── Background layers ── */}
        <div className="absolute inset-0 pointer-events-none select-none">
          {/* Base gradient */}
          <div className="absolute inset-0"
            style={{ background: 'linear-gradient(145deg, #050812 0%, #0b1535 45%, #10204a 75%, #0f1d45 100%)' }} />
          {/* Top-right glow */}
          <div className="absolute -top-40 -right-40 w-[700px] h-[700px] rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(59,110,245,0.2) 0%, transparent 60%)', filter: 'blur(8px)' }} />
          {/* Bottom-left glow */}
          <div className="absolute -bottom-32 -left-16 w-[500px] h-[500px] rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.14) 0%, transparent 65%)' }} />
          {/* Center subtle glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] rounded-full"
            style={{ background: 'radial-gradient(ellipse, rgba(59,110,245,0.06) 0%, transparent 70%)' }} />
          {/* Dot grid */}
          <div className="absolute inset-0"
            style={{
              backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.03) 1px, transparent 0)',
              backgroundSize: '30px 30px',
            }} />
          {/* Top accent line */}
          <div className="absolute top-0 left-0 right-0 h-px"
            style={{ background: 'linear-gradient(90deg, transparent, rgba(59,110,245,0.7), rgba(139,92,246,0.5), transparent)' }} />
          {/* Right border */}
          <div className="absolute top-0 right-0 bottom-0 w-px"
            style={{ background: 'linear-gradient(180deg, transparent, rgba(59,110,245,0.25), rgba(139,92,246,0.2), transparent)' }} />
        </div>

        {/* ── Logo ── */}
        <div className="relative">
          <Link href="/" className="inline-flex items-center gap-3 group">
            <div className="w-11 h-11 rounded-2xl flex items-center justify-center relative overflow-hidden"
              style={{
                background: 'linear-gradient(135deg, #3b6ef5, #1d3fcc)',
                boxShadow: '0 0 28px rgba(59,110,245,0.6)',
              }}
            >
              <GraduationCap size={21} className="text-white relative z-10" />
              {/* shine */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                style={{ background: 'linear-gradient(105deg, transparent 30%, rgba(255,255,255,0.18) 50%, transparent 70%)' }} />
            </div>
            <div>
              <span className="font-black text-xl text-white tracking-tight block leading-tight">ClassMboa</span>
              <span className="text-[10px] font-semibold block" style={{ color: 'rgba(148,163,255,0.55)' }}>Portail Étudiant</span>
            </div>
          </Link>
        </div>

        {/* ── Main copy ── */}
        <div className="relative space-y-10 max-w-sm">
          <div>
            {/* Badge */}
            <div
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold mb-8"
              style={{
                background: 'rgba(59,110,245,0.1)',
                border: '1px solid rgba(59,110,245,0.28)',
                color: '#93c5fd',
                backdropFilter: 'blur(8px)',
              }}
            >
              <Sparkles size={10} className="text-yellow-400" />
              Plateforme N°1 · Lycéens camerounais
            </div>

            {/* Headline */}
            <h2
              className="font-black leading-[1.06] tracking-tight text-white mb-5"
              style={{ fontSize: 'clamp(2rem, 3vw, 3.2rem)' }}
            >
              Apprends mieux,{' '}
              <span
                style={{
                  background: 'linear-gradient(135deg, #5a93f8 0%, #3b6ef5 40%, #a78bfa 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                réussis brillamment
              </span>
            </h2>

            <p className="text-[15px] font-medium leading-relaxed" style={{ color: 'rgba(226,232,244,0.48)' }}>
              La plateforme gamifiée qui transforme tes révisions en victoires. Cours, quiz, classements et bien plus.
            </p>
          </div>

          {/* Feature list */}
          <div className="space-y-2.5">
            {highlights.map(({ icon: Icon, text, color, bg, border }) => (
              <div
                key={text}
                className="flex items-center gap-3.5 px-4 py-3 rounded-2xl transition-all duration-200 hover:scale-[1.01]"
                style={{
                  background: 'rgba(255,255,255,0.025)',
                  border: '1px solid rgba(255,255,255,0.06)',
                }}
              >
                <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: bg, border: `1px solid ${border}` }}>
                  <Icon size={15} style={{ color }} />
                </div>
                <span className="text-sm font-semibold" style={{ color: 'rgba(226,232,244,0.72)' }}>{text}</span>
                <CheckCircle2 size={13} className="ml-auto shrink-0" style={{ color: 'rgba(52,211,153,0.5)' }} />
              </div>
            ))}
          </div>
        </div>

        {/* ── Social proof ── */}
        <div className="relative">
          <div
            className="flex items-center gap-4 px-5 py-4 rounded-2xl"
            style={{
              background: 'rgba(255,255,255,0.025)',
              border: '1px solid rgba(255,255,255,0.07)',
              backdropFilter: 'blur(12px)',
            }}
          >
            {/* Stacked avatars */}
            <div className="flex -space-x-2.5 shrink-0">
              {proofAvatars.map(({ initials, color }) => (
                <div
                  key={initials}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-black text-white border-2"
                  style={{ background: color, borderColor: '#060a14', boxShadow: `0 0 0 1px ${color}40` }}
                >
                  {initials}
                </div>
              ))}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-black text-white leading-tight">1 000+ élèves actifs</p>
              <div className="flex items-center gap-1 mt-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <span key={i} className="text-yellow-400 text-[11px]">★</span>
                ))}
                <span className="text-[11px] font-bold ml-1.5" style={{ color: 'rgba(226,232,244,0.4)' }}>4.9 / 5</span>
              </div>
            </div>
            <div className="shrink-0 text-right">
              <div className="text-lg font-black text-white">100%</div>
              <div className="text-[10px] font-semibold" style={{ color: '#34d399' }}>Gratuit</div>
            </div>
          </div>
        </div>
      </div>

      {/* ══ RIGHT PANEL ══ */}
      <div className="flex-1 flex flex-col min-h-screen relative overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0" style={{ background: '#0a0f1e' }} />
          <div className="absolute top-0 right-0 w-72 h-72 rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.09) 0%, transparent 70%)', transform: 'translate(25%,-25%)' }} />
          <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(59,110,245,0.08) 0%, transparent 70%)', transform: 'translate(-25%,25%)' }} />
        </div>

        {/* Mobile logo */}
        <div className="lg:hidden relative px-6 pt-7 pb-2">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #3b6ef5, #1d3fcc)', boxShadow: '0 0 18px rgba(59,110,245,0.45)' }}>
              <GraduationCap size={17} className="text-white" />
            </div>
            <span className="font-black text-lg text-white tracking-tight">ClassMboa</span>
          </Link>
        </div>

        {/* Form area */}
        <div className="relative flex-1 flex items-center justify-center px-6 py-10">
          <div className="w-full max-w-[420px] animate-fade-up">
            {children}
          </div>
        </div>

        {/* Back to home */}
        <div className="relative px-6 pb-7 text-center">
          <Link href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold transition-all duration-200 hover:text-white group"
            style={{ color: 'rgba(226,232,244,0.28)' }}
          >
            <span className="transition-transform duration-200 group-hover:-translate-x-0.5">←</span>
            Retour à l&apos;accueil
          </Link>
        </div>
      </div>
    </div>
  )
}
