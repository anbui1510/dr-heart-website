"use client";

import * as Accordion from "@radix-ui/react-accordion";
import { ChevronDown, Stethoscope } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProfessionalAccordionProps {
  html: string;
  className?: string;
}

export function ProfessionalAccordion({
  html,
  className,
}: ProfessionalAccordionProps) {
  if (!html || html.trim() === "" || html === "<p></p>") return null;

  return (
    <Accordion.Root
      type="single"
      collapsible
      className={cn(
        "mt-8 rounded-[var(--radius-md)] border border-[var(--color-pro)]/20 bg-[var(--color-pro)]/5",
        className
      )}
    >
      <Accordion.Item value="professional">
        <Accordion.Header>
          <Accordion.Trigger className="group flex w-full items-center justify-between gap-2 px-5 py-4 text-left font-semibold text-[var(--color-pro)] hover:bg-[var(--color-pro)]/5">
            <span className="flex items-center gap-2">
              <Stethoscope className="h-5 w-5" />
              Góc chuyên môn: Phác đồ chẩn đoán & Chỉ định can thiệp (Dành cho Y
              bác sĩ)
            </span>
            <ChevronDown className="h-4 w-4 transition-transform group-data-[state=open]:rotate-180" />
          </Accordion.Trigger>
        </Accordion.Header>
        <Accordion.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
          <div
            className="prose-article border-t border-[var(--color-pro)]/10 px-5 py-4 text-sm"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </Accordion.Content>
      </Accordion.Item>
    </Accordion.Root>
  );
}
