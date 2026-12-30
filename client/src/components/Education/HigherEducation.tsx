import type { EducationData } from "@/sanity/education-data";
import SectionHeading from "@/components/shared/SectionHeading";
import { PortableText } from "@/components/PortableText";
import { Subheading } from "./IntroPair";
import { EducationSlideshow } from "./EducationSlideshow";
import { CollegeList, ListTitle, ListingRow, SplitList } from "./CourseLists";

export function HigherEducation({
  data,
}: {
  data: EducationData["higherEducation"];
}) {
  return (
    <section
      id="higher-education"
      className="flex flex-col gap-9 px-6 md:px-16 pb-[72px] [&>h3]:min-h-[83px] [&>div:first-child>h2]:leading-[33px]"
    >
      <SectionHeading title={data.title} />
      <p className="max-w-[1297px] text-2xl font-thin leading-tight">
        {data.description}
      </p>
      {(data.courses.length > 0 || data.guestTeaching.length > 0) && (
        <>
          <Subheading>{data.collegeTitle}</Subheading>
          <div className="grid lg:grid-flow-col lg:auto-cols-fr lg:divide-x divide-black">
            <CollegeList title={data.coursesTitle} items={data.courses} />
            <CollegeList title={data.guestTitle} items={data.guestTeaching} />
          </div>
        </>
      )}
      <Subheading>{data.continuingTitle}</Subheading>
      <div className="max-w-[1297px] text-2xl font-thin leading-tight">
        <PortableText value={data.continuingDescription} />
      </div>
      {(data.slides.length > 0 || data.workshops.length > 0) && (
        <div className="flex flex-col gap-6 md:-mx-[3px]">
          <EducationSlideshow
            label={data.continuingTitle}
            slides={data.slides}
          />
          {data.workshops.length > 0 && (
            <div className="border-t border-ch-lite">
              <ListTitle title={data.workshopsTitle} />
              <SplitList
                items={data.workshops}
                renderItem={(item) => <ListingRow item={item} />}
              />
            </div>
          )}
        </div>
      )}
    </section>
  );
}
