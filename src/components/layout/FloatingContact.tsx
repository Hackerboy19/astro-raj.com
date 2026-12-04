import { MessageCircle, Phone } from "lucide-react";
import { SITE, whatsappLink } from "@/lib/site";
import { CallbackButton } from "./CallbackButton";

// astro-raj.com shows a floating "Whatsapp Chat" button and a call button on every page.
// A "Request a callback" button is added; it opens the callback form in a dialog.
export function FloatingContact({ services }: { services: string[] }) {
  return (
    <div data-track-location="floating" className="fixed bottom-[calc(56px+env(safe-area-inset-bottom)+12px)] right-4 z-40 flex flex-col items-end gap-2 md:bottom-6 md:right-6">
      <CallbackButton services={services} />
      {/* On phones the bottom bar already carries Call and WhatsApp, so these two are desktop only */}
      <a href={`tel:${SITE.primaryTel}`} aria-label={`Call ${SITE.primaryDisplay}`} className="hidden size-12 place-items-center rounded-full border border-brown/10 bg-warm text-terracotta shadow-lift transition-transform hover:-translate-y-0.5 md:grid">
        <Phone className="size-5" aria-hidden />
      </a>
      <a
        href={whatsappLink()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Whatsapp Chat"
        className="hidden size-12 place-items-center rounded-full bg-olive text-warm shadow-lift transition-transform hover:-translate-y-0.5 md:grid"
      >
        <MessageCircle className="size-5" aria-hidden />
      </a>
    </div>
  );
}
