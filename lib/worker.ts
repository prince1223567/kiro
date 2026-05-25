/**
 * Background worker: processes 1 queued email per minute.
 * Singleton — only one interval per Node process (survives Next.js HMR).
 */
import { processNext } from "./queue";

const INTERVAL_MS = Number(process.env.SEND_INTERVAL_MS || 60_000); // default 60s

declare global {
  // eslint-disable-next-line no-var
  var __mailblaster_worker: { started: boolean; timer: NodeJS.Timeout | null } | undefined;
}

function start() {
  if (globalThis.__mailblaster_worker?.started) return;
  globalThis.__mailblaster_worker = { started: true, timer: null };

  const tick = async () => {
    try {
      const r = await processNext();
      if ("sent" in r && r.sent) {
        console.log(`[worker] sent → ${(r as any).email}`);
      }
    } catch (e) {
      console.error("[worker] tick error:", e);
    }
  };

  // Fire one tick soon after boot, then every INTERVAL_MS
  setTimeout(tick, 5000);
  globalThis.__mailblaster_worker.timer = setInterval(tick, INTERVAL_MS);
  console.log(`[worker] started (interval=${INTERVAL_MS}ms)`);
}

start();

export const workerStatus = () => ({
  running: !!globalThis.__mailblaster_worker?.started,
  intervalMs: INTERVAL_MS,
});
