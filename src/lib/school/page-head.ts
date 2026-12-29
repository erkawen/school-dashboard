import { SCHOOL_NAME } from "./data";

/** Browser title and share text for one page. */
export function pageHead(page: string, description: string) {
  const title = `${page} | ${SCHOOL_NAME}`;
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  };
}
