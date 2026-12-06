import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Eye, Sparkles } from "lucide-react";

import { ContentBlocks } from "@/components/day/content-blocks";
import { FadeIn } from "@/components/ui/fade-in";
import { fetchAdminDay } from "@/lib/data/admin";
import { getPublicDay } from "@/lib/data/public";
import { formatDateLong } from "@/lib/dates";

export const dynamic = "force-dynamic";

type PreviewProps = {
  params: Promise<{ day: string }>;
};

function parseDayNumber(raw: string): number | null {
  if (!/^\d{1,2}$/.test(raw)) return null;
  const value = Number(raw);
  return Number.isInteger(value) && value >= 1 && value <= 24 ? value : null;
}

export default async function AdminDayPreviewPage({ params }: PreviewProps) {
  const { day: raw } = await params;
  const dayNumber = parseDayNumber(raw);
  if (!dayNumber) notFound();

  const adminDay = await fetchAdminDay(dayNumber);
  if (!adminDay) notFound();

  const data = await getPublicDay(dayNumber, { preview: true });
  if (!data || data.state === "locked") {
    return (
      <div className="glass rounded-2xl p-8 text-center">
        <p className="text-sm text-lavender/60">
          No se pudo generar la previsualización. Verifica que Supabase esté configurado.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <FadeIn>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href={`/admin/dias/${dayNumber}`}
            className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-lavender/45 transition hover:text-lavender"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" /> Volver al editor
          </Link>
          <span className="chip border-gold/30 text-gold/90">
            <Eye className="size-3" aria-hidden="true" /> Modo previsualización
          </span>
        </div>
        <div className="mt-4 rounded-xl border border-gold/20 bg-gold/[0.05] px-4 py-3 text-[11px] leading-relaxed text-gold/80">
          Estás viendo el día {dayNumber} como lo verá ella, incluso si todavía es borrador o su
          fecha no ha llegado. Esta vista solo es accesible desde el panel.
        </div>
      </FadeIn>

      <FadeIn delay={0.05}>
        <article className="glass rounded-[2rem] p-6 sm:p-10">
          <header className="text-center">
            <p className="eyebrow">{formatDateLong(adminDay.day.unlock_at)}</p>
            <h1 className="mt-3 text-4xl leading-tight text-white sm:text-5xl">
              {adminDay.day.title || (
                <>
                  Un momento{" "}
                  <span className="display italic gold-text">para ti</span>
                </>
              )}
            </h1>
            {adminDay.day.teaser && (
              <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-lavender/65">
                {adminDay.day.teaser}
              </p>
            )}
          </header>

          <div className="hairline my-9" />

          {data.contents.length > 0 ? (
            <ContentBlocks contents={data.contents} />
          ) : (
            <div className="py-10 text-center">
              <Sparkles className="mx-auto size-6 text-gold/60" aria-hidden="true" />
              <p className="mt-3 text-sm text-lavender/55">
                Todavía no hay contenido publicado en este día.
              </p>
            </div>
          )}
        </article>
      </FadeIn>
    </div>
  );
}
