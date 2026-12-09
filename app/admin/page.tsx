import { redirect } from "next/navigation";
import { isLoggedIn, rpc, igAccount, type Lead, type IgReply, type BotStatus, type DmBot, type DmThread, type WebChat } from "@/lib/admin";
import { DM_COOLDOWN_DAYS, KEYWORDS, MAX_AGE_DAYS, PRIVATE_MESSAGE, PUBLIC_REPLIES, PUBLIC_THANKS, RESPOND_TO_ALL } from "@/lib/instagram";
import AdminApp from "./AdminApp";

export const dynamic = "force-dynamic";

async function safe<T>(p: Promise<T>, fallback: T): Promise<[T, boolean]> {
  try { return [await p, true]; } catch (e) { console.error("[admin]", e); return [fallback, false]; }
}

export default async function AdminPage() {
  if (!(await isLoggedIn())) redirect("/admin/login");

  const [[leads, leadsOk], [replies, repliesOk], [status], account, [threads, threadsOk], [dmBot], [chats, chatsOk], [priceGuide]] = await Promise.all([
    safe(rpc<Lead[]>("admin_leads"), []),
    safe(rpc<IgReply[]>("admin_ig_replies"), []),
    safe(rpc<BotStatus[]>("admin_bot_status"), []),
    igAccount(),
    safe(rpc<DmThread[]>("admin_ig_threads"), []),
    safe(rpc<DmBot[]>("admin_dm_bot"), []),
    safe(rpc<WebChat[]>("admin_chats"), []),
    safe(rpc<string | null>("admin_price_guide"), null),
  ]);

  return (
    <AdminApp
      leads={leads}
      replies={replies}
      bot={status[0] ?? null}
      account={account}
      threads={threads}
      dmBot={dmBot[0] ?? null}
      chats={chats}
      priceGuide={priceGuide}
      errors={{ leads: !leadsOk, replies: !repliesOk, threads: !threadsOk, chats: !chatsOk }}
      bots={{
        keywords: RESPOND_TO_ALL ? [] : KEYWORDS,
        dm: PRIVATE_MESSAGE,
        publicReplies: PUBLIC_REPLIES,
        thanks: PUBLIC_THANKS,
        dmDays: DM_COOLDOWN_DAYS,
        maxAgeDays: MAX_AGE_DAYS,
      }}
    />
  );
}
