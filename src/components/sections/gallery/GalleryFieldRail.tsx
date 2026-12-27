import { useMemo } from "react";
import { motion, useReducedMotion } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import LiquidGlassCarousel from "@/components/library/osmo/sliders/LiquidGlassCarousel";
import { useKitMotion } from "@/components/kit/kitMotion";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

type FieldItem = {
  title?: string;
  readout?: string;
  imageSrc: string;
  imageAlt?: string;
};

type GalleryFieldRailProps = {
  tag?: string;
  title?: string;
  items?: FieldItem[];
  className?: string;
};

const GalleryFieldRail = ({
  tag = "In the field",
  title = "The Ground Truth Behind Every Number",
  items = [],
  className,
}: GalleryFieldRailProps) => {
  const reduce = useReducedMotion();
  const kit = useKitMotion();
  const words = title.split(/\s+/).filter(Boolean);

  const carouselItems = useMemo(
    () =>
      items.map((item) => ({
        image: item.imageSrc,
        title: item.title ?? item.readout ?? "",
        subtitle: item.title ? item.readout : undefined,
        alt: item.imageAlt ?? item.title ?? item.readout ?? "",
      })),
    [items],
  );

  return (
    <section
      aria-label={title || "Gallery"}
      data-scene
      className={cn("relative overflow-x-clip bg-background py-[var(--section-space)] text-foreground", className)}
    >
      <div className="mx-auto mb-[clamp(1.5rem,3vw,2.5rem)] w-[var(--container)]">
        <motion.div
          initial={reduce ? "show" : "hide"}
          whileInView="show"
          viewport={{ once: true, margin: "0px 0px -10% 0px" }}
          className="flex flex-col items-start gap-5"
        >
          {tag && (
            <motion.div
              variants={{ hide: { clipPath: "inset(0 100% 0 0)" }, show: { clipPath: "inset(0 0% 0 0)" } }}
              transition={{ duration: 0.4, ease: kit.ease }}
              className="rounded-[var(--radius)] bg-accent px-1.5 py-1"
            >
              <p className="whitespace-nowrap font-mono text-[length:var(--text-label)] uppercase leading-none text-accent-foreground">
                {tag}
              </p>
            </motion.div>
          )}
          <h2 className="max-w-[13em] text-[length:var(--text-h1)] [overflow-wrap:anywhere]">
            <p className="sr-only">{title}</p>
            <div aria-hidden="true">
              {words.map((word, index) => (
                <div key={`${word}-${index}`} className="-mb-[0.15em] mr-[0.24em] inline-flex overflow-hidden pb-[0.15em] last:mr-0">
                  <motion.div
                    variants={{ hide: { y: "110%" }, show: { y: "0%" } }}
                    transition={{ duration: kit.slow, ease: kit.ease, delay: 0.2 + index * 0.03 }}
                  >
                    {word}
                  </motion.div>
                </div>
              ))}
            </div>
          </h2>
        </motion.div>
      </div>

      {carouselItems.length > 0 && <LiquidGlassCarousel items={carouselItems} />}
    </section>
  );
};

export default GalleryFieldRail;
