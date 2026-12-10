import { motion } from 'framer-motion';
import { ArrowRight, MapPin, Briefcase, Clock, Search, FileText, Shield, Cookie } from 'lucide-react';
import { Card } from '@/components/ui/AppCard';
import { Button } from '@/components/ui/AppButton';
import { Input } from '@/components/ui/AppInput';
import { IMAGES } from '@/lib/constants';

export function CareersPage() {
  const jobs = [
    { title: 'Senior Frontend Engineer', dept: 'Engineering', location: 'Lagos, Nigeria', type: 'Full-time' },
    { title: 'Product Manager', dept: 'Product', location: 'Remote', type: 'Full-time' },
    { title: 'Customer Success Specialist', dept: 'Support', location: 'Lagos, Nigeria', type: 'Full-time' },
    { title: 'Mobile Engineer (iOS)', dept: 'Engineering', location: 'Remote', type: 'Full-time' },
    { title: 'Compliance Officer', dept: 'Risk & Compliance', location: 'Lagos, Nigeria', type: 'Full-time' },
    { title: 'UX Designer', dept: 'Design', location: 'Remote', type: 'Contract' },
  ];
  const perks = [
    { title: 'Health Insurance', desc: 'Comprehensive coverage for you and your dependents.' },
    { title: 'Flexible Work', desc: 'Remote-first culture with flexible hours.' },
    { title: 'Learning Budget', desc: 'Annual stipend for courses, books, and conferences.' },
    { title: 'Stock Options', desc: 'Own a piece of the company you are building.' },
    { title: 'Paid Leave', desc: 'Generous vacation, sick, and parental leave.' },
    { title: 'Wellness', desc: 'Gym membership and mental health support.' },
  ];
  return (
    <div>
      <section className="relative bg-brand-gradient-soft text-white overflow-hidden">
        <div className="absolute inset-0 bg-mesh opacity-50" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 text-center">
          <p className="text-sm font-semibold text-brand-200 uppercase tracking-wider">Careers</p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl font-bold">Build the future of banking</h1>
          <p className="mt-4 text-lg text-brand-100 max-w-xl mx-auto">Join a team obsessed with making banking better for millions.</p>
        </div>
      </section>
      <section className="py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
            {perks.map((p, i) => (
              <motion.div key={p.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
                <Card className="p-6 h-full">
                  <h3 className="font-semibold text-slate-900 dark:text-white">{p.title}</h3>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{p.desc}</p>
                </Card>
              </motion.div>
            ))}
          </div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white mb-6">Open Positions</h2>
          <div className="space-y-3">
            {jobs.map((job, i) => (
              <motion.div key={job.title} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
                <Card hover className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white">{job.title}</h3>
                    <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-500 dark:text-slate-400">
                      <span className="flex items-center gap-1"><Briefcase className="h-3.5 w-3.5" />{job.dept}</span>
                      <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{job.location}</span>
                      <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{job.type}</span>
                    </div>
                  </div>
                  <Button to="/contact" variant="outline" size="sm" rightIcon={<ArrowRight className="h-4 w-4" />}>Apply</Button>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export function BlogPage() {
  const posts = [
    { title: '5 Smart Ways to Save Money This Year', category: 'Savings', date: 'Jan 15, 2025', excerpt: 'Practical tips to build a strong savings habit and reach your financial goals faster.', image: IMAGES.savings },
    { title: 'Understanding International Transfers', category: 'Banking', date: 'Jan 10, 2025', excerpt: 'A complete guide to sending money abroad safely and cost-effectively.', image: IMAGES.heroMoney },
    { title: 'How to Choose the Right Business Account', category: 'Business', date: 'Jan 5, 2025', excerpt: 'Everything you need to know about selecting the best account for your business.', image: IMAGES.business },
    { title: 'The Beginner Guide to Investing', category: 'Investments', date: 'Dec 28, 2024', excerpt: 'Start your investment journey with these simple, actionable steps.', image: IMAGES.investment },
    { title: 'Protecting Yourself from Banking Fraud', category: 'Security', date: 'Dec 20, 2024', excerpt: 'Learn how to recognize and avoid common banking scams and phishing attempts.', image: IMAGES.card },
    { title: 'Building Credit: What You Need to Know', category: 'Credit', date: 'Dec 15, 2024', excerpt: 'Understanding credit scores and how to build a strong credit profile.', image: IMAGES.cardPayment },
  ];
  return (
    <div>
      <section className="relative bg-brand-gradient-soft text-white overflow-hidden">
        <div className="absolute inset-0 bg-mesh opacity-50" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 text-center">
          <p className="text-sm font-semibold text-brand-200 uppercase tracking-wider">Blog</p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl font-bold">Insights & Resources</h1>
          <p className="mt-4 text-lg text-brand-100 max-w-xl mx-auto">Tips, guides, and stories to help you make smarter financial decisions.</p>
        </div>
      </section>
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map((post, i) => (
              <motion.div key={post.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
                <Card hover className="h-full overflow-hidden group cursor-pointer">
                  <div className="relative h-48 overflow-hidden">
                    <img src={post.image} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <span className="absolute top-3 left-3 badge bg-white/90 text-brand-700 backdrop-blur-sm">{post.category}</span>
                  </div>
                  <div className="p-5">
                    <p className="text-xs text-slate-400">{post.date}</p>
                    <h3 className="mt-2 font-display text-lg font-semibold text-slate-900 dark:text-white group-hover:text-brand-600 transition-colors">{post.title}</h3>
                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{post.excerpt}</p>
                    <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-600 group-hover:gap-2 transition-all">Read more <ArrowRight className="h-4 w-4" /></span>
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

export function FaqsPage() {
  const faqs = [
    { q: 'How do I open an account with Beacon Trust?', a: 'Click "Open Account" and complete the online registration form. Your application will be reviewed by our team, and once approved, you will receive your account number immediately.' },
    { q: 'Is my money safe with Beacon Trust?', a: 'Yes. Beacon Trust is internationally regulated and deposits are fully secured. We use 256-bit encryption, biometric authentication, and transaction PINs.' },
    { q: 'How long does account approval take?', a: 'Most accounts are approved within 24 hours. You can log in immediately after registration to track your approval status.' },
    { q: 'Are there hidden fees?', a: 'No. All fees are clearly displayed before any transaction. Our basic accounts have zero monthly maintenance fees.' },
    { q: 'Can I use Beacon Trust for my business?', a: 'Yes. Our business banking package includes payroll, invoicing, multi-user access, and dedicated support.' },
    { q: 'Do you support international transfers?', a: 'Yes. You can send money to over 18 countries with competitive exchange rates.' },
    { q: 'How do I report a lost or stolen card?', a: 'Open the app, go to Cards, and tap "Freeze Card" immediately. Then contact support for a replacement.' },
    { q: 'What is a transaction PIN?', a: 'A 4-digit PIN used to authorize sensitive actions like transfers and profile changes. It is set during registration and separate from your login password.' },
  ];
  return (
    <div>
      <section className="relative bg-brand-gradient-soft text-white overflow-hidden">
        <div className="absolute inset-0 bg-mesh opacity-50" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 text-center">
          <p className="text-sm font-semibold text-brand-200 uppercase tracking-wider">FAQs</p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl font-bold">Frequently Asked Questions</h1>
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
        </div>
      </section>
    </div>
  );
}

interface LegalPageProps {
  title: string;
  icon: React.ReactNode;
  intro: string;
  sections: { heading: string; body: string }[];
}

function LegalPage({ title, icon, intro, sections }: LegalPageProps) {
  return (
    <div>
      <section className="relative bg-brand-gradient-soft text-white overflow-hidden">
        <div className="absolute inset-0 bg-mesh opacity-50" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-white mb-4">{icon}</div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold">{title}</h1>
          <p className="mt-4 text-lg text-brand-100 max-w-2xl mx-auto">{intro}</p>
        </div>
      </section>
      <section className="py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-10">
          {sections.map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
              <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">{i + 1}. {s.heading}</h2>
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{s.body}</p>
            </motion.div>
          ))}
          <p className="pt-8 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-400">Last updated: January 2025. © Beacon Trust. All rights reserved.</p>
        </div>
      </section>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      icon={<Shield className="h-7 w-7" />}
      intro="How we collect, use, and protect your personal information."
      sections={[
        { heading: 'Information We Collect', body: 'We collect information you provide during registration such as your name, contact details, date of birth, and identification documents. We also collect transaction data, device information, and usage analytics to provide and improve our services.' },
        { heading: 'How We Use Your Information', body: 'Your information is used to verify your identity, process transactions, prevent fraud, provide customer support, comply with regulatory requirements, and improve our products and services. We never sell your personal data to third parties.' },
        { heading: 'Data Security', body: 'We employ industry-standard security measures including 256-bit encryption, multi-factor authentication, and regular security audits. Access to your data is restricted to authorized personnel only, on a need-to-know basis.' },
        { heading: 'Data Retention', body: 'We retain your personal information for as long as your account is active or as necessary to comply with legal obligations, resolve disputes, and enforce our agreements. You may request deletion of your data subject to legal requirements.' },
        { heading: 'Your Rights', body: 'You have the right to access, correct, or delete your personal information. You can also opt out of marketing communications at any time. To exercise these rights, contact our data protection officer at privacy@beacontrust.bank.' },
        { heading: 'Cookies', body: 'We use cookies to improve your browsing experience, analyze traffic, and personalize content. You can control cookies through your browser settings. See our Cookie Policy for details.' },
      ]}
    />
  );
}

export function TermsPage() {
  return (
    <LegalPage
      title="Terms & Conditions"
      icon={<FileText className="h-7 w-7" />}
      intro="The terms under which you may use Beacon Trust banking services."
      sections={[
        { heading: 'Acceptance of Terms', body: 'By opening an account or using any Beacon Trust service, you agree to these Terms and Conditions. If you do not agree, you should not use our services. We may update these terms periodically with notice to customers.' },
        { heading: 'Account Opening', body: 'To open an account, you must be at least 18 years old and provide accurate, complete information. All applications are subject to review and approval. We reserve the right to decline an application at our discretion.' },
        { heading: 'Account Security', body: 'You are responsible for maintaining the confidentiality of your login credentials and transaction PIN. You must notify us immediately of any unauthorized access or suspicious activity. We are not liable for losses due to your failure to protect your credentials.' },
        { heading: 'Transactions', body: 'You are responsible for all transactions initiated with your credentials. Transfers are processed based on available balances. International transfers are subject to review and may be delayed or declined for compliance reasons.' },
        { heading: 'Fees and Charges', body: 'Applicable fees are displayed before each transaction. We may introduce new fees with prior notice to customers. A schedule of all fees is available in the app and on our website.' },
        { heading: 'Account Closure', body: 'You may close your account at any time with zero balance. We may close or suspend accounts in cases of fraud, regulatory requirements, or violation of these terms. Notice will be provided except where prohibited by law.' },
        { heading: 'Limitation of Liability', body: 'Beacon Trust is not liable for indirect, incidental, or consequential damages arising from the use of our services. Our liability is limited to the transaction amount in dispute, except where law requires otherwise.' },
      ]}
    />
  );
}

export function CookiesPage() {
  return (
    <LegalPage
      title="Cookie Policy"
      icon={<Cookie className="h-7 w-7" />}
      intro="How and why we use cookies on our website and app."
      sections={[
        { heading: 'What Are Cookies', body: 'Cookies are small text files stored on your device when you visit a website. They help us remember your preferences, keep you signed in, and understand how you use our services.' },
        { heading: 'Types of Cookies We Use', body: 'Essential cookies enable core functionality like security and account access. Analytics cookies help us understand usage patterns. Preference cookies remember your settings like language and theme.' },
        { heading: 'Managing Cookies', body: 'You can control and delete cookies through your browser settings. Disabling essential cookies may affect functionality. Most browsers allow you to block cookies while still browsing the site.' },
        { heading: 'Third-Party Cookies', body: 'We may use trusted third-party services that set their own cookies for analytics and fraud prevention. These third parties have their own privacy policies governing the use of their cookies.' },
        { heading: 'Updates', body: 'We may update this Cookie Policy from time to time. Any changes will be posted on this page with an updated revision date.' },
      ]}
    />
  );
}
