import { MessageCircle, Phone } from "lucide-react";
import { SITE, whatsappLink } from "@/lib/site";

// astro-raj.com shows a floating "Whatsapp Chat" button and a call button on every page.
export function FloatingContact() {
  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2 sm:bottom-6 sm:right-6">
      <a href={`tel:${SITE.primaryTel}`} aria-label={`Call ${SITE.primaryDisplay}`} className="grid size-12 place-items-center rounded-full border border-brown/10 bg-warm text-terracotta shadow-lift transition-transform hover:-translate-y-0.5">
        <Phone className="size-5" aria-hidden />
      </a>
      <a
        href={whatsappLink()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Whatsapp Chat"
        className="grid size-12 place-items-center rounded-full bg-olive text-warm shadow-lift transition-transform hover:-translate-y-0.5"
      >
        <MessageCircle className="size-5" aria-hidden />
      </a>
    </div>
  );
}
