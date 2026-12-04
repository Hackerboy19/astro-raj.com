import { CalendarClock, MessageCircle, Phone, PhoneCall, ShieldCheck } from "lucide-react";

/** The on-call consultation process. A request is never a confirmed appointment. */
export const STEPS = [
  { icon: PhoneCall, title: "Request a consultation", text: "Send your details through the form, or call us directly." },
  { icon: MessageCircle, title: "Share your concern", text: "Tell Astro Raj what you would like guidance on." },
  { icon: CalendarClock, title: "Select a preferred time", text: "Suggest a date and time that suit you." },
  { icon: ShieldCheck, title: "Receive availability confirmation", text: "Astro Raj contacts you to confirm whether that time is available." },
  { icon: Phone, title: "Connect by phone", text: "Once confirmed, your consultation takes place on the call." },
];
