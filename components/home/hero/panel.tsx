import Image from "next/image";

/** The hero photograph, darkened just enough to carry the headline. */
export function HeroPanel({ image }: { image: string }) {
  return (
    <div className="absolute inset-0 overflow-hidden">
      <Image
        src={image}
        alt=""
        fill
        preload
        fetchPriority="high"
        sizes="100vw"
        className="hero-settle object-cover object-[60%_60%]"
      />
      <div className="absolute inset-0 bg-ink-950/35" />
      <div className="from-ink-950 absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t to-transparent" />
    </div>
  );
}
