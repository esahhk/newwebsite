
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // GitHub Raw 音乐文件代理
    if (
      url.pathname.startsWith("/music/") &&
      /\.(m4a|wav)$/i.test(url.pathname)
    ) {
      const fileName = url.pathname.split("/").pop();

      // 防止路径注入
      if (!fileName || fileName === "." || fileName === "..") {
        return new Response("Bad Request", { status: 400 });
      }

      const rawUrl =
        `https://raw.githubusercontent.com/esahhk/newwebsite/main/music/${encodeURIComponent(fileName)}`;

      const headers = new Headers();

      // 支持音频范围请求和缓存验证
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
        responseHeaders.set(
          "Access-Control-Allow-Origin",
          "*"
        );

        return new Response(
          request.method === "HEAD" ? null : response.body,
          {
            status: response.status,
            statusText: response.statusText,
            headers: responseHeaders
          }
        );
      } catch {
        return new Response("Music upstream unavailable", {
          status: 502
        });
      }
    }

    // 其他静态资源正常交给 Cloudflare Assets
    return env.ASSETS.fetch(request);
  }
};
