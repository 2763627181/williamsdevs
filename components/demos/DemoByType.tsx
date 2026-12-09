"use client";
import type { DemoCfg } from "@/lib/demos12";
import BookDemo from "./BookDemo";
import StoreDemo from "./StoreDemo";

export default function DemoByType({ cfg }: { cfg: DemoCfg }) {
  return cfg.type === "store" ? <StoreDemo cfg={cfg} /> : <BookDemo cfg={cfg} />;
}
