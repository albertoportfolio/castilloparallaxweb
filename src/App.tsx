import { motion } from 'framer-motion';
import { Shield, Sword, Crown, Scroll, Flame } from 'lucide-react';
import { ParallaxScene } from './components/ParallaxScene';
import { cn } from './lib/utils';

// ─── Medieval Section Data ───────────────────────────────
const features = [
  {
    icon: Shield,
    title: 'Fortaleza Inexpugnable',
    description:
      'Muros de piedra milenaria protegen el reino de las sombras que acechan mas alla de las montanas.',
  },
  {
    icon: Sword,
    title: 'Caballeros de la Orden',
    description:
      'Guerreros juramentados que custodian los secretos antiguos del castillo y sus tierras.',
  },
  {
    icon: Crown,
    title: 'Linaje Real',
    description:
      'Una dinastia que ha gobernado estas tierras desde tiempos inmemoriales con sabiduria y honor.',
  },
  {
    icon: Scroll,
    title: 'Pergaminos Arcanos',
    description:
      'Conocimiento ancestral escrito en lenguas olvidadas, guardado en las profundidades de la torre.',
  },
] as const;

const loreText = [
  'En las cronicas del Primer Amanecer se cuenta que estas tierras fueron forjadas por el aliento de los dragones y la voluntad de los dioses antiguos. Las montanas se alzaron como guardianes petreos, y la niebla desciende cada noche para ocultar los secretos del valle.',
  'El castillo de Umbra fue erigido sobre las ruinas de una fortaleza aun mas antigua, cuyos origenes se pierden en la bruma del tiempo. Sus muros han resistido asedios de reyes, plagas de sombras y la lenta erosion de los siglos.',
  'Se dice que en las noches sin luna, cuando la niebla cubre el bosque, los estandartes del castillo ondean solos, como si un viento fantasmal recordara las batallas de antano.',
];

// ─── Animation Variants ──────────────────────────────────
const fadeInUp = {
  hidden: { opacity: 0, y: 35 },
  visible: { opacity: 1, y: 0 },
};

// ─── App ─────────────────────────────────────────────────
function App() {
  return (
    <main className="bg-black">
      {/* ═══ Parallax Hero ═══ */}
      <ParallaxScene />

      {/* ═══ Content Sections (above fixed layers via z-index) ═══ */}
      <section className="relative z-30 bg-stone-wall">
        {/* Gradient transition from parallax to content */}
        <div className="h-40 bg-gradient-to-b from-black/0 to-[#0a0a0a]" />

        {/* ── Welcome Section ── */}
        <div className="mx-auto max-w-4xl px-4 py-12 text-center md:px-6 md:py-20">
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            transition={{ duration: 0.8 }}
            viewport={{ once: true, margin: '-80px' }}
          >
            <Flame
              className="mx-auto mb-6 h-8 w-8 text-amber-500/90"
              strokeWidth={1.2}
            />
            <h2
              className="font-medieval text-3xl text-amber-100 md:text-6xl"
              style={{ textShadow: '0 2px 20px rgba(180,100,0,0.4)' }}
            >
              Bienvenido al Reino
            </h2>
            <div className="mx-auto my-8 h-px w-20 bg-amber-600/60" />
            <p className="mx-auto max-w-2xl text-base leading-relaxed text-amber-200/70 md:text-lg">
              En las tierras de niebla eterna, donde las montanas tocan el cielo
              y los bosques susurran historias ancestrales, se alza una fortaleza
              que ha resistido el paso de mil batallas.
            </p>
          </motion.div>
        </div>

        {/* ── Feature Cards ── */}
        <div className="mx-auto max-w-6xl px-4 pb-16 md:px-6 md:pb-28">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {features.map((feature, i) => (
              <motion.article
                key={feature.title}
                variants={fadeInUp}
                initial="hidden"
                whileInView="visible"
                transition={{ duration: 0.6, delay: i * 0.12 }}
                viewport={{ once: true, margin: '-40px' }}
                className={cn(
                  'group relative overflow-hidden rounded-lg',
                  'border border-amber-800/35 bg-gradient-to-br from-stone-900 to-stone-950',
                  'p-5 backdrop-blur-sm md:p-8',
                  'transition-colors duration-500 hover:border-amber-600/55',
                )}
              >
                <feature.icon
                  className="mb-4 h-9 w-9 text-amber-500/80 transition-colors group-hover:text-amber-400"
                  strokeWidth={1.2}
                />
                <h3 className="font-medieval mb-3 text-xl text-amber-100">
                  {feature.title}
                </h3>
                <p className="text-sm leading-relaxed text-amber-200/60">
                  {feature.description}
                </p>
                {/* Ambient glow */}
                <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-amber-600/10 blur-2xl transition-colors group-hover:bg-amber-500/20" />
              </motion.article>
            ))}
          </div>
        </div>

        {/* ── Lore Section ── */}
        <div className="mx-auto max-w-3xl px-4 pb-16 md:px-6 md:pb-28">
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            transition={{ duration: 0.8 }}
            viewport={{ once: true, margin: '-60px' }}
            className="text-center"
          >
            <Scroll
              className="mx-auto mb-6 h-7 w-7 text-amber-600/80"
              strokeWidth={1.2}
            />
            <h2 className="font-medieval mb-10 text-3xl text-amber-100 md:text-4xl">
              Cronicas del Reino
            </h2>
          </motion.div>

          <div className="space-y-8">
            {loreText.map((paragraph, i) => (
              <motion.p
                key={i}
                variants={fadeInUp}
                initial="hidden"
                whileInView="visible"
                transition={{ duration: 0.7, delay: i * 0.1 }}
                viewport={{ once: true, margin: '-30px' }}
                className="font-cinzel text-sm leading-[1.9] text-amber-200/60 md:text-base"
              >
                {paragraph}
              </motion.p>
            ))}
          </div>

          {/* Decorative divider */}
          <div className="mt-16 flex items-center justify-center gap-3">
            <div className="h-px w-12 bg-amber-700/50" />
            <Flame className="h-4 w-4 text-amber-600/60" strokeWidth={1} />
            <div className="h-px w-12 bg-amber-700/50" />
          </div>
        </div>

        {/* ── Footer ── */}
        <footer className="border-t border-amber-800/25 py-14 text-center">
          <p className="text-xs uppercase tracking-[0.4em] text-amber-300/45">
            Kingdom of Shadows &mdash; Anno Domini MMXXVI
          </p>
          <div className="mx-auto my-6 h-px w-8 bg-amber-800/20" />
          <p className="font-cinzel text-xs text-amber-200/30 tracking-[0.2em]">
            Hecho por{' '}
            <span className="text-amber-400/60">Alberto Peñarrubia Gomez</span>
          </p>
        </footer>
      </section>
    </main>
  );
}

export default App;
