import type { Category } from "./market";

export const NAV_LINKS = [
  { label: "Markets", to: "/markets" },
  { label: "Trading", to: "/trading" },
  { label: "Products", to: "/products" },
  { label: "Platforms", to: "/platforms" },
  { label: "Education", to: "/education" },
  { label: "Company", to: "/about" },
];

export const MARKET_CARDS = [
  {
    name: "Forex",
    category: "Forex" as Category,
    blurb: "Trade 60+ currency pairs with tight spreads on major, minor and exotic FX.",
    to: "/forex",
  },
  {
    name: "Indices",
    category: "Indices" as Category,
    blurb: "Take a view on the world's leading benchmark indices as CFDs.",
    to: "/markets",
  },
  {
    name: "Commodities",
    category: "Commodities" as Category,
    blurb: "Gold, silver, oil and other commodities with flexible leverage.",
    to: "/markets",
  },
  {
    name: "Shares",
    category: "Shares" as Category,
    blurb: "CFDs on leading global companies, without owning the underlying.",
    to: "/markets",
  },
  {
    name: "Crypto",
    category: "Crypto" as Category,
    blurb: "Crypto CFDs and perpetuals — no wallet, gas fees or seed phrases.",
    to: "/cryptocurrency",
  },
  {
    name: "ETFs",
    category: "Indices" as Category,
    blurb: "Diversified exposure through exchange-traded fund CFDs.",
    to: "/products",
  },
];

export const PLATFORMS = [
  {
    id: "AXI",
    name: "Axi Trading Platform",
    blurb: "The in-house app and web platform for multi-asset trading.",
    points: [
      "650+ markets in one app",
      "TradingView charts & live analysis",
      "Portfolio view and instant watchlists",
    ],
    meta: "App & web",
  },
  {
    id: "MT4",
    name: "MetaTrader 4",
    blurb: "The industry-standard platform for FX and CFD trading.",
    points: ["Advanced charting & indicators", "Expert Advisors (EAs)", "Autochartist & WebTrader"],
    meta: "Desktop, web & mobile",
  },
  {
    id: "MT5",
    name: "MetaTrader 5",
    blurb: "A multi-asset platform with deeper analytical tools.",
    points: ["More timeframes and order types", "Depth of market", "Economic calendar"],
    meta: "Desktop, web & mobile",
  },
];

export const AXI_SELECT_STAGES = [
  { stage: "Seed", equity: "$500", edge: "50", multiplier: "x10", funding: "$5,000", share: "0%" },
  { stage: "Incubation", equity: "$1,000", edge: "60", multiplier: "x10", funding: "$20,000", share: "40%" },
  { stage: "Acceleration", equity: "$2,000", edge: "70", multiplier: "x25", funding: "$100,000", share: "50%" },
  { stage: "Pro", equity: "$5,000", edge: "90", multiplier: "x40", funding: "$200,000", share: "60%" },
  { stage: "Pro 500", equity: "$10,000", edge: "90", multiplier: "x50", funding: "$500,000", share: "70%" },
  { stage: "Pro M", equity: "$20,000", edge: "90", multiplier: "x50", funding: "$1,000,000", share: "80%" },
];

export const ARTICLES = [
  {
    title: "Forex trading for beginners",
    blurb: "Currency pairs, pips, lots and leverage explained.",
    category: "Beginner",
    minutes: 12,
    summary:
      "Forex is the market where currencies are priced against each other. This guide covers how a pair such as EUR/USD is quoted, how spreads and leverage work, and why risk management matters more than a single trade.",
    to: "/forex",
  },
  {
    title: "Risk management essentials",
    blurb: "Position sizing and protecting your capital.",
    category: "Beginner",
    minutes: 9,
    summary:
      "A trading plan starts with the maximum you are willing to lose. Learn how stop-loss orders, position sizing and risk-to-reward ratios combine into a repeatable process rather than a single prediction.",
  },
  {
    title: "Reading candlestick charts",
    blurb: "Bodies, wicks and what they signal.",
    category: "Technical analysis",
    minutes: 14,
    summary:
      "Each candlestick summarises open, high, low and close for a time period. The shape of the body and the length of the wicks describe how buyers and sellers behaved during that period.",
  },
  {
    title: "Understanding leverage and margin",
    blurb: "How leveraged trading amplifies both ways.",
    category: "Beginner",
    minutes: 8,
    summary:
      "Leverage lets you control a larger position with a smaller deposit. It also magnifies losses and can trigger a margin close-out, so the margin requirement should be understood before a position is opened.",
  },
  {
    title: "Trading the major indices",
    blurb: "What moves the S&P 500, Nasdaq and DAX.",
    category: "Market analysis",
    minutes: 11,
    summary:
      "Index CFDs track baskets of listed companies. Earnings seasons, interest-rate expectations and macro data are among the drivers that can move an index over a session.",
  },
  {
    title: "An introduction to crypto CFDs",
    blurb: "Speculating on price without holding the asset.",
    category: "Market analysis",
    minutes: 10,
    summary:
      "A crypto CFD is a contract for difference on a cryptocurrency price. You do not own the coin, you are not entitled to the underlying asset, and leverage introduces significant risk.",
  },
  {
    title: "Building a trading routine",
    blurb: "Preparation, execution and review.",
    category: "Strategy",
    minutes: 7,
    summary:
      "A routine turns trading into a process: review the economic calendar, mark levels before the session, define risk per trade, and journal the outcome rather than judging it by profit alone.",
  },
  {
    title: "Support and resistance in practice",
    blurb: "Reading levels rather than predicting them.",
    category: "Technical analysis",
    minutes: 13,
    summary:
      "Support and resistance are areas where price has previously reacted. They are zones, not exact lines, and they are useful for planning entries, stops and targets alongside other evidence.",
  },
  {
    title: "What the Edge Score measures",
    blurb: "The metric behind Axi Select progression.",
    category: "Axi Select",
    minutes: 6,
    summary:
      "The Edge Score is a real-time trading performance metric used in Axi Select. It assesses the quality and consistency of trading performance when evaluating progression through the programme's stages.",
  },
];

export const LEARN_TABS = [
  "All",
  "Beginner",
  "Technical analysis",
  "Market analysis",
  "Strategy",
  "Axi Select",
] as const;

export const SUPPORT_TOPICS = [
  {
    title: "Account & verification",
    detail: "Opening an account, documents, and profile changes.",
  },
  {
    title: "Funding & withdrawals",
    detail: "Deposit methods, processing times and withdrawal checks.",
  },
  {
    title: "Trading platforms",
    detail: "MT4, MT5, the Axi Trading Platform and login help.",
  },
  {
    title: "Axi Select",
    detail: "Eligibility, Edge Score and stage progression questions.",
  },
];

export const FAQS = [
  {
    question: "How do I open an Axi account?",
    answer:
      "Choose Open Account, complete the registration form and verify your identity. Account approval and platform access are handled by Axi's onboarding service; this website does not create accounts itself.",
  },
  {
    question: "Which trading platforms can I use?",
    answer:
      "Axi offers the Axi Trading Platform (app and web), MetaTrader 4 and MetaTrader 5, plus Axi Copy Trading. MT4/MT5 and the Axi Trading Platform are separate registrations.",
  },
  {
    question: "What is Axi Select?",
    answer:
      "Axi Select is Axi's capital allocation programme. Traders progress through stages from Pre-Seed to Pro M using the Edge Score, with funding of up to $1 million and profit shares of up to 80%. It is free to join.",
  },
  {
    question: "Are crypto CFDs the same as owning crypto?",
    answer:
      "No. A crypto CFD is a leveraged contract for difference. You do not own the underlying coin and have no rights to it. Spot crypto, where available on the Axi Trading Platform, is a separate product.",
  },
  {
    question: "Where can I find legal documents?",
    answer:
      "Privacy, terms, risk disclosures and regulatory information are linked from the Legal section of this page. Product availability and trading conditions depend on the Axi entity that services your account.",
  },
];

export const LEGAL_DOCS = [
  {
    slug: "privacy",
    title: "Privacy Policy",
    updated: "Last reviewed December 2026",
    intro:
      "This policy explains the categories of personal data this website processes and how a client relationship with an Axi entity is governed.",
    sections: [
      {
        heading: "Information we collect",
        body: "This website collects only the information you enter into a form and sends it to the configured account service. Without a configured service, form submissions are validated locally and no data leaves your browser.",
      },
      {
        heading: "How information is used",
        body: "Information submitted through the account or support forms is used to respond to your request. Market prices are requested directly from public market-data providers and are not linked to your identity.",
      },
      {
        heading: "Your choices",
        body: "You can request access to, correction of, or deletion of the information you submitted by contacting support. Statutory rights depend on the jurisdiction of the Axi entity that services your account.",
      },
    ],
  },
  {
    slug: "terms",
    title: "Terms and Conditions",
    updated: "Last reviewed December 2026",
    intro:
      "These terms govern use of this website. Trading services are provided under the client agreement of the relevant Axi entity.",
    sections: [
      {
        heading: "Website use",
        body: "The website is provided for information. Market data may be delayed, incomplete or unavailable, and nothing on the site is investment advice or a recommendation to trade.",
      },
      {
        heading: "Accounts",
        body: "Opening an account is subject to identity verification, suitability assessment and the client agreement of the servicing Axi entity. This website does not itself approve applications or hold client funds.",
      },
      {
        heading: "Intellectual property",
        body: "Brand names, logos and content remain the property of their respective owners. You may not reproduce the site's content for commercial purposes without permission.",
      },
    ],
  },
  {
    slug: "risk",
    title: "Risk Disclosure",
    updated: "Last reviewed December 2026",
    intro:
      "CFDs and other leveraged products carry a high level of risk to your capital and are not suitable for every investor.",
    sections: [
      {
        heading: "Leverage",
        body: "Leverage allows you to open a position larger than your deposit. Losses can exceed your initial deposit, and positions may be closed automatically if margin requirements are no longer met.",
      },
      {
        heading: "Market risk",
        body: "Prices can move rapidly against your position because of economic data, company announcements, geopolitical events and liquidity conditions. Stop-loss orders do not guarantee a specific exit price.",
      },
      {
        heading: "Crypto products",
        body: "Crypto markets trade continuously and can be highly volatile. Crypto CFDs do not give you ownership of the underlying asset, and spot crypto carries custody and operational risk.",
      },
    ],
  },
  {
    slug: "regulatory",
    title: "Regulatory Information",
    updated: "Last reviewed December 2026",
    intro:
      "Axi Group entities are authorised and regulated in several jurisdictions. The entity that services your account depends on your country of residence.",
    sections: [
      {
        heading: "Regulated entities",
        body: "The Axi Group includes entities regulated by the Financial Conduct Authority (UK), the Australian Securities and Investments Commission, the Cyprus Securities and Exchange Commission and the Dubai Financial Services Authority. Confirm the applicable entity in your client agreement.",
      },
      {
        heading: "Client money",
        body: "Where required by local regulation, client funds are held in segregated accounts with approved banking institutions and are not used for the firm's own trading.",
      },
      {
        heading: "Complaints",
        body: "If a concern cannot be resolved with support, it can be escalated through the complaints procedure of the servicing entity and, where applicable, to the relevant ombudsman or regulator.",
      },
    ],
  },
];
