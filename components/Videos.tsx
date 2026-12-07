"use client";
import { useEffect, useState } from "react";
import { useI18n } from "./I18n";
import { SectionHead } from "./ui";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_KEY;

/** Shows every video uploaded to the public "videos" bucket in Supabase Storage. Hidden while the bucket is empty. */
export default function Videos() {
  const { t } = useI18n();
  const [files, setFiles] = useState<string[]>([]);
  useEffect(() => {
    if (!URL || !KEY) return;
    fetch(`${URL}/storage/v1/object/list/videos`, {
      method: "POST",
      headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ prefix: "", limit: 12, sortBy: { column: "name", order: "asc" } }),
    })
      .then(r => (r.ok ? r.json() : []))
      .then((list: { name: string }[]) => setFiles(list.map(f => f.name).filter(n => /\.(mp4|webm|mov)$/i.test(n))))
      .catch(() => {});
  }, []);
  if (!files.length) return null;
  return (
    <section className="relative bg-white py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHead title={t.videos.title} />
        <div className="flex snap-x gap-5 overflow-x-auto pb-4">
          {files.map(f => (
            <div key={f} className="w-[240px] flex-none snap-start sm:w-[260px]">
              <video src={`${URL}/storage/v1/object/public/videos/${encodeURIComponent(f)}`} className="aspect-[9/16] w-full rounded-3xl border border-line bg-ink object-cover" controls playsInline preload="metadata" muted loop />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
