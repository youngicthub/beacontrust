import {
  Wallet, CreditCard, Zap, Shield, TrendingUp, Globe, Smartphone, Award,
  Building2, Users, FileText, Lock, Bell, BarChart3, Landmark, Plane,
} from 'lucide-react';
import { ContentPage, FeatureList } from './ContentPage';
import { IMAGES } from '@/lib/constants';

export function PersonalPage() {
  return (
    <ContentPage
      badge="Personal Banking"
      title="Banking designed for your everyday"
      subtitle="Savings and current accounts with instant transfers, beautiful cards, and zero hidden fees."
      heroImage={IMAGES.family}
      features={[
        { icon: <Wallet className="h-6 w-6" />, title: 'Savings Accounts', desc: 'Earn up to 8% interest with goal-based savings and automatic round-ups.' },
        { icon: <CreditCard className="h-6 w-6" />, title: 'Current Accounts', desc: 'Everyday banking with a free debit card and unlimited transfers.' },
        { icon: <Zap className="h-6 w-6" />, title: 'Instant Transfers', desc: 'Send money to any Nigerian bank in seconds, 24/7.' },
        { icon: <Shield className="h-6 w-6" />, title: 'Protected', desc: 'Fully secured deposits and transaction PIN on every payment.' },
      ]}
      ctaTitle="Open your personal account"
      ctaText="Join millions who bank smarter with Beacon Trust. No paperwork, no branch visits."
    >
      <FeatureList
        items={[
          'Free virtual and physical debit cards',
          'Save towards multiple goals simultaneously',
          'Automatic savings round-ups on every spend',
          'Schedule recurring transfers and bill payments',
          'Buy airtime and data at the tap of a button',
          'Real-time transaction notifications',
          'Spending analytics and monthly insights',
          'Generate and export bank statements instantly',
        ]}
      />
    </ContentPage>
  );
}

export function BusinessPage() {
  return (
    <ContentPage
      badge="Business Banking"
      title="Banking that scales with your business"
      subtitle="Payroll, invoicing, multi-user access, and powerful integrations for growing companies."
      heroImage={IMAGES.business}
      features={[
        { icon: <Building2 className="h-6 w-6" />, title: 'Business Accounts', desc: 'Current and savings accounts tailored for SMEs and enterprises.' },
        { icon: <Users className="h-6 w-6" />, title: 'Multi-User Access', desc: 'Add team members with custom roles and permission levels.' },
        { icon: <FileText className="h-6 w-6" />, title: 'Invoicing', desc: 'Create, send, and track professional invoices in seconds.' },
        { icon: <BarChart3 className="h-6 w-6" />, title: 'Analytics', desc: 'Real-time dashboards for cash flow, expenses, and revenue.' },
      ]}
      ctaTitle="Power your business with Beacon Trust"
      ctaText="Everything you need to manage your business finances in one beautiful platform."
    >
      <FeatureList
        items={[
          'Run payroll for unlimited employees in minutes',
          'Bulk payments to vendors and suppliers',
          'Custom roles: admin, accountant, approver, viewer',
          'API access for accounting software integration',
          'Dedicated relationship manager for premium tiers',
          'Business debit and corporate cards',
          'Expense tracking with receipt uploads',
          'Tax-ready financial reports and exports',
        ]}
      />
    </ContentPage>
  );
}

export function CardsPage() {
  return (
    <ContentPage
      badge="Cards"
      title="Cards that work as hard as you do"
      subtitle="Debit and credit cards with contactless payments, virtual cards, and instant freeze."
      heroImage={IMAGES.card}
      features={[
        { icon: <CreditCard className="h-6 w-6" />, title: 'Debit Cards', desc: 'Spend from your account instantly with free physical and virtual cards.' },
        { icon: <TrendingUp className="h-6 w-6" />, title: 'Credit Cards', desc: 'Build credit with transparent rates and cashback on every purchase.' },
        { icon: <Smartphone className="h-6 w-6" />, title: 'Virtual Cards', desc: 'Instant cards for online shopping and subscriptions.' },
        { icon: <Lock className="h-6 w-6" />, title: 'Instant Freeze', desc: 'Lock and unlock your card instantly from the app.' },
      ]}
      ctaTitle="Get your card today"
      ctaText="Physical and virtual cards issued instantly. No waiting, no paperwork."
    >
      <FeatureList
        items={[
          'Contactless payments everywhere Visa is accepted',
          '3D Secure protection for online transactions',
          'Spend notifications in real time',
          'Set spending limits and merchant restrictions',
          'Cashback rewards on eligible purchases',
          'Free replacement for lost or stolen cards',
          'Apple Pay and Google Pay integration',
          'Zero liability on fraudulent charges',
        ]}
      />
    </ContentPage>
  );
}

export function LoansPage() {
  return (
    <ContentPage
      badge="Loans & Credit"
      title="Get the funds you need, fast"
      subtitle="Personal, business, and salary-backed loans with transparent terms and quick approval."
      heroImage={IMAGES.investment}
      features={[
        { icon: <Wallet className="h-6 w-6" />, title: 'Personal Loans', desc: 'Borrow up to $30,000 with flexible repayment plans.' },
        { icon: <Building2 className="h-6 w-6" />, title: 'Business Loans', desc: 'Working capital and expansion loans for growing businesses.' },
        { icon: <TrendingUp className="h-6 w-6" />, title: 'Salary Advance', desc: 'Access up to 50% of your salary anytime, interest-free.' },
        { icon: <Award className="h-6 w-6" />, title: 'Low Rates', desc: 'Competitive interest rates starting from 12% APR.' },
      ]}
      ctaTitle="Apply for a loan in minutes"
      ctaText="Quick approval, transparent terms, and funds disbursed directly to your account."
    >
      <FeatureList
        items={[
          'Loans from $300 to $30,000',
          'Flexible repayment tenors from 3 to 36 months',
          'No collateral required for salary-backed loans',
          'Early repayment with no penalties',
          'Funds disbursed within 48 hours of approval',
          'Automatic repayment from your account',
          'Loan top-ups available after consistent repayment',
          'Transparent fees with no hidden charges',
        ]}
      />
    </ContentPage>
  );
}

export function InvestmentsPage() {
  return (
    <ContentPage
      badge="Investments"
      title="Grow your wealth, your way"
      subtitle="Managed portfolios, government bonds, and treasury bills with returns up to 15%."
      heroImage={IMAGES.investment2}
      features={[
        { icon: <TrendingUp className="h-6 w-6" />, title: 'Managed Portfolios', desc: 'Diversified portfolios managed by our investment experts.' },
        { icon: <Landmark className="h-6 w-6" />, title: 'Government Bonds', desc: 'Invest in federal government bonds with guaranteed returns.' },
        { icon: <BarChart3 className="h-6 w-6" />, title: 'Treasury Bills', desc: 'Short-term government securities with competitive yields.' },
        { icon: <Award className="h-6 w-6" />, title: 'Fixed Deposits', desc: 'Lock in your funds and earn higher interest rates.' },
      ]}
      ctaTitle="Start investing today"
      ctaText="Grow your money with professionally managed investment products."
    >
      <FeatureList
        items={[
          'Start investing from as little as $100',
          'Returns up to 15% annually on select products',
          'Diversified portfolios across asset classes',
          'Real-time performance tracking',
          'Automated rebalancing for managed portfolios',
          'Withdraw your returns anytime',
          'Expert investment advice from our advisors',
          'Tax-efficient investment structures',
        ]}
      />
    </ContentPage>
  );
}

export function InternationalPage() {
  return (
    <ContentPage
      badge="International Banking"
      title="Send money across borders with ease"
      subtitle="Transfer to 18 countries with competitive exchange rates and transparent fees."
      heroImage={IMAGES.heroMoney}
      features={[
        { icon: <Globe className="h-6 w-6" />, title: '18 Currencies', desc: 'Send and receive money in USD, EUR, GBP, and more.' },
        { icon: <Plane className="h-6 w-6" />, title: 'Global Reach', desc: 'Transfer to bank accounts in over 18 countries worldwide.' },
        { icon: <Bell className="h-6 w-6" />, title: 'Live Tracking', desc: 'Track your transfer status from submission to delivery.' },
        { icon: <Shield className="h-6 w-6" />, title: 'Secure', desc: 'Every transfer is reviewed by our compliance team for safety.' },
      ]}
      ctaTitle="Bank without borders"
      ctaText="Send money internationally with confidence. Competitive rates, transparent fees."
    >
      <FeatureList
        items={[
          'Send to 18+ countries including US, UK, EU, and Canada',
          'Competitive exchange rates updated in real time',
          'SWIFT and IBAN support for global banks',
          'Transparent fees shown before you confirm',
          'Transfer tracking from submission to delivery',
          'Compliance-reviewed for your security',
          'Save international beneficiaries for repeat transfers',
          'Dedicated support for international transfers',
        ]}
      />
    </ContentPage>
  );
}

export function MobilePage() {
  return (
    <ContentPage
      badge="Mobile Banking"
      title="Your bank, in your pocket"
      subtitle="Bank from anywhere with our award-winning mobile app for iOS and Android."
      heroImage={IMAGES.heroMobile}
      features={[
        { icon: <Smartphone className="h-6 w-6" />, title: 'Beautiful App', desc: 'A clean, intuitive interface designed for effortless banking.' },
        { icon: <Zap className="h-6 w-6" />, title: 'Instant Actions', desc: 'Transfer, pay bills, and buy airtime in a few taps.' },
        { icon: <Lock className="h-6 w-6" />, title: 'Biometric Login', desc: 'Face ID and fingerprint login for fast, secure access.' },
        { icon: <Bell className="h-6 w-6" />, title: 'Smart Alerts', desc: 'Real-time notifications for every transaction.' },
      ]}
      ctaTitle="Download the app"
      ctaText="Available on the App Store and Google Play. Rated 4.9 stars by 2 million users."
    >
      <FeatureList
        items={[
          'Transfer money to any bank in seconds',
          'Pay bills and buy airtime instantly',
          'Track spending with visual analytics',
          'Freeze and unfreeze your card instantly',
          'Deposit cheques by photo',
          'Chat with support directly in the app',
          'Locate nearby ATMs and branches',
          'Works offline for balance checking',
        ]}
      />
    </ContentPage>
  );
}
