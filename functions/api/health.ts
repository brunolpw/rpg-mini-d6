export const onRequestGet: PagesFunction<Env> = async () => {
  return new Response(
    JSON.stringify({
      ok: true,
      service: 'mini-d6',
      time: new Date().toISOString(),
    }),
    {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    }
  );
};
