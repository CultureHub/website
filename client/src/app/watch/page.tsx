import type { Metadata } from "next";
import { getWatchData } from "@/sanity/editorial-data";
import EditorialHeader from "@/components/Editorial/EditorialHeader";
import WatchExplorer from "@/components/Editorial/WatchExplorer";
import styles from "@/components/Editorial/watch.module.css";

export const metadata: Metadata = {
  title: "Watch | CultureHub",
  description: "Performances, conversations, and videos from CultureHub.",
};
export default async function WatchPage() {
  const data = await getWatchData();
  return (
    <main className={styles.page}>
      <EditorialHeader heading={data.heading} mode="watch" />
      <WatchExplorer videos={data.videos} />
    </main>
  );
}
