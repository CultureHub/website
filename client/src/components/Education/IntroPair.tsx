import SanityImage from "@/components/SanityImage";
import type { EducationData } from "@/sanity/education-data";

export function IntroPair({
  intro,
  imageFirst = false,
}: {
  intro: EducationData["coLab"]["intro"];
  imageFirst?: boolean;
}) {
  return (
    <div className="px-6 md:px-16 grid md:grid-cols-[1fr_1fr] gap-6 py-8 text-black">
      <div
        className={`flex flex-col justify-between gap-8 ${imageFirst ? "md:order-last" : ""}`}
      >
        <p className="font-bold text-[28px] leading-[1.2] text-[#2b2b2b]">
          {intro.lead}
        </p>
        <p className="text-2xl font-thin leading-tight whitespace-pre-line">
          {intro.body}
        </p>
      </div>
      <SanityImage
        image={intro.image}
        cropTo={[1310, 1318]}
        className={`aspect-[655/659] object-cover w-full self-center md:w-[calc(100%+11px)] md:max-w-none ${imageFirst ? "" : "md:justify-self-end"}`}
      />
    </div>
  );
}

export function Subheading({ children }: { children: string }) {
  return (
    <h3 className="text-2xl font-thin leading-[1.3] border-y border-black py-6">
      {children}
    </h3>
  );
}
