export interface FaqItem {
  question: string;
  answer: string;
}

export const DEFAULT_FAQS: FaqItem[] = [
  {
    question: "Can I get verified business leads and partnerships inside the network?",
    answer:
      "Yes. Members discover prospective clients, B2B collaborations, vendor partnerships, strategic referrals, and hiring opportunities inside curated Pan-India, regional City/State, and special-interest WhatsApp groups as well as live community networking sessions.",
  },
  {
    question: "What happens immediately after I complete my membership payment?",
    answer:
      "Right after payment confirmation, you land on your Payment Acknowledgement dashboard where you receive instant join buttons for (A) Pan-India Business WhatsApp Groups, (B) City & State WhatsApp Business groups matched to your selected location, and (C) Other specialized category hubs.",
  },
  {
    question: "What if my payment gets stuck, fails, or disconnects midway?",
    answer:
      "Your registration details stay safely saved in our database. If your payment fails or disconnects at the gateway, you are redirected straight back to a fresh Payment Retry screen where you can retry via UPI, Card, or NetBanking without re-filling your details.",
  },
  {
    question: "Is my personal and business information kept secure?",
    answer:
      "Yes. Details submitted during registration are handled confidentially under our Privacy Policy solely for community onboarding, payment verification, and group allocation. We never sell member databases to third-party telemarketers.",
  },
  {
    question: "What is the Refund & Cancellation Policy after enrolment?",
    answer:
      "Because digital community access, WhatsApp Business group invites, and onboarding benefits unlock immediately upon successful payment, completed memberships are non-refundable and non-transferable. Any duplicate charge caused by a gateway error is verified and reconciled cleanly via support.",
  },
  {
    question: "How are spam, fake promotions, or misuse handled inside groups?",
    answer:
      "Every group follows clear community guidelines enforced by platform moderators. Members can report spam or inappropriate behavior to support, and violating accounts are subject to moderation or removal.",
  },
  {
    question: "What kind of businesses can join, and can I request data deletion later?",
    answer:
      "Founders, MSMEs, manufacturers, wholesalers, agencies, startups, consultants, traders, and service providers across India can join. If you wish to leave or request data deletion later, simply write to our support desk via the Contact Us page.",
  },
  {
    question: "How does Admin verify or keep WhatsApp groups active?",
    answer:
      "Our operations team manages a live Pan-India, City/State & Category WhatsApp Allocation Matrix so whenever a group approaches capacity, fresh active invite links are ready for newly enrolled members.",
  },
];
