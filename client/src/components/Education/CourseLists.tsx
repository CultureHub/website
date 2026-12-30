import type { EducationData } from "@/sanity/education-data";

export function SplitList<T extends { _key: string }>({
  items,
  renderItem,
}: {
  items: T[];
  renderItem: (item: T) => React.ReactNode;
}) {
  const half = Math.ceil(items.length / 2);
  return (
    <div className="grid lg:grid-cols-2 lg:divide-x divide-black text-black">
      {[items.slice(0, half), items.slice(half)].map((column, i) => (
        <ul key={i}>
          {column.map((item) => (
            <li key={item._key}>{renderItem(item)}</li>
          ))}
        </ul>
      ))}
    </div>
  );
}

const teachers = "font-brook italic tracking-[-0.02em] text-2xl leading-tight";
const row =
  "flex flex-col gap-2 md:flex-row md:items-center md:justify-between min-h-[100px] py-4 md:pl-3 md:pr-6";

export function PastCourse({
  item,
}: {
  item: EducationData["coLab"]["pastCourses"][number];
}) {
  return (
    <div className={row}>
      <span className="font-brook text-xl shrink-0">{item.yearLabel}</span>
      <div className="md:text-right">
        <p className="font-bold text-2xl leading-tight">
          {item.href ? (
            <a className="underline" href={item.href}>
              {item.title}
            </a>
          ) : (
            item.title
          )}
        </p>
        <p className={`${teachers} mt-2`}>{item.teachers}</p>
      </div>
    </div>
  );
}

export function TelematicCourse({
  item,
}: {
  item: EducationData["seoulArts"]["telematicCourses"][number];
}) {
  return (
    <div className="grid md:grid-cols-[26%_1fr] items-center gap-y-3 pl-2.5 pr-6 py-6">
      <span className="font-brook text-xl uppercase leading-tight">
        {item.term} <span className="md:block">{item.years}</span>
      </span>
      <div className="text-2xl font-thin leading-tight flex flex-col gap-2.5 [&>p:last-child]:leading-[29px]">
        <p className="font-bold">{item.title}</p>
        <p>{item.cities}</p>
        {item.partner && <p>{item.partner}</p>}
        <p className={teachers}>{item.teachers}</p>
      </div>
    </div>
  );
}

type Listing = EducationData["higherEducation"]["courses"][number];
export function ListingRow({ item }: { item: Listing }) {
  return (
    <div className="md:pl-6 md:pr-2 py-4 min-h-[100px] text-2xl leading-tight text-black">
      <p className="font-bold">{item.title}</p>
      <p className="font-thin mt-2 tracking-[-0.02em]">{item.credit}</p>
    </div>
  );
}
export function ListTitle({ title }: { title: string }) {
  return (
    <h4 className="flex items-center bg-ch-midnite text-ch-lite font-brook uppercase text-2xl leading-tight py-4 px-6 min-h-[100px]">
      {title}
    </h4>
  );
}
export function CollegeList({
  title,
  items,
}: {
  title: string;
  items: Listing[];
}) {
  if (!items.length) return null;
  return (
    <div>
      <ListTitle title={title} />
      <ul>
        {items.map((item) => (
          <li key={item._key}>
            <ListingRow item={item} />
          </li>
        ))}
      </ul>
    </div>
  );
}
