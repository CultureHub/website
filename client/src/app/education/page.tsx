import { notFound } from "next/navigation";
import { getEducationPage } from "@/sanity/education-data";
import { EducationHeader } from "@/components/Education/EducationHeader";
import { CoLab } from "@/components/Education/CoLab";
import { SeoulArts } from "@/components/Education/SeoulArts";
import { HigherEducation } from "@/components/Education/HigherEducation";

export default async function EducationPage() {
  const page = await getEducationPage();
  if (!page) notFound();
  return (
    <main className="font-milling [&>section]:scroll-mt-[61px] lg:[&>section]:scroll-mt-[137px]">
      <EducationHeader
        heading={page.heading}
        introText={page.introText}
        links={[
          { id: "colab", label: page.coLab.title },
          { id: "seoularts", label: page.seoulArts.title },
          { id: "higher-education", label: page.higherEducation.title },
        ].filter(({ label }) => label?.trim())}
      />
      {page.coLab.title?.trim() && (
        <CoLab data={page.coLab} courses={page.upcomingCourses} />
      )}
      {page.seoulArts.title?.trim() && <SeoulArts data={page.seoulArts} />}
      {page.higherEducation.title?.trim() && (
        <HigherEducation data={page.higherEducation} />
      )}
    </main>
  );
}
