
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (
      url.pathname.startsWith("/music/") &&
      /\.(m4a|wav)$/i.test(url.pathname)
    ) {
      const fileName = url.pathname.split("/").pop();

      if (!fileName || fileName.includes("..")) {
        return new Response("Bad Request", { status: 400 });
      }

      const rawUrl =
        `https://raw.githubusercontent.com/esahhk/newwebsite/main/music/${encodeURIComponent(fileName)}`;

      const headers = new Headers();

      for (const name of [
        "Range",
        "If-Range",
        "If-None-Match",
        "If-Modified-Since"
      ]) {
        const value = request.headers.get(name);
        if (value) headers.set(name, value);
      }

      try {
        const response = await fetch(rawUrl, {
          method: request.method,
          headers,
          redirect: "follow"
        });

        const responseHeaders = new Headers(response.headers);
        responseHeaders.set("Access-Control-Allow-Origin", "*");

        return new Response(
          request.method === "HEAD" ? null : response.body,
          {
            status: response.status,
            headers: responseHeaders
          }
        );
      } catch {
        return new Response("Music upstream unavailable", {
          status: 502
        });
      }
    }

    return env.ASSETS.fetch(request);
  }
};
