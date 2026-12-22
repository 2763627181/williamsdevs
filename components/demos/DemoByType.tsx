"use client";
import type { DemoCfg } from "@/lib/demos12";
import { demoIn } from "@/lib/demos12.en";
import BookDemo from "./BookDemo";
import { useLang } from "./kit";
import StoreDemo from "./StoreDemo";

export default function DemoByType({ cfg }: { cfg: DemoCfg }) {
  const c = demoIn(cfg, useLang());
  return c.type === "store" ? <StoreDemo key={c.slug + c.hours} cfg={c} /> : <BookDemo key={c.slug + c.hours} cfg={c} />;
}
