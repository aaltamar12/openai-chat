import * as Sentry from "@sentry/node";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV ?? "development",
  tracesSampleRate: 0.1,
});

export function captureChatError(
  err: unknown,
  context: { model?: string; sessionId?: string; promptTokens?: number }
): void {
  Sentry.withScope((scope) => {
    if (context.model) scope.setTag("openai.model", context.model);
    if (context.sessionId) scope.setTag("chat.session_id", context.sessionId);
    if (context.promptTokens !== undefined)
      scope.setTag("openai.prompt_tokens", String(context.promptTokens));
    Sentry.captureException(err);
  });
}
