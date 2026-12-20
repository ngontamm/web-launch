import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef } from "react";

import shareImage from "../assets/share-preview.jpg.asset.json";
import markup from "../invitation/markup.html?raw";
import { getRequestOrigin } from "../lib/origin.functions";

const TITLE = "Thiệp Mời Tốt Nghiệp • Đặng Tâm Nhã";
const DESCRIPTION =
  "Thiệp mời dự lễ tốt nghiệp Đặng Tâm Nhã ngày Chủ Nhật 27/12/2026 tại 227 Nguyễn Văn Cừ, Q.5, TP.HCM. Nhập mã mời để xem giờ hẹn riêng và sơ đồ trường.";

export const Route = createFileRoute("/")({
  loader: async () => ({ origin: await getRequestOrigin() }),
  head: ({ loaderData }) => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { name: "theme-color", content: "#465336" },
      { name: "color-scheme", content: "only light" },
      { property: "og:type", content: "website" },
      { property: "og:title", content: "Thiệp Mời Tốt Nghiệp • Đặng Tâm Nhã (27/12/2026)" },
      {
        property: "og:description",
        content:
          "Nhập mã mời để mở tấm thiệp, xem giờ hẹn riêng, lời nhắn và sơ đồ trường 227 Nguyễn Văn Cừ.",
      },
      { name: "twitter:card", content: "summary_large_image" },
      ...(loaderData
        ? [
            { property: "og:image", content: `${loaderData.origin}${shareImage.url}` },
            { property: "og:image:width", content: "1200" },
            { property: "og:image:height", content: "630" },
            { name: "twitter:image", content: `${loaderData.origin}${shareImage.url}` },
          ]
        : []),
    ],
  }),
  component: Index,
});

function Index() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    // The invitation is a ported vanilla script: run it once per mounted markup.
    if (!root || root.dataset["ready"]) return;
    root.dataset["ready"] = "1";
    void import("../invitation/invitation-script.js").then((m) => m.initInvitation());
  }, []);

  return (
    <div
      ref={rootRef}
      className="relative flex min-h-[100dvh] flex-col justify-between selection:bg-limepastel selection:text-ink"
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  );
}
