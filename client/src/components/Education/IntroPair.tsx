import SanityImage from "@/components/SanityImage";
import type { EducationData } from "@/sanity/education-data";

export function IntroPair({
  intro,
  imageFirst = false,
}: {
  intro: EducationData["coLab"]["intro"];
  imageFirst?: boolean;
}) {
  if (!intro) return null;
  const columns = imageFirst
    ? "md:grid-cols-[655fr_633fr]"
    : "md:grid-cols-[633fr_655fr]";
  return (
    <div
      className={`px-6 md:px-16 grid gap-6 py-8 text-black ${intro.image?.asset ? columns : ""}`}
    >
      <div
        className={`flex flex-col justify-between gap-8 ${imageFirst ? "md:order-last" : ""}`}
      >
        <p className="font-bold text-[28px] leading-[35px] text-[#2b2b2b]">
          {intro.lead}
        </p>
        <p className="text-2xl font-thin leading-tight whitespace-pre-line hyphens-none lg:min-h-40">
          {intro.body}
        </p>
      </div>
      {intro.image?.asset && (
        <SanityImage
          image={intro.image}
          cropTo={[1310, 1318]}
          className="aspect-[655/659] object-cover w-full self-center"
        />
      )}
    </div>
  );
}

export function Subheading({ children }: { children: string }) {
  return (
    <h3 className="text-2xl font-thin leading-7 border-y border-black py-6">
      {children}
    </h3>
  );
}
