import type { CourseCard, EducationData } from "@/sanity/education-data";
import SectionHeading from "@/components/shared/SectionHeading";
import { IntroPair, Subheading } from "./IntroPair";
import { UpcomingCourses } from "./UpcomingCourses";
import { EducationSlideshow } from "./EducationSlideshow";
import { PastCourse, SplitList } from "./CourseLists";

export function CoLab({
  data,
  courses,
}: {
  data: EducationData["coLab"];
  courses: CourseCard[];
}) {
  return (
    <section id="colab" className="flex flex-col gap-px">
      <SectionHeading
        title={data.title}
        className="mx-6 md:mx-16"
        borderTop={false}
      />
      <IntroPair intro={data.intro} />
      <UpcomingCourses title={data.upcomingTitle} courses={courses} />
      <div className="px-6 md:px-[61px]">
        <EducationSlideshow label={data.title} slides={data.slides} />
        {data.pastCourses.length > 0 && (
          <div className="pb-8">
            <Subheading>{data.pastTitle}</Subheading>
            <SplitList
              items={data.pastCourses}
              renderItem={(item) => <PastCourse item={item} />}
            />
          </div>
        )}
      </div>
    </section>
  );
}
