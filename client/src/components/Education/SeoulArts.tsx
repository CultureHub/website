import type { EducationData } from "@/sanity/education-data";
import SectionHeading from "@/components/shared/SectionHeading";
import { PortableText } from "@/components/PortableText";
import FeaturedProjects from "@/components/ProgramPage/FeaturedProjects";
import { IntroPair, Subheading } from "./IntroPair";
import { PillarGallery } from "./PillarGallery";
import { SplitList, TelematicCourse } from "./CourseLists";

export function SeoulArts({ data }: { data: EducationData["seoulArts"] }) {
  return (
    <section id="seoularts" className="pb-9">
      <SectionHeading title={data.title} className="mx-6 md:mx-16" />
      <IntroPair intro={data.intro} imageFirst />
      <div className="flex flex-col gap-8 px-6 md:px-16 pt-16 pb-6">
        <div className="max-w-[857px] mx-auto font-thin text-2xl leading-tight text-center [&_em]:font-normal">
          <PortableText value={data.mission} />
        </div>
        <PillarGallery pillars={data.pillars} />
      </div>
      {data.featuredProjects.length > 0 && (
        <div className="[&_h2]:text-2xl [&_h2]:font-thin [&_h2]:leading-tight [&_section>div:first-child]:border-t [&_section>div:first-child]:mb-[21px]">
          <FeaturedProjects
            title={data.projectsTitle}
            projects={data.featuredProjects}
          />
        </div>
      )}
      {[data.xLab, data.internships].map((block, i) => (
        <div key={i} className="pb-9">
          <div className="mx-6 md:mx-16">
            <Subheading>{block.title}</Subheading>
          </div>
          <IntroPair intro={block.intro} imageFirst={i === 1} />
        </div>
      ))}
      {data.telematicCourses.length > 0 && (
        <div className="px-6 md:px-16 flex flex-col gap-9">
          <Subheading>{data.telematicTitle}</Subheading>
          <p className="text-2xl leading-tight font-thin">
            {data.telematicDescription}
          </p>
          <div className="border-t py-2.5">
            <SplitList
              items={data.telematicCourses}
              renderItem={(item) => <TelematicCourse item={item} />}
            />
          </div>
        </div>
      )}
    </section>
  );
}
