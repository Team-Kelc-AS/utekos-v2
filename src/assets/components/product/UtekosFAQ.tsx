import "server-only";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/Accordion";

import { HelpCircle } from "lucide-react";
import { slugifyVariantOption } from "@/lib/products/slugifyVariantOption";
import {
  TECH_DOWN_FAQ_ITEMS,
  type FAQItem,
} from "@/lib/products/techDownFaqItems";

export type { FAQItem };

interface UtekosFAQProps {
  items?: readonly FAQItem[];
  title?: string;
  subtitle?: string;
}

export function UtekosFAQ({
  items = TECH_DOWN_FAQ_ITEMS,
  title = "Ofte stilte spørsmål",
}: UtekosFAQProps) {
  return (
    <section aria-labelledby="techdown-faq-title" className="w-full">
      <div className="mx-auto w-full max-w-3xl">
        <div className="pb-1">
          <div data-faq-label className="inline-flex items-center gap-2 rounded-full border border-[#f0eee9]/15 bg-[#012622]/80 px-3 py-1 text-xs font-semibold tracking-wider uppercase text-[#f0eee9]/70 mb-4">
            <HelpCircle className="h-3.5 w-3.5 text-[#b44701]" />
            FAQ
          </div>
          <h2
            id="techdown-faq-title"
            className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-[#f0eee9]"
          >
            {title}
          </h2>

          <p className="mt-2 text-sm sm:text-base text-[#f0eee9]/70 leading-relaxed"></p>
        </div>

        <Accordion multiple={false} className="flex flex-col gap-3.5 w-full">
          {items.map((item, index) => (
            <AccordionItem
              key={item.question}
              id={`faq-${slugifyVariantOption(item.question)}`}
              value={`item-${index + 1}`}
              variant="card"
              className="border-[#f0eee9]/15 bg-[#012622]/70 backdrop-blur-md hover:border-[#f0eee9]/30 data-[state=open]:border-[#b44701]/70 data-[state=open]:bg-[#01201d]/95 transition-all duration-300"
            >
              <AccordionTrigger
                iconStyle="plus-minus"
                badge={item.highlight ? "Nøkkelinfo" : undefined}
                className="py-5"
              >
                <span className="text-left font-bold text-base sm:text-lg leading-snug">
                  {item.question}
                </span>
              </AccordionTrigger>
              <AccordionContent className="pb-6 pt-1 text-sm sm:text-base leading-relaxed text-[#f0eee9]/80 font-normal border-t border-[#f0eee9]/10 mt-1">
                {item.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
