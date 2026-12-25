import { createAuthEndpoint } from "better-auth/api";
import { setSessionCookie } from "better-auth/cookies";
import { z } from "zod";

export const webSessionPlugin = {
  id: "sangue-doce-web-session",
  endpoints: {
    createVerifiedWebSession: createAuthEndpoint(
      {
        method: "POST",
        body: z.object({ userId: z.uuid(), rememberMe: z.boolean() }),
        metadata: { SERVER_ONLY: true },
      },
      async (ctx) => {
        const { userId, rememberMe } = ctx.body;
        const user = await ctx.context.internalAdapter.findUserById(userId);
        if (!user) return ctx.json({ ok: false }, { status: 401 });

        const session = await ctx.context.internalAdapter.createSession(userId, !rememberMe);
        await setSessionCookie(ctx, { session, user }, !rememberMe);

        return ctx.json({ ok: true });
      },
    ),
  },
};
