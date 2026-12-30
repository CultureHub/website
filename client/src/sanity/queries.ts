import { client } from "@/sanity/client";
import { defineQuery } from "next-sanity";

const options = { next: { revalidate: 30 } };

export function getWatchPage() {
  const getWatchPageQuery =
    defineQuery(`*[_type == "watchPage" && _id == "watchPage"][0]{
    heading, videos[]->{_id, title, youtubeId, description, durationSeconds,
      thumbnail{asset, hotspot, crop, alt, credits}}
  }`);
  return client.fetch(
    getWatchPageQuery,
    {},
    { ...options, perspective: "published" },
  );
}

export function getReadPage() {
  const getReadPageQuery =
    defineQuery(`*[_type == "readPage" && _id == "readPage"][0]{
    heading, articleIndexTitle,
    featuredArticles[]{
      _key, previewMode, previewQuote, previewWordCount,
      article->{
        _id, title, "slug": slug.current, publishDate, articleType, byline, hoverOrientation,
        "authorName": author.name,
        heroImage { asset, hotspot, crop, alt, credits },
        content[_type in ["articleText", "imageText"]]{_type, text}
      }
    }
  }`);
  return client.fetch(
    getReadPageQuery,
    {},
    { ...options, perspective: "published" },
  );
}

export function getArticleIndex(excludedIds: string[]) {
  const getArticleIndexQuery = defineQuery(`*[
    _type == "article" && defined(slug.current) && slug.current != "" &&
    defined(title) && defined(publishDate) && !(_id in $excludedIds)
  ] | order(publishDate desc, _id asc){
    _id, title, "slug": slug.current, publishDate, articleType, byline, hoverOrientation,
    "authorName": author.name,
    heroImage { asset, hotspot, crop, alt, credits }
  }`);
  return client.fetch(
    getArticleIndexQuery,
    { excludedIds },
    { ...options, perspective: "published" },
  );
}

export function getArtistsBySlug(slug: string) {
  const getArtistsBySlugQuery =
    defineQuery(`*[_type == "artist" && slug.current == $slug]{
    ...,
    "program": program->{ _id, title, slug, shortLabel },
    projects[]->{
      ...
    }
  }[0]`);

  return client.fetch(getArtistsBySlugQuery, { slug }, options);
}

export function getProjectBySlug(slug: string) {
  const getProjectBySlugQuery = defineQuery(
    `*[_type == "project" && slug.current == $slug][0]{
      ...,
      "program": program->{ _id, title, slug, shortLabel, displayTitle },
      related[]->{
        _id,
        _type,
        "slug": slug.current,
        "image": select(
          _type == "project" => heroImage,
          _type == "artist" => image,
        ),
        "title": select(
          _type == "project" => title,
          _type == "artist" => name,
        ),
      },
    }`,
  );

  return client.fetch(getProjectBySlugQuery, { slug }, options);
}

export function getArtAndTechnologyPage() {
  const getArtAndTechnologyPageQuery = defineQuery(
    `*[_type == "artAndTechnologyPage"][0]{
      heading,
      introText,
      featuredPrograms[]->{
        ...
      }
    }`,
  );

  return client.fetch(getArtAndTechnologyPageQuery, {}, options);
}

export function getCommunityPage() {
  const getCommunityPageQuery = defineQuery(
    `*[_type == "communityPage"][0]{
      heading,
      introText,
      featuredArtistsTitle,
      featuredArtists[]->{
        _id, name, slug, locations,
        image { asset->{_id, url}, alt }
      },
      artistDirectoryTitle,
      opportunitiesTitle,
      opportunitiesIntro,
      currentOpportunitiesTitle,
      opportunities[]->{
        _id,
        _type,
        title,
        "slug": slug.current,
        "tag": select(_type == "program" => shortLabel, "Opportunity"),
        "location": select(
          _type == "program" => array::join(locationContent[].location, ", "),
          locationShort
        ),
        heroImage {
          asset->{_id, url}, alt, credits
        }
      },
      supportTitle,
      supportImages[]{
        asset->{_id, url}, alt, credits
      },
      supportText,
      supportSubtext,
      membershipTitle,
      membershipIntro,
      membershipTiers[]{
        name, price, benefits
      },
      donationTitle,
      donationText,
      donationMethods[]{
        _key, title, body
      }
    }`,
  );

  return client.fetch(getCommunityPageQuery, {}, options);
}

export async function getOpportunityBySlug(slug: string) {
  const getOpportunityBySlugQuery = defineQuery(
    `*[_type == "opportunity" && slug.current == $slug][0]{
      title,
      "slug": slug.current,
      locationShort,
      heroImage {
        asset->{_id, url}, alt, credits
      },
      timeline,
      where,
      benefits,
      description,
      links
    }`,
  );

  return client.fetch(getOpportunityBySlugQuery, { slug }, options);
}

export function getPrograms() {
  const getProgramsQuery = defineQuery(`*[_type == "program"]{
    ...
  }`);

  return client.fetch(getProgramsQuery, {}, options);
}

export async function getProgramBySlug(slug: string) {
  const getProgramBySlugQuery = defineQuery(
    `*[_type == "program" && slug.current == $slug][0]{
        _id, title, displayTitle, slug, shortLabel, accentColor, hasPage,
        heroImage {
          asset->{_id, url},
          alt, credits
        },
        pageDescription,
        "openCall": openCall->{
          title, slug,
          heroImage {
            asset->{_id, url},
            alt, credits
          },
          locationShort,
          timeline,
          where,
          benefits,
          description
        },
        locationContent[]{
          _key,
          location, displayTitle, description,
          accentColor
        },
        featuredArtists[]->{
          _id, name, slug, locations,
          image {
            asset->{_id, url},
            alt
          }
        },
        featuredProjects[]->{
          _id, title, slug,
          heroImage {
            asset,
            alt
          },
          people,
          "artists": *[_type == "artist" && references(^._id)]{ _id, name }
        }
      }`,
  );
  return client.fetch(getProgramBySlugQuery, { slug }, options);
}

export async function getResidentArtists(programId: string) {
  const getResidentArtistsQuery = defineQuery(
    `*[_type == "artist" && $programId in programs[].program._ref]{
      _id, name, slug,
      image {
        asset->{_id, url},
        alt
      },
      locations,
      "membership": programs[program._ref == $programId][0]{
        yearStart, yearEnd, location
      }
    } | order(membership.yearStart desc)`,
  );
  return client.fetch(getResidentArtistsQuery, { programId }, options);
}

const UPCOMING_EVENTS_FRAGMENT = `{
  _id,
  title,
  "slug": slug.current,
  dateTimes,
  location,
  locationShort,
  timezoneLabel,
  "program": program->{
    _id, title, slug, shortLabel, displayTitle
  },
  heroImage {
    asset,
    hotspot,
    crop,
    alt
  }
}`;

export async function getUpcomingEventsByProgram(
  programSlug: string,
  limit: number = 5,
) {
  const getUpcomingEventsByProgramQuery = defineQuery(
    `*[_type == "event" && program->slug.current == $programSlug && dateTimes[0].start > now()] | order(dateTimes[0].start asc) [0...$limit]
      ${UPCOMING_EVENTS_FRAGMENT}`,
  );
  return client.fetch(
    getUpcomingEventsByProgramQuery,
    { programSlug, limit },
    options,
  );
}

export function getArtistDirectory() {
  const getArtistDirectoryQuery = defineQuery(
    `*[_type == "artist" && defined(slug.current)]{
      _id, name, slug, locations,
      "programs": programs[].program->{ _id, title, displayTitle }
    } | order(name asc)`,
  );

  return client.fetch(getArtistDirectoryQuery, {}, options);
}

export type ProjectFilters = {
  program?: string;
  place?: string;
  year?: string;
};

const YEAR_OVERLAP_CONDITION = `(
  (defined(endDate) && endDate >= $yearStart && date < $yearEnd)
  || (!defined(endDate) && date >= $yearStart && date < $yearEnd)
)`;

const PROJECT_LIST_FRAGMENT = `{
  _id,
  title,
  slug,
  date,
  endDate,
  locations,
  people,
  "program": program->{ _id, title, slug, shortLabel, accentColor, displayTitle },
  heroImage {
    asset,
    hotspot,
    crop,
    alt
  },
  "artists": *[_type == "artist" && references(^._id)]{ _id, name }
}`;

export function getProjectFilterOptions() {
  const getProjectFilterOptionsQuery = defineQuery(`{
    "programs": *[_type == "program"]{ _id, title, slug, shortLabel, accentColor, displayTitle },
    "places": array::unique(*[_type == "project" && defined(slug.current)].locations[]) | order(@ asc),
    "dates": array::unique(*[_type == "project" && defined(slug.current)].date) | order(@ desc)
  }`);

  return client.fetch(getProjectFilterOptionsQuery, {}, options);
}

export function getProjects(
  filters: ProjectFilters = {},
  limit: number = 20,
  offset: number = 0,
) {
  const getProjectsQuery = defineQuery(`{
    "projects": *[_type == "project" && defined(slug.current)
      && ($program == "" || program->slug.current == $program)
      && ($place == "" || $place in locations)
      && ($year == "" || ${YEAR_OVERLAP_CONDITION})
    ] | order(date desc) [$offset...$end]
    ${PROJECT_LIST_FRAGMENT},
    "total": count(*[_type == "project" && defined(slug.current)
      && ($program == "" || program->slug.current == $program)
      && ($place == "" || $place in locations)
      && ($year == "" || ${YEAR_OVERLAP_CONDITION})
    ])
  }`);

  const params = buildProjectQueryParams(filters, limit, offset);
  return client.fetch(getProjectsQuery, params, options);
}

export function getProjectFacets(filters: ProjectFilters = {}) {
  const getProjectFacetsQuery = defineQuery(`{
    "programSlugs": array::unique(*[_type == "project" && defined(slug.current)
      && ($place == "" || $place in locations)
      && ($year == "" || ${YEAR_OVERLAP_CONDITION})
    ].program->slug.current)[@ != null],
    "places": array::unique(*[_type == "project" && defined(slug.current)
      && ($program == "" || program->slug.current == $program)
      && ($year == "" || ${YEAR_OVERLAP_CONDITION})
    ].locations[]) | order(@ asc),
    "dates": array::unique(*[_type == "project" && defined(slug.current)
      && ($program == "" || program->slug.current == $program)
      && ($place == "" || $place in locations)
    ].date) | order(@ desc)
  }`);

  const params = buildProjectQueryParams(filters);
  return client.fetch(getProjectFacetsQuery, params, options);
}

export function extractYears(dates: string[]): string[] {
  return Array.from(new Set(dates.map((d) => d.slice(0, 4)))).sort((a, b) =>
    b.localeCompare(a),
  );
}

function buildProjectQueryParams(
  filters: ProjectFilters,
  limit?: number,
  offset?: number,
) {
  const program = filters.program ?? "";
  const place = filters.place ?? "";
  const year = filters.year ?? "";
  const yearStart = year ? `${year}-01-01` : "";
  const yearEnd = year ? `${Number(year) + 1}-01-01` : "";
  const params: Record<string, unknown> = {
    program,
    place,
    year,
    yearStart,
    yearEnd,
  };
  if (limit !== undefined && offset !== undefined) {
    params.offset = offset;
    params.end = offset + limit;
  }
  return params;
}

export function getEventBySlug(slug: string) {
  const getEventBySlugQuery = defineQuery(
    `*[_type == "event" && slug.current == $slug][0]{
      ...,
      "program": program->{
        _id, title, slug, shortLabel, displayTitle, accentColor
      },
      featuredArtists[]{
        _key,
        artist->{ _id, name, slug },
        "image": coalesce(image, artist->image),
        "name": coalesce(name, artist->name),
        "bio": coalesce(bio, artist->bio)
      }
    }`,
  );

  return client.fetch(getEventBySlugQuery, { slug }, options);
}

export function getUpcomingEvents(limit: number = 10) {
  const now = new Date().toISOString();

  const getUpcomingEventsQuery = defineQuery(
    `*[
      _type == "event"
      && defined(slug.current)
      && count(dateTimes) > 0
      && dateTimes[-1].end >= $now
    ] | order(dateTimes[0].start asc) [0...$limit] {
      _id,
      title,
      "slug": slug.current,
      dateTimes,
      location,
      locationShort,
      timezoneLabel,
      "program": program->{
        _id, title, slug, shortLabel, displayTitle
      },
      heroImage {
        asset,
        hotspot,
        crop,
        alt
      }
    }`,
  );

  return client.fetch(getUpcomingEventsQuery, { now, limit }, options);
}

const EVENT_LIST_FRAGMENT = `{
  _id,
  title,
  "slug": slug.current,
  dateTimes,
  location,
  locationShort,
  timezoneLabel,
  description,
  links,
  "program": program->{
    _id, title, slug, shortLabel, displayTitle, accentColor
  },
  heroImage {
    asset,
    hotspot,
    crop,
    alt
  }
}`;

export async function getAllUpcomingEvents() {
  const getAllUpcomingEventsQuery = defineQuery(
    `*[
      _type == "event"
      && defined(slug.current)
      && count(dateTimes) > 0
      && dateTimes[-1].end >= $now
    ] | order(dateTimes[0].start asc)
      ${EVENT_LIST_FRAGMENT}`,
  );
  return client.fetch(
    getAllUpcomingEventsQuery,
    { now: new Date().toISOString() },
    options,
  );
}

export async function getPastEvents() {
  const getPastEventsQuery = defineQuery(
    `*[
      _type == "event"
      && defined(slug.current)
      && count(dateTimes) > 0
      && dateTimes[-1].end < $now
    ] | order(dateTimes[0].start desc)
      ${EVENT_LIST_FRAGMENT}`,
  );
  return client.fetch(
    getPastEventsQuery,
    { now: new Date().toISOString() },
    options,
  );
}

export type EventListItem = Awaited<
  ReturnType<typeof getAllUpcomingEvents>
>[number];

export async function getRefestPage(programSlug: string) {
  const getRefestPageQuery = defineQuery(
    `*[_type == "program" && slug.current == $programSlug][0]{
      ...,
      "currentFestival": currentFestival->{
        _id, title, year, "slug": slug.current, summary, locationSummary,
        dateLines,
        heroImage { asset, hotspot, crop, alt, credits },
        links[] { _key, label, shortLabel, url },
        locations[] { name, kind, dateLabel }
      },
      "archive": *[_type == "festival"
        && program._ref == ^._id
        && _id != ^.currentFestival._ref
      ] | order(year desc) {
        _id, title, year, "slug": slug.current, summary, locationSummary,
        dateLines,
        heroImage { asset, hotspot, crop, alt, credits },
        links[] { _key, label, shortLabel, url },
        locations[] { name, kind, dateLabel }
      }
    }`,
  );
  return client.fetch(getRefestPageQuery, { programSlug }, options);
}

export async function getFestivalBySlug(programSlug: string, slug: string) {
  const getFestivalBySlugQuery = defineQuery(
    `*[
      _type == "festival"
      && slug.current == $slug
      && program->slug.current == $programSlug
    ][0]{
      _id, title, year, "slug": slug.current, summary, about,
      startDate, endDate, locationSummary,
      heroImage { asset, hotspot, crop, alt, credits },
      logo { asset, hotspot, crop, alt, credits },
      links[] { _key, label, shortLabel, url },
      locations[] {
        _key, name, kind, colorVariant, dateLabel, venueName, address, details,
        links[] { _key, label, shortLabel, url },
        participatingArtists,
        schedule {
          days[] {
            _key, dateLabel,
            items[] { _key, time, description, links[] { _key, label, shortLabel, url } }
          }
        },
        featuredArtworks[] {
          _key, title, artist, description, link,
          image { asset, hotspot, crop, alt, credits }
        }
      },
      videos[] { _key, title, artist, url, thumbnail { asset, hotspot, crop, alt, credits } },
      partnerGroups[] { _key, title, names },
      "program": program->{ _id, title, "slug": slug.current, shortLabel, accentColor }
    }`,
  );
  return client.fetch(getFestivalBySlugQuery, { programSlug, slug }, options);
}

export type RefestPageData = NonNullable<
  Awaited<ReturnType<typeof getRefestPage>>
>;
export type FestivalArchiveItem = NonNullable<
  RefestPageData["archive"]
>[number];
export type FestivalTemplateData = NonNullable<
  Awaited<ReturnType<typeof getFestivalBySlug>>
>;
export type FestivalLocation = NonNullable<
  FestivalTemplateData["locations"]
>[number];
export type FestivalScheduleDay = NonNullable<
  NonNullable<FestivalLocation["schedule"]>["days"]
>[number];
export type FestivalArtwork = NonNullable<
  FestivalLocation["featuredArtworks"]
>[number];
export type FestivalVideo = NonNullable<FestivalTemplateData["videos"]>[number];

export async function getArticleBySlug(slug: string) {
  const getArticleBySlugQuery = defineQuery(
    `*[_type == "article" && slug.current == $slug][0]{
      _id,
      title,
      "slug": slug.current,
      publishDate,
      deck,
      byline,
      heroImage { asset, hotspot, crop, alt, credits },
      content[]{
        _key,
        _type,
        _type == "articleText" => { align, style, text },
        _type == "articleHeading" => { text },
        _type == "pullQuote" => { text, size },
        _type == "articleImage" => {
          layout,
          image { asset, hotspot, crop, alt, credits }
        },
        _type == "imagePair" => {
          image1 { asset, hotspot, crop, alt, credits },
          image2 { asset, hotspot, crop, alt, credits }
        },
        _type == "imageText" => {
          imagePosition,
          image { asset, hotspot, crop, alt, credits },
          text
        }
      },
      author {
        name,
        website,
        photo { asset, hotspot, crop, alt },
        bio,
        note
      },
      readMore[defined(@->slug.current)]->{
        _id,
        title,
        "slug": slug.current,
        publishDate,
        "authorName": author.name,
        heroImage { asset, hotspot, crop, alt }
      }
    }`,
  );

  return client.fetch(getArticleBySlugQuery, { slug }, options);
}
