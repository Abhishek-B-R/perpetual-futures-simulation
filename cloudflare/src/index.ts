import { Container, getContainer } from "@cloudflare/containers";

const SECRETS = ["DATABASE_URL", "JWT_SECRET", "ADMIN_SECRET"] as const;

export class PerpsStack extends Container<Env> {
  defaultPort = 8080;
  sleepAfter = "15m";

  constructor(ctx: DurableObjectState<{}>, env: Env) {
    super(ctx, env);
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
