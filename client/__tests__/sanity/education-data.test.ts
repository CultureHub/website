import { getEducationPage } from "@/sanity/education-data";
import { client } from "@/sanity/client";
jest.mock("@/sanity/client", () => ({ client: { fetch: jest.fn() } }));
jest.mock("next-sanity", () => ({ defineQuery: (q: string) => q }));
const fetch = client.fetch as unknown as jest.Mock;
const project = (id: string) => ({
  _id: id,
  title: id,
  slug: { current: id },
  heroImage: { asset: { _ref: "photo" } },
});

it("returns null for a missing singleton", async () => {
  fetch.mockResolvedValueOnce(null);
  expect(await getEducationPage()).toBeNull();
});
it("keeps valid cards in order without duplicate projects or broken links", async () => {
  fetch.mockResolvedValueOnce({
    coLab: {},
    higherEducation: {},
    seoulArts: {
      featuredProjects: [
        project("b"),
        null,
        { ...project("x"), slug: null },
        project("a"),
        project("b"),
      ],
      pillars: [{ label: "No photo" }],
    },
    upcomingCourses: [{ title: "No slug" }, { title: " ", slug: "test" }],
  });
  const page = await getEducationPage("2026-07-01T00:00:00Z");
  expect(page?.seoulArts.featuredProjects.map((p) => p._id)).toEqual([
    "b",
    "a",
  ]);
  expect(page?.seoulArts.pillars).toEqual([]);
  expect(page?.upcomingCourses).toEqual([]);
  expect(fetch.mock.calls.at(-1)?.slice(1)).toMatchObject([
    { asOf: "2026-07-01T00:00:00Z" },
    { perspective: "published", cache: "no-store" },
  ]);
});
it("preserves valid sections if a required section was omitted by an import", async () => {
  fetch.mockResolvedValueOnce({
    coLab: { title: "Workshops" },
    seoulArts: null,
    higherEducation: null,
  });
  const page = await getEducationPage();
  expect(page?.coLab.title).toBe("Workshops");
  expect(page?.seoulArts.featuredProjects).toEqual([]);
  expect(page?.higherEducation.workshops).toEqual([]);
});
