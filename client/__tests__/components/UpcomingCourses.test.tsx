import { render, screen } from "@testing-library/react";
import { Carousel } from "@/components/Carousel";
import {
  UpcomingCourses,
  formatCourseRange,
} from "@/components/Education/UpcomingCourses";
import type { CourseCard } from "@/sanity/education-data";

const range = (start: string, end: string) => ({
  _type: "dateTimeRange" as const,
  _key: start,
  start,
  end,
});
const dates = [
  range("2026-07-06T10:00:00-04:00", "2026-07-06T12:00:00-04:00"),
  range("2026-07-10T10:00:00-04:00", "2026-07-10T22:00:00-04:00"),
];
const course = (i: number): CourseCard => ({
  _id: String(i),
  title: `Course ${i}`,
  slug: `course-${i}`,
  locationShort: "New York",
  timezoneLabel: "ET",
  dateTimes: dates,
  program: { title: "CoLab", shortLabel: "CoLab" },
  heroImage: { asset: null, alt: "", hotspot: null, crop: null },
});
it.each([0, 1, 2, 3, 6])(
  "offers navigation only when %i cards overflow",
  (count) => {
    render(
      <UpcomingCourses
        title="Upcoming Courses"
        courses={Array.from({ length: count }, (_, i) => course(i))}
      />,
    );
    expect(screen.queryByText("Upcoming Courses") !== null).toBe(count > 0);
    expect(screen.queryAllByRole("link")).toHaveLength(count);
    expect(screen.queryAllByRole("button", { name: /items/i })).toHaveLength(
      count > 2 ? 2 : 0,
    );
    if (count)
      expect(screen.getByRole("link", { name: /Course 0/ })).toHaveAttribute(
        "href",
        "/events/course-0",
      );
  },
);
it("keeps arrows by default on existing carousels", () => {
  render(<Carousel>{[<span key="a">A</span>]}</Carousel>);
  expect(screen.getAllByRole("button")).toHaveLength(2);
});
it("shows the full local range for reordered or overlapping sessions", () => {
  expect(formatCourseRange(dates)).toBe("Jul. 6-10,2026");
  expect(formatCourseRange([...dates].reverse())).toBe("Jul. 6-10,2026");
  expect(
    formatCourseRange([
      range("2026-07-06T10:00:00Z", "2026-07-15T18:00:00Z"),
      dates[1],
    ]),
  ).toBe("Jul. 6-15,2026");
});
it("shows both years when the range crosses New Year", () => {
  expect(
    formatCourseRange([range("2026-12-31T17:00:00Z", "2027-01-02T01:00:00Z")]),
  ).toBe("Dec. 31,2026-Jan. 2,2027");
});
