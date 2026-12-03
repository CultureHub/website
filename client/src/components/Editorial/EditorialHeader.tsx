import EditorialNav from "./EditorialNav";
import styles from "./editorial.module.css";
import type { EditorialMode } from "@/sanity/editorial-types";

export default function EditorialHeader({
  heading,
  mode,
}: {
  heading: string;
  mode: EditorialMode;
}) {
  return (
    <header
      className={`${styles.editorialHeader} ${mode === "watch" ? styles.watchHeader : ""}`}
    >
      <h1 className="font-milling text-[40px] font-bold leading-tight">
        {heading}
      </h1>
      <EditorialNav mode={mode} />
    </header>
  );
}
