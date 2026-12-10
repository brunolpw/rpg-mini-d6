import { clearSessionCookie, destroySession } from '../../_lib/auth';
import { assertSameOrigin, handle, json } from '../../_lib/http';

export const onRequestPost: PagesFunction<Env> = ({ request, env }) =>
  handle(async () => {
    assertSameOrigin(request, env);
    await destroySession(env, request);
    return json(
      { ok: true },
      { headers: { 'Set-Cookie': clearSessionCookie(request) } }
    );
  });
