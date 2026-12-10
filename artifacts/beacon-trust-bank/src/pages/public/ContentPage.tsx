import { type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/AppButton';
import { Card } from '@/components/ui/AppCard';
import { IMAGES } from '@/lib/constants';

interface ContentPageProps {
  badge: string;
  title: string;
  subtitle: string;
  heroImage: string;
  features: { icon: ReactNode; title: string; desc: string }[];
  ctaTitle: string;
  ctaText: string;
  children?: ReactNode;
}

export function ContentPage({ badge, title, subtitle, heroImage, features, ctaTitle, ctaText, children }: ContentPageProps) {
  return (
    <div>
      {/* Hero */}
      <section className="relative bg-brand-gradient-soft text-white overflow-hidden">
        <div className="absolute inset-0 bg-mesh opacity-50" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <p className="text-sm font-semibold text-brand-200 uppercase tracking-wider">{badge}</p>
              <h1 className="mt-3 font-display text-4xl sm:text-5xl font-bold leading-tight text-balance">{title}</h1>
              <p className="mt-5 text-lg text-brand-100 max-w-lg leading-relaxed">{subtitle}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button to="/register" size="lg" className="bg-white text-brand-700 hover:bg-brand-50" rightIcon={<ArrowRight className="h-5 w-5" />}>Get Started</Button>
                <Button to="/contact" size="lg" variant="secondary" className="bg-white/10 text-white border-white/20 hover:bg-white/20">Contact Us</Button>
              </div>
            </motion.div>
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }} className="hidden lg:block">
              <div className="rounded-3xl overflow-hidden shadow-2xl border border-white/10">
                <img src={heroImage} alt={title} className="w-full h-[400px] object-cover" />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => (
              <motion.div key={f.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
                <Card hover className="h-full p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400">
                    {f.icon}
                  </div>
                  <h3 className="mt-4 font-display text-lg font-semibold text-slate-900 dark:text-white">{f.title}</h3>
                  <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{f.desc}</p>
                </Card>
              </motion.div>
            ))}
          </div>
          {children}
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Card className="bg-brand-gradient-soft text-white border-0 p-10 lg:p-16 text-center">
            <h2 className="font-display text-3xl font-bold">{ctaTitle}</h2>
            <p className="mt-3 text-brand-100 max-w-xl mx-auto">{ctaText}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button to="/register" size="lg" className="bg-white text-brand-700 hover:bg-brand-50">Open an Account</Button>
              <Button to="/login" size="lg" variant="secondary" className="bg-white/10 text-white border-white/20 hover:bg-white/20">Sign in</Button>
            </div>
          </Card>
        </div>
      </section>
    </div>
  );
}

export function FeatureList({ items }: { items: string[] }) {
  return (
    <div className="mt-16 grid lg:grid-cols-2 gap-12 items-center">
      <div>
        <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Everything included</h3>
        <ul className="mt-6 space-y-4">
          {items.map((item) => (
            <li key={item} className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-success-500 shrink-0 mt-0.5" />
              <span className="text-sm text-slate-600 dark:text-slate-300">{item}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="rounded-3xl overflow-hidden shadow-xl">
        <img src={IMAGES.investment2} alt="Banking" className="w-full h-[340px] object-cover" />
      </div>
    </div>
  );
}
