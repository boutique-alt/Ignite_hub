export interface FaqItem {
  question: string;
  answer: string;
}

export const DEFAULT_FAQS: FaqItem[] = [
  {
    question: "What happens immediately after I complete my membership payment?",
    answer:
      "Right after payment confirmation, you land on your Payment Acknowledgement dashboard where you receive instant join buttons for (A) our Pan-India Business WhatsApp Groups and (B) multiple City & State WhatsApp Business groups matched to your selected location.",
  },
  {
    question: "What if my payment gets stuck, fails, or disconnects midway?",
    answer:
      "Your registration details stay safely saved in our database. If your payment fails or remains incomplete at the gateway, you are redirected straight back to a fresh Payment Retry screen where you can retry via UPI, Card, or NetBanking in one click without re-filling your details.",
  },
  {
    question: "Can I join groups from both Pan-India and my local city?",
    answer:
      "Yes! Every active member receives access to Pan-India industry networking groups as well as dedicated regional WhatsApp Business groups mapped to your State and City.",
  },
  {
    question: "How does Admin verify or allocate WhatsApp groups?",
    answer:
      "Our system uses a live City & State WhatsApp Allocation Matrix managed by our operations team. Links remain updated so whenever a group reaches WhatsApp capacity, new members get active links immediately.",
  },
  {
    question: "What kind of businesses can join IgniteHub?",
    answer:
      "Founders, MSMEs, manufacturers, wholesalers, IT/software agencies, digital marketers, consultants, traders, and service providers across India who want verified B2B referrals and direct partnerships.",
  },
  {
    question: "Is GST invoice / payment receipt available?",
    answer:
      "Yes, upon successful payment, your unique Registration Code, Order Reference, and printable acknowledgement receipt are available immediately on the Payment Acknowledgement page.",
  },
];
