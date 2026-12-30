import { render, screen } from "@testing-library/react";
import EducationPage from "@/app/education/page";
import { getEducationPage } from "@/sanity/education-data";
jest.mock("@/sanity/education-data", () => ({ getEducationPage: jest.fn() }));
jest.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("404");
  },
}));
const load = getEducationPage as jest.Mock;
const intro = { lead: "Lead", body: "Body", image: { alt: "Intro" } };
const project = (id: string) => ({
  _id: id,
  slug: { current: id },
  title: id,
  heroImage: { alt: id },
});
const mail = "info@culturehub.org";
const data = {
  heading: "Education",
  introText: "Intro",
  upcomingCourses: [],
  coLab: {
    title: "CoLab",
    intro,
    upcomingTitle: "Upcoming Courses",
    pastTitle: "Archive",
    slides: [],
    pastCourses: ["One", "Two", "Three"].map((title, i) => ({
      _key: title,
      title,
      teachers: "Instructor",
      yearLabel: i ? String(i) : "2024-2025",
      href: i === 1 ? "/course" : null,
    })),
  },
  seoulArts: {
    title: "SeoulArts",
    intro,
    pillars: [],
    mission: [],
    projectsTitle: "Projects",
    featuredProjects: [project("z"), project("a")],
    xLab: { title: "X-Lab", intro },
    internships: { title: "Internships", intro },
    telematicCourses: [],
  },
  higherEducation: {
    title: "Higher Education",
    courses: [],
    guestTeaching: [],
    slides: [],
    workshops: [],
    continuingTitle: "Continuing Education",
    continuingDescription: [
      {
        _type: "block",
        _key: "b",
        style: "normal",
        children: [{ _type: "span", _key: "s", text: mail, marks: ["m"] }],
        markDefs: [{ _type: "link", _key: "m", href: `mailto:${mail}` }],
      },
    ],
  },
};
it("uses the site's 404 without a singleton", async () => {
  load.mockResolvedValueOnce(null);
  await expect(EducationPage()).rejects.toThrow("404");
});
it("skips absent sections, jumps and intro pairs without losing the archive", async () => {
  load.mockResolvedValueOnce({
    ...data,
    coLab: { ...data.coLab, intro: null },
    seoulArts: {
      ...data.seoulArts,
      intro: { lead: "Seoul introduction" },
      xLab: null,
      internships: null,
    },
    higherEducation: {},
  });
  render(await EducationPage());
  expect(screen.getByText("Archive")).toBeVisible();
  expect(screen.getByText("Seoul introduction")).toBeVisible();
  expect(document.querySelector('a[href="#higher-education"]')).toBeNull();
  expect(screen.queryByText("X-Lab")).toBeNull();
});
it("connects stable anchors, retains curated order and omits empty groups", async () => {
  load.mockResolvedValueOnce(data);
  render(await EducationPage());
  for (const id of ["colab", "seoularts", "higher-education"]) {
    expect(document.querySelector(`a[href="#${id}"]`)).not.toBeNull();
    expect(document.getElementById(id)).not.toBeNull();
  }
  expect(screen.queryByText("Upcoming Courses")).toBeNull();
  expect(screen.getByText("2024-2025")).toBeVisible();
  expect(
    screen.getAllByText(/^(One|Two|Three)$/).map((el) => el.textContent),
  ).toEqual(["One", "Two", "Three"]);
  expect(screen.getByText("One").closest("a")).toBeNull();
  expect(screen.getByText("Two").closest("a")).toHaveAttribute(
    "href",
    "/course",
  );
  expect(
    Array.from(document.querySelectorAll('a[href^="/projects/"]'), (el) =>
      el.getAttribute("href"),
    ).slice(0, 2),
  ).toEqual(["/projects/z", "/projects/a"]);
  expect(screen.getByRole("link", { name: mail })).toHaveAttribute(
    "href",
    `mailto:${mail}`,
  );
});
