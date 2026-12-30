import { defineQuery } from "next-sanity";
import { client } from "./client";
import type { GetEducationPageQueryResult } from "./types";

export const getEducationPageQuery =
  defineQuery(`*[_type=="educationPage" && _id=="educationPage"][0]{
  heading,introText,
  coLab{
    title,upcomingTitle,pastTitle,intro{lead,body,image{asset,alt,credits,crop,hotspot}},
    slides[]{_key,caption,image{asset,alt,credits,crop,hotspot}},
    pastCourses[]{_key,yearLabel,title,teachers,href}
  },
  seoulArts{
    title,intro{lead,body,image{asset,alt,credits,crop,hotspot}},mission,
    pillars[]{_key,label,image{asset,alt,credits,crop,hotspot}},
    projectsTitle,featuredProjects[]->{
      _id,title,slug,heroImage{asset,alt,crop,hotspot},people,
      "artists": *[_type=="artist" && references(^._id)]{_id,name}
    },
    xLab{title,intro{lead,body,image{asset,alt,credits,crop,hotspot}}},
    internships{title,intro{lead,body,image{asset,alt,credits,crop,hotspot}}},
    telematicTitle,telematicDescription,
    telematicCourses[]{_key,term,years,title,cities,partner,teachers}
  },
  higherEducation{
    title,description,collegeTitle,coursesTitle,courses[]{_key,title,credit},
    guestTitle,guestTeaching[]{_key,title,credit},continuingTitle,continuingDescription,
    slides[]{_key,caption,image{asset,alt,credits,crop,hotspot}},
    workshopsTitle,workshops[]{_key,title,credit}
  },
  "upcomingCourses": *[
    _type == "event" && defined(^.coLab.program._ref) && ^.coLab.program->slug.current == "colab" &&
    program._ref == ^.coLab.program._ref && defined(slug.current) && slug.current != "" &&
    defined(title) && count(dateTimes[defined(dateTime(start)) && dateTime(end) >= dateTime($asOf)]) > 0
  ] {
    _id,title,"slug":slug.current,locationShort,timezoneLabel,
    "dateTimes": dateTimes[defined(dateTime(start)) && defined(dateTime(end))],
    "program":program->{title,shortLabel},heroImage{asset,alt,crop,hotspot}
  } | order(dateTime((dateTimes | order(dateTime(start) asc))[0].start) asc, _id asc)
}`);

function normalize(page: NonNullable<GetEducationPageQueryResult>) {
  const { coLab, seoulArts, higherEducation } = page;
  const ids = new Set<string>();
  const featuredProjects = (seoulArts?.featuredProjects ?? []).filter((p) => {
    if (
      !p?.slug?.current?.trim() ||
      !p.title?.trim() ||
      !p.heroImage?.asset ||
      ids.has(p._id)
    )
      return false;
    ids.add(p._id);
    return true;
  });
  return {
    ...page,
    coLab: {
      ...coLab,
      slides: (coLab?.slides ?? []).filter(
        (s) => s?.image?.asset && s.caption?.trim(),
      ),
      pastCourses: coLab?.pastCourses ?? [],
    },
    seoulArts: {
      ...seoulArts,
      featuredProjects,
      pillars: (seoulArts?.pillars ?? []).filter(
        (p) => p?.image?.asset && p.label?.trim(),
      ),
      telematicCourses: seoulArts?.telematicCourses ?? [],
    },
    higherEducation: {
      ...higherEducation,
      slides: (higherEducation?.slides ?? []).filter(
        (s) => s?.image?.asset && s.caption?.trim(),
      ),
      courses: higherEducation?.courses ?? [],
      guestTeaching: higherEducation?.guestTeaching ?? [],
      workshops: higherEducation?.workshops ?? [],
    },
    upcomingCourses: (page.upcomingCourses ?? []).filter(
      (c) => c.title?.trim() && c.slug?.trim(),
    ),
  };
}
export type EducationData = ReturnType<typeof normalize>;
export type CourseCard = EducationData["upcomingCourses"][number];
export type EducationSlide = EducationData["coLab"]["slides"][number];
export type Pillar = EducationData["seoulArts"]["pillars"][number];

export async function getEducationPage(
  asOf = new Date().toISOString(),
): Promise<EducationData | null> {
  const page = await client.fetch(
    getEducationPageQuery,
    { asOf },
    { perspective: "published", cache: "no-store" },
  );
  return page ? normalize(page) : null;
}
