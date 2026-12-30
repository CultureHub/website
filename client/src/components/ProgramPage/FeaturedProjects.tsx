import { Carousel } from "@/components/Carousel";
import MobileProjectsCarousel from "@/components/ProgramPage/MobileProjectsCarousel";
import Link from "next/link";
import SanityImage from "@/components/SanityImage";
import SectionHeading from "@/components/shared/SectionHeading";
import { getProjectPeopleOrNull } from "@/util/project-people";
import type { GetProgramBySlugQueryResult } from "@/sanity/types";

type FeaturedProject = NonNullable<
  NonNullable<GetProgramBySlugQueryResult>["featuredProjects"]
>[number];

interface FeaturedProjectsProps {
  title: string;
  projects: FeaturedProject[];
  education?: boolean;
}

export default function FeaturedProjects({
  title,
  projects,
  education = false,
}: FeaturedProjectsProps) {
  return (
    <section
      id="projects"
      className={`px-6 md:px-16 pb-6 ${education ? "md:pb-[61px]" : "md:pb-9"}`}
    >
      {education ? (
        <h3 className="text-2xl leading-7 font-thin border-y py-6 mb-[21px]">
          {title}
        </h3>
      ) : (
        <SectionHeading title={title} className="mb-9" borderTop={false} />
      )}

      <div
        className={
          education
            ? "hidden md:block [&_button:first-child]:left-[26px] [&_button:last-child]:right-[26px] [&_button]:-translate-y-[69px] [&_button_img]:w-[19px]"
            : "hidden md:block"
        }
      >
        <Carousel>
          {projects.map((p) => {
            const artistNames = getProjectPeopleOrNull(p);
            return (
              <Link
                key={p._id}
                href={`/projects/${p.slug.current}`}
                className={`flex flex-col ${education ? "gap-8" : "gap-4.5"}`}
              >
                <SanityImage
                  image={p.heroImage}
                  cropTo={education ? [1270, 846] : undefined}
                  className="w-full h-[423px] object-cover border border-ch-midnite"
                />
                <div className="flex justify-between items-center">
                  <span className="font-milling text-2xl">{p.title}</span>
                  {artistNames && (
                    <span className="font-milling font-thin text-xl text-right">
                      {artistNames}
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
        </Carousel>
      </div>

      <div className="md:hidden">
        <MobileProjectsCarousel
          projects={projects}
          cropTo={education ? [1000, 1200] : undefined}
        />
      </div>
    </section>
  );
}
