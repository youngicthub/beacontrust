import { motion } from 'framer-motion';
import { Target, Eye, Heart, Award, Users, Globe, Shield, TrendingUp, Mail, Phone, MapPin, Clock, Send } from 'lucide-react';
import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/AppButton';
import { Input, Textarea, Select } from '@/components/ui/AppInput';
import { useToast } from '@/context/ToastContext';
import { IMAGES, BANK_INFO } from '@/lib/constants';

export function AboutPage() {
  const values = [
    { icon: Heart, title: 'Customer First', desc: 'Every decision starts with what is best for our customers.' },
    { icon: Shield, title: 'Trust & Security', desc: 'We protect your money and data with bank-grade security.' },
    { icon: TrendingUp, title: 'Innovation', desc: 'We constantly push the boundaries of what banking can be.' },
    { icon: Globe, title: 'Inclusion', desc: 'We make banking accessible to everyone, everywhere.' },
  ];
  const milestones = [
    { year: '2018', text: 'Beacon Trust founded with a mission to digitize African banking.' },
    { year: '2019', text: 'Launched our first mobile app and reached 100,000 customers.' },
    { year: '2021', text: 'Expanded to 5 countries and crossed 1 million customers.' },
    { year: '2023', text: 'Introduced business banking and investment products.' },
    { year: '2025', text: 'Now serving 2.4 million customers across 18 countries.' },
  ];
  return (
    <div>
      <section className="relative bg-brand-gradient-soft text-white overflow-hidden">
        <div className="absolute inset-0 bg-mesh opacity-50" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 lg:py-28 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <p className="text-sm font-semibold text-brand-200 uppercase tracking-wider">About Us</p>
            <h1 className="mt-3 font-display text-4xl sm:text-5xl font-bold leading-tight">We are Beacon Trust</h1>
            <p className="mt-5 text-lg text-brand-100 max-w-2xl mx-auto">
              On a mission to make banking simple, accessible, and beautiful for everyone across Africa and beyond.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-3 gap-8">
            {[
              { icon: Target, title: 'Our Mission', desc: 'To democratize banking by making financial services simple, accessible, and affordable for every individual and business.' },
              { icon: Eye, title: 'Our Vision', desc: 'To be the most trusted and loved digital bank in Africa, empowering millions to achieve financial freedom.' },
              { icon: Award, title: 'Our Promise', desc: 'Transparent fees, instant service, and a relentless focus on customer experience in everything we do.' },
            ].map((item, i) => (
              <motion.div key={item.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
                <Card className="h-full p-8 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400">
                    <item.icon className="h-7 w-7" />
                  </div>
                  <h3 className="mt-5 font-display text-xl font-semibold text-slate-900 dark:text-white">{item.title}</h3>
                  <p className="mt-3 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{item.desc}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-slate-50 dark:bg-slate-900/50 py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="font-display text-3xl font-bold text-slate-900 dark:text-white">Our Values</h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-6">
            {values.map((v, i) => (
              <motion.div key={v.title} initial={{ opacity: 0, x: i % 2 ? 20 : -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
                <Card className="p-6 flex gap-4 h-full">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400">
                    <v.icon className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white">{v.title}</h3>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{v.desc}</p>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="font-display text-3xl font-bold text-slate-900 dark:text-white">Our Journey</h2>
          </div>
          <div className="relative">
            <div className="absolute left-4 top-0 bottom-0 w-px bg-slate-200 dark:bg-slate-700" />
            {milestones.map((m, i) => (
              <motion.div key={m.year} initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="relative flex gap-6 pb-10 last:pb-0">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white text-xs font-bold z-10">{i + 1}</div>
                <Card className="flex-1 p-5">
                  <p className="font-display text-lg font-bold text-brand-600">{m.year}</p>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{m.text}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-slate-50 dark:bg-slate-900/50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
            {[
              { icon: Users, value: '2.4M+', label: 'Customers' },
              { icon: Globe, value: '18', label: 'Countries' },
              { icon: Award, value: '4.9★', label: 'App Rating' },
              { icon: Shield, value: '100%', label: 'Insured' },
            ].map((s) => (
              <div key={s.label}>
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 mb-3">
                  <s.icon className="h-6 w-6" />
                </div>
                <p className="font-display text-3xl font-bold text-slate-900 dark:text-white">{s.value}</p>
                <p className="mt-1 text-sm text-slate-500">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Leadership Team */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-sm font-semibold text-brand-600 uppercase tracking-wider">Leadership</p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">Meet the team behind Beacon Trust</h2>
          </div>
          <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { name: 'Adaeze Okafor', role: 'Chief Executive Officer', img: IMAGES.team[0] },
              { name: 'James Whitfield', role: 'Chief Financial Officer', img: IMAGES.team[1] },
              { name: 'Sofia Martinez', role: 'Chief Technology Officer', img: IMAGES.team[2] },
              { name: 'David Osei', role: 'Chief Risk Officer', img: IMAGES.team[3] },
              { name: 'Amara Bello', role: 'Head of Operations', img: IMAGES.team[4] },
              { name: 'Daniel Chen', role: 'Head of International Banking', img: IMAGES.team[5] },
            ].map((m, i) => (
              <motion.div key={m.name} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
                <Card hover className="overflow-hidden group">
                  <div className="relative h-64 overflow-hidden">
                    <img src={m.img} alt={m.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/70 to-transparent" />
                    <div className="absolute bottom-4 left-4">
                      <h3 className="font-display text-lg font-semibold text-white">{m.name}</h3>
                      <p className="text-sm text-brand-200">{m.role}</p>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export function ContactPage() {
  const toast = useToast();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 800));
    setSubmitting(false);
    toast.success('Message sent', 'We will get back to you within 24 hours.');
    (e.target as HTMLFormElement).reset();
  };

  return (
    <div>
      <section className="relative bg-brand-gradient-soft text-white overflow-hidden">
        <div className="absolute inset-0 bg-mesh opacity-50" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 text-center">
          <p className="text-sm font-semibold text-brand-200 uppercase tracking-wider">Contact Us</p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl font-bold">We are here to help</h1>
          <p className="mt-4 text-lg text-brand-100 max-w-xl mx-auto">Questions, feedback, or just want to say hello? Reach out anytime.</p>
        </div>
      </section>

      <section className="py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12">
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Get in touch</h2>
              <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">Fill out the form and our team will respond within 24 hours.</p>
              <form onSubmit={handleSubmit} className="mt-8 space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <Input label="First Name" name="firstName" required placeholder="John" />
                  <Input label="Last Name" name="lastName" required placeholder="Doe" />
                </div>
                <Input label="Email" name="email" type="email" required placeholder="john@example.com" />
                <Input label="Phone" name="phone" type="tel" placeholder="+1 (800) 232-2661" />
                <Select label="Subject" name="subject" required defaultValue="">
                  <option value="" disabled>Select a subject</option>
                  <option>General Inquiry</option>
                  <option>Account Support</option>
                  <option>Business Banking</option>
                  <option>Complaint</option>
                  <option>Partnership</option>
                </Select>
                <Textarea label="Message" name="message" required placeholder="How can we help you?" />
                <Button type="submit" loading={submitting} leftIcon={<Send className="h-4 w-4" />}>Send Message</Button>
              </form>
            </div>
            <div className="space-y-6">
              <Card className="p-6">
                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Contact Details</h3>
                <div className="mt-5 space-y-4">
                  {[
                    { icon: Mail, label: 'Email', value: BANK_INFO.email },
                    { icon: Phone, label: 'Phone', value: BANK_INFO.phone },
                    { icon: MapPin, label: 'Address', value: BANK_INFO.address },
                    { icon: Clock, label: 'Working Hours', value: BANK_INFO.workingHours },
                  ].map((c) => (
                    <div key={c.label} className="flex gap-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400">
                        <c.icon className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">{c.label}</p>
                        <p className="mt-0.5 text-sm text-slate-700 dark:text-slate-200">{c.value}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
              <div className="relative rounded-2xl overflow-hidden shadow-xl h-64">
                <img src={IMAGES.bankBuilding} alt="Beacon Trust HQ" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-950/70 to-transparent flex items-end p-5">
                  <div className="text-white">
                    <p className="font-display font-semibold">Beacon Trust Tower</p>
                    <p className="text-sm text-brand-100">Wilmington, Delaware, USA</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export function SupportPage() {
  const faqs = [
    { q: 'How do I reset my password?', a: 'Click "Sign in" then "Forgot password". Enter your email and follow the instructions to reset your password.' },
    { q: 'How do I change my transaction PIN?', a: 'Log in to your account, go to Settings, then Security. Enter your current PIN and set a new one.' },
    { q: 'What should I do if my card is lost?', a: 'Open the app, go to Cards, and tap "Freeze Card" immediately. Then contact support to request a replacement.' },
    { q: 'How long do transfers take?', a: 'Internal transfers to other Beacon Trust customers are instant. Local transfers to other banks typically complete within seconds.' },
    { q: 'How do I generate a bank statement?', a: 'Log in to your account, go to Statements, select your date range, and download as PDF or CSV.' },
    { q: 'Is my money insured?', a: 'Yes. Beacon Trust is a fully licensed international bank operating across 18 countries. Deposits are insured up to regulatory limits in each jurisdiction.' },
    { q: 'How do I contact customer support?', a: 'You can reach us via the in-app chat, email at beacontrustbank8@gmail.com, or phone at +1 (800) 232-2661. We are available 24/7.' },
    { q: 'Can I have multiple accounts?', a: 'Yes. You can open both a current and savings account, and business customers can create multiple business accounts.' },
  ];
  return (
    <div>
      <section className="relative bg-brand-gradient-soft text-white overflow-hidden">
        <div className="absolute inset-0 bg-mesh opacity-50" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 text-center">
          <p className="text-sm font-semibold text-brand-200 uppercase tracking-wider">Support Center</p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl font-bold">How can we help?</h1>
          <p className="mt-4 text-lg text-brand-100 max-w-xl mx-auto">Find answers to common questions or reach out to our support team.</p>
        </div>
      </section>
      <section className="py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-4">
          {faqs.map((f, i) => (
            <details key={i} className="card group">
              <summary className="flex cursor-pointer items-center justify-between p-5 font-semibold text-slate-900 dark:text-white list-none">
                {f.q}
                <span className="ml-4 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-50 dark:bg-brand-900/30 text-brand-600 transition-transform group-open:rotate-45 text-lg">+</span>
              </summary>
              <div className="px-5 pb-5 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{f.a}</div>
            </details>
          ))}
          <Card className="p-8 text-center mt-10">
            <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-white">Still need help?</h3>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Our support team is available 24/7 to assist you.</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Button to="/contact" variant="primary">Contact Support</Button>
              <a href={`mailto:${BANK_INFO.email}`} className="btn-secondary h-11 px-5 text-sm">Email Us</a>
            </div>
          </Card>
        </div>
      </section>
    </div>
  );
}
