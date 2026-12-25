import { Container, getContainer } from "@cloudflare/containers";

const SECRETS = ["DATABASE_URL", "JWT_SECRET", "ADMIN_SECRET"] as const;

export class PerpsStack extends Container<Env> {
  defaultPort = 8080;
  sleepAfter = "15m";
  // 0, not now: the DO object gets recycled while the container runs, and a reset clock never expires.
  private lastRequest = 0;

  override fetch(req: Request) {
    this.lastRequest = Date.now();
    return super.fetch(req);
  }

  constructor(ctx: DurableObjectState<{}>, env: Env) {
    super(ctx, env);
    // @cloudflare/containers 0.3.7 never sleeps while a WebSocket/stream counts as in flight, and a leaked
    // one kept this 4 GiB instance up 24/7 (Dec 2026 bill). Sleep after 15m with no HTTP request instead.
    // isActivityExpired is private in the library's types, hence the cast.
    (this as any).isActivityExpired = () => Date.now() - this.lastRequest > 15 * 60_000;
    const vars: Record<string, string> = {};
    for (const k of SECRETS) {
      const v = (env as unknown as Record<string, unknown>)[k];
      if (typeof v === "string" && v) vars[k] = v;
    }
    this.envVars = vars;
  }
}

export default {
  fetch: (req: Request, env: Env) => getContainer(env.PERPS).fetch(req),
};
