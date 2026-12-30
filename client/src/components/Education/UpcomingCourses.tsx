import Link from "next/link";
import { Carousel } from "@/components/Carousel";
import MediaTagIcon from "@/components/MediaTagIcon";
import SanityImage from "@/components/SanityImage";
import type { CourseCard } from "@/sanity/education-data";
import { parseDate } from "@/util/event-date";

export function formatCourseRange(dates: CourseCard["dateTimes"]): string {
  if (!dates?.length) return "";
  // Compare instants, then display the original local dates, including offsets.
  let firstStart = dates[0].start;
  let lastEnd = dates[0].end;
  for (const session of dates) {
    if (Date.parse(session.start) < Date.parse(firstStart))
      firstStart = session.start;
    if (Date.parse(session.end) > Date.parse(lastEnd)) lastEnd = session.end;
  }
  const start = parseDate(firstStart);
  const end = parseDate(lastEnd);
  const label = (d: Date) =>
    `${d.toLocaleString("en-US", { month: "short" })}. ${d.getDate()}`;
  const sameYear = start.getFullYear() === end.getFullYear();
  const sameMonth = sameYear && start.getMonth() === end.getMonth();
  const first = label(start) + (sameYear ? "" : `,${start.getFullYear()}`);
  const last =
    sameMonth && start.getDate() === end.getDate()
      ? ""
      : `-${sameMonth ? end.getDate() : label(end)}`;
  return `${first}${last},${end.getFullYear()}`;
}

export function UpcomingCourses({
  title,
  courses,
}: {
  title: string;
  courses: CourseCard[];
}) {
  if (!courses.length) return null;
  return (
    <section className="px-6 md:px-16 pb-9">
      <h3 className="border-y py-6 text-2xl font-thin leading-7 mb-[21px]">
        {title}
      </h3>
      <Carousel showArrows={courses.length > 2}>
        {courses.map((course) => (
          <Link
            key={course._id}
            href={`/events/${course.slug}`}
            className="flex flex-col gap-4.5"
          >
            <div className="font-brook text-base uppercase leading-[19px]">
              <div className="flex items-center gap-4.5">
                <MediaTagIcon type="event" />
                {course.program.shortLabel || course.program.title}
              </div>
              <div className="mt-[5px] flex justify-between gap-3 pl-7">
                <span>{formatCourseRange(course.dateTimes)}</span>
                <span>{course.locationShort}</span>
              </div>
            </div>
            <span className="text-2xl leading-tight">{course.title}</span>
            {course.heroImage?.asset && (
              <SanityImage
                image={course.heroImage}
                cropTo={[1270, 846]}
                className="w-full aspect-[635/423] border object-cover md:max-h-[423px]"
              />
            )}
          </Link>
        ))}
      </Carousel>
    </section>
  );
}
