import { createFileRoute } from "@tanstack/react-router";
import { Compass } from "@/components/compass/Compass";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Compass: pick it, track it, don't quit too soon" },
      { name: "description", content: "Match one hair or skin product, see what each week should look like, and check in weekly. Concept prototype." },
      { property: "og:title", content: "Compass: pick it, track it, don't quit too soon" },
      { property: "og:description", content: "Match one product, know what to expect week by week, and check in weekly." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return <Compass />;
}
