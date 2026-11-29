import { createFileRoute } from "@tanstack/react-router";
import { Compass } from "@/components/compass/Compass";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Compass: find the right product and give it time to work" },
      { name: "description", content: "Find one hair or skin product that suits you, see what each week is likely to look like and check in weekly. A concept prototype." },
      { property: "og:title", content: "Compass: find the right product and give it time to work" },
      { property: "og:description", content: "Find one product that suits you, know what to expect week by week and check in weekly." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return <Compass />;
}
