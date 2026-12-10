import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight, Shield, Smartphone, Wallet, CreditCard, TrendingUp, Globe,
  Building2, Users, Award, Zap, Lock, Star, CheckCircle2, Quote,
} from 'lucide-react';
import { Button } from '@/components/ui/AppButton';
import { Card } from '@/components/ui/AppCard';
import { IMAGES } from '@/lib/constants';

const stats = [
  { label: 'Customers', value: '2.4M+', icon: Users },
  { label: 'Countries', value: '18', icon: Globe },
  { label: 'Processed Daily', value: '$28M', icon: Zap },
  { label: 'Uptime', value: '99.99%', icon: Shield },
];

const services = [
  { icon: Wallet, title: 'Savings Accounts', desc: 'Earn up to 8% annual interest with flexible savings goals and zero hidden fees.', to: '/personal', img: IMAGES.piggyBank },
  { icon: CreditCard, title: 'Current Accounts', desc: 'Everyday banking with instant transfers, debit cards, and real-time alerts.', to: '/personal', img: IMAGES.cardPayment },
  { icon: Building2, title: 'Business Banking', desc: 'Powerful tools for payroll, invoicing, and multi-user access for your team.', to: '/business', img: IMAGES.handshake },
  { icon: Globe, title: 'International Banking', desc: 'Send and receive money in 18 currencies with competitive exchange rates.', to: '/international', img: IMAGES.worldMap },
  { icon: TrendingUp, title: 'Investments', desc: 'Grow your wealth with managed portfolios, bonds, and treasury bills.', to: '/investments', img: IMAGES.investment },
  { icon: CreditCard, title: 'Loans & Credit', desc: 'Access personal, business, and salary-backed loans in minutes.', to: '/loans', img: IMAGES.contactless },
];

const features = [
  { icon: Lock, title: 'Bank-grade Security', desc: '256-bit encryption, biometric login, and transaction PINs on every payment.' },
  { icon: Zap, title: 'Instant Transfers', desc: 'Send money to any bank in seconds — 24/7, even on holidays.' },
  { icon: Smartphone, title: 'Mobile First', desc: 'Bank from anywhere with our award-winning mobile experience.' },
  { icon: Award, title: 'Zero Hidden Fees', desc: 'Transparent pricing with no surprise charges. Ever.' },
];

const testimonials = [
  { name: 'Chioma A.', role: 'Software Engineer', text: 'Beacon Trust changed how I manage money. Transfers are instant and the app is beautiful. I finally feel in control of my finances.', image: IMAGES.testimonials[0] },
  { name: 'Ahmed K.', role: 'Small Business Owner', text: 'The business banking features are incredible. Payroll runs in minutes and my team loves the multi-user access. Highly recommended.', image: IMAGES.testimonials[1] },
  { name: 'Funmi O.', role: 'Doctor', text: 'I save more with Beacon Trust than I ever did with my old bank. The savings goals keep me accountable and the interest is real.', image: IMAGES.testimonials[2] },
  { name: 'David M.', role: 'Freelancer', text: 'International payments used to be a nightmare. Now I send money to clients abroad in a few taps. The rates are unbeatable.', image: IMAGES.testimonials[3] },
  { name: 'Aisha B.', role: 'Lecturer', text: 'Customer support actually responds. I had an issue at midnight and it was resolved before morning. That is service.', image: IMAGES.testimonials[4] },
  { name: 'Emeka N.', role: 'Entrepreneur', text: 'I got a business loan approved in under 48 hours. No paperwork mountain, no endless branch visits. Beacon Trust gets it.', image: IMAGES.testimonials[5] },
];

const faqs = [
  { q: 'How do I open an account with Beacon Trust?', a: 'Click "Open Account" and complete the online registration form. Your application will be reviewed by our team, and once approved, you will receive your account number immediately — no branch visit required.' },
  { q: 'Is my money safe with Beacon Trust?', a: 'Yes. Beacon Trust is a fully licensed international bank operating across 18 countries. We use 256-bit encryption, biometric authentication, and transaction PINs to protect every account, and deposits are insured up to regulatory limits in each jurisdiction.' },
  { q: 'How long does account approval take?', a: 'Most accounts are approved within 24 hours. You can log in immediately after registration to track your approval status and upload any additional documents requested.' },
  { q: 'Are there hidden fees?', a: 'No. We believe in transparent banking. All fees are clearly displayed before any transaction, and our basic accounts have zero monthly maintenance fees.' },
  { q: 'Can I use Beacon Trust for my business?', a: 'Absolutely. Our business banking package includes payroll, invoicing, multi-user access, and dedicated support. Visit the Business Banking page to learn more.' },
  { q: 'Do you support international transfers?', a: 'Yes. You can send money to over 18 countries with competitive exchange rates. International transfers are reviewed by our team for security before processing.' },
];

export function LandingPage() {
  return (
    <div className="overflow-hidden">
      {/* Hero */}
      <section className="relative bg-brand-gradient-soft text-white">
        <div className="absolute inset-0 bg-mesh opacity-60" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-20 pb-28 lg:pt-28 lg:pb-36">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-medium backdrop-blur-sm border border-white/10">
                <Star className="h-3.5 w-3.5 text-warning-500 fill-warning-500" />
                Rated 4.9/5 by 2.4M customers
              </div>
              <h1 className="mt-6 font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.05] text-balance">
                Banking that<br />moves with you.
              </h1>
              <p className="mt-6 text-lg text-brand-100 max-w-lg leading-relaxed">
                Open an account in minutes, send money instantly, and grow your savings with the world's most loved digital bank.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button to="/register" size="lg" className="bg-white text-brand-700 hover:bg-brand-50" rightIcon={<ArrowRight className="h-5 w-5" />}>
                  Open an Account
                </Button>
                <Button to="/login" size="lg" variant="secondary" className="bg-white/10 text-white border-white/20 hover:bg-white/20">
                  Sign in
                </Button>
              </div>
              <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-brand-100">
                <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-success-500" />No paperwork</span>
                <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-success-500" />Instant approval</span>
                <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-success-500" />Zero hidden fees</span>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.2 }}
              className="relative hidden lg:block"
            >
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-white/10">
                <img src={IMAGES.heroMobile} alt="Mobile banking" className="w-full h-[480px] object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-950/60 to-transparent" />
              </div>
              <motion.div
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
                className="absolute -bottom-6 -left-6 glass rounded-2xl p-4 shadow-xl w-56"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-success-500/20 text-success-500">
                    <TrendingUp className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Available Balance</p>
                    <p className="font-display text-lg font-bold text-slate-900 dark:text-white">$8,540.00</p>
                  </div>
                </div>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}
                className="absolute -top-4 -right-4 glass rounded-2xl p-3 shadow-xl"
              >
                <div className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-success-500" />
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Secured</span>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white dark:bg-slate-900 border-y border-slate-100 dark:border-slate-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center"
              >
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 mb-3">
                  <s.icon className="h-6 w-6" />
                </div>
                <p className="font-display text-3xl font-bold text-slate-900 dark:text-white">{s.value}</p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{s.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-sm font-semibold text-brand-600 uppercase tracking-wider">Our Services</p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
              Everything you need to bank smarter
            </h2>
            <p className="mt-4 text-slate-500 dark:text-slate-400">
              From everyday spending to long-term wealth building, we have a product for every stage of your financial journey.
            </p>
          </div>
          <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((s, i) => (
              <motion.div
                key={s.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <Card hover className="h-full overflow-hidden group">
                  <div className="relative h-40 overflow-hidden">
                    <img src={s.img} alt={s.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/70 to-transparent" />
                    <div className="absolute bottom-3 left-3 flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 text-brand-600">
                      <s.icon className="h-5 w-5" />
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">{s.title}</h3>
                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{s.desc}</p>
                    <Link to={s.to} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:gap-2 transition-all">
                      Learn more <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature highlight with image */}
      <section className="bg-slate-50 dark:bg-slate-900/50 py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="relative">
              <div className="rounded-3xl overflow-hidden shadow-2xl">
                <img src={IMAGES.card} alt="Contactless payment" className="w-full h-[420px] object-cover" />
              </div>
              <div className="absolute -bottom-8 -right-8 hidden sm:block">
                <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl p-5 border border-slate-100 dark:border-slate-800 w-48">
                  <div className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5 text-brand-600" />
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Tap to pay</span>
                  </div>
                  <p className="mt-2 text-xs text-slate-500">Contactless payments everywhere Visa is accepted.</p>
                </div>
              </div>
            </motion.div>
            <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <p className="text-sm font-semibold text-brand-600 uppercase tracking-wider">Why Beacon Trust</p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
                Built for the way you live today
              </h2>
              <p className="mt-4 text-slate-500 dark:text-slate-400">
                We reimagined banking from the ground up — no queues, no paperwork, no hidden fees. Just fast, secure, beautiful banking.
              </p>
              <div className="mt-8 space-y-5">
                {features.map((f) => (
                  <div key={f.title} className="flex gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400">
                      <f.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900 dark:text-white">{f.title}</h3>
                      <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{f.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <Button to="/register" className="mt-8" rightIcon={<ArrowRight className="h-4 w-4" />}>Get started today</Button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Mobile banking CTA */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Card className="overflow-hidden border-0 bg-brand-gradient-soft text-white">
            <div className="grid lg:grid-cols-2 items-center">
              <div className="p-10 lg:p-14">
                <p className="text-sm font-semibold text-brand-200 uppercase tracking-wider">Mobile Banking</p>
                <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold">Your bank, in your pocket</h2>
                <p className="mt-4 text-brand-100 leading-relaxed">
                  Transfer money, pay bills, buy airtime, and track every dollar — all from our beautiful mobile app. Available on iOS and Android.
                </p>
                <div className="mt-8 grid grid-cols-2 gap-4 max-w-md">
                  <div className="rounded-xl bg-white/10 p-4 backdrop-blur-sm">
                    <p className="font-display text-2xl font-bold">4.9★</p>
                    <p className="text-xs text-brand-200 mt-0.5">App Store rating</p>
                  </div>
                  <div className="rounded-xl bg-white/10 p-4 backdrop-blur-sm">
                    <p className="font-display text-2xl font-bold">2M+</p>
                    <p className="text-xs text-brand-200 mt-0.5">Downloads</p>
                  </div>
                </div>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Button size="lg" className="bg-white text-brand-700 hover:bg-brand-50">Download for iOS</Button>
                  <Button size="lg" variant="secondary" className="bg-white/10 text-white border-white/20 hover:bg-white/20">Get on Android</Button>
                </div>
              </div>
              <div className="relative h-72 lg:h-96">
                <img src={IMAGES.heroMoney} alt="Mobile banking" className="absolute inset-0 h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-r from-brand-950 to-transparent lg:from-brand-950/80" />
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Global Reach */}
      <section className="py-24 bg-slate-50 dark:bg-slate-900/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <p className="text-sm font-semibold text-brand-600 uppercase tracking-wider">Global Reach</p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
                Banking without borders
              </h2>
              <p className="mt-4 text-slate-500 dark:text-slate-400 leading-relaxed">
                As an international bank, Beacon Trust lets you hold and transact in 18 currencies. Whether you are sending money home, paying suppliers abroad, or traveling the world, your money moves with you.
              </p>
              <div className="mt-8 grid grid-cols-3 gap-4">
                <div className="text-center p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                  <p className="font-display text-2xl font-bold text-brand-600">18</p>
                  <p className="text-xs text-slate-500 mt-1">Countries</p>
                </div>
                <div className="text-center p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                  <p className="font-display text-2xl font-bold text-brand-600">10+</p>
                  <p className="text-xs text-slate-500 mt-1">Currencies</p>
                </div>
                <div className="text-center p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                  <p className="font-display text-2xl font-bold text-brand-600">24/7</p>
                  <p className="text-xs text-slate-500 mt-1">Support</p>
                </div>
              </div>
            </motion.div>
            <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="relative">
              <div className="rounded-3xl overflow-hidden shadow-2xl">
                <img src={IMAGES.skyline} alt="Global banking skyline" className="w-full h-[400px] object-cover" />
                <div className="absolute inset-0 bg-gradient-to-tr from-brand-950/50 to-transparent" />
              </div>
              <div className="absolute -bottom-6 -left-6 hidden sm:block">
                <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl p-5 border border-slate-100 dark:border-slate-800 w-52">
                  <div className="flex items-center gap-2">
                    <Globe className="h-5 w-5 text-brand-600" />
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">SWIFT Ready</span>
                  </div>
                  <p className="mt-2 text-xs text-slate-500">Send and receive internationally in 18 currencies.</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-slate-50 dark:bg-slate-900/50 py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-sm font-semibold text-brand-600 uppercase tracking-wider">Testimonials</p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
              Loved by millions of customers
            </h2>
          </div>
          <div className="mt-14 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <Card className="h-full p-6">
                  <Quote className="h-8 w-8 text-brand-200" />
                  <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{t.text}</p>
                  <div className="mt-5 flex items-center gap-3">
                    <img src={t.image} alt={t.name} className="h-11 w-11 rounded-full object-cover" />
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white text-sm">{t.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{t.role}</p>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-sm font-semibold text-brand-600 uppercase tracking-wider">FAQs</p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
              Questions, answered
            </h2>
          </div>
          <div className="mt-12 space-y-4">
            {faqs.map((f, i) => (
              <motion.details
                key={i}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="card group"
              >
                <summary className="flex cursor-pointer items-center justify-between p-5 font-semibold text-slate-900 dark:text-white list-none">
                  {f.q}
                  <span className="ml-4 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-50 dark:bg-brand-900/30 text-brand-600 transition-transform group-open:rotate-45 text-lg">+</span>
                </summary>
                <div className="px-5 pb-5 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{f.a}</div>
              </motion.details>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-3xl overflow-hidden bg-brand-gradient-soft text-white p-12 lg:p-20 text-center">
            <div className="absolute inset-0 bg-mesh opacity-50" />
            <div className="relative">
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-balance">
                Ready to bank differently?
              </h2>
              <p className="mt-4 text-lg text-brand-100 max-w-xl mx-auto">
                Join 2.4 million customers who trust Beacon Trust with their money. Open your account in minutes.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Button to="/register" size="lg" className="bg-white text-brand-700 hover:bg-brand-50" rightIcon={<ArrowRight className="h-5 w-5" />}>
                  Open an Account
                </Button>
                <Button to="/contact" size="lg" variant="secondary" className="bg-white/10 text-white border-white/20 hover:bg-white/20">
                  Talk to us
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
