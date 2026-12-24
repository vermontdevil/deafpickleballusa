const CMS_ORIGIN = "https://deaf-pickleball-usa.andyfoster.workers.dev";
const OAUTH_STATE_COOKIE = "dpusa_oauth_state";
const CMS_AUTH_SCOPES = new Set(["repo", "public_repo"]);
const OAUTH_SCOPE = "repo user";

function randomHex(byteCount) {
  const bytes = crypto.getRandomValues(new Uint8Array(byteCount));
  return Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
}

function jsonResponse(message, status) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: {
      "Cache-Control": "no-store",
      "Content-Type": "application/json; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

function popupResponse(result, status = 200) {
  const nonce = randomHex(16);
  const message = result.success
    ? `authorization:github:success:${JSON.stringify({
        token: result.token,
        provider: "github",
      })}`
    : `authorization:github:error:${JSON.stringify({ message: result.message })}`;
  const messageLiteral = JSON.stringify(message)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
  const originLiteral = JSON.stringify(CMS_ORIGIN);

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>GitHub sign-in</title>
  </head>
  <body>
    <p id="status">Finishing GitHub sign-in…</p>
    <script nonce="${nonce}">
      (() => {
        const targetOrigin = ${originLiteral};
        const message = ${messageLiteral};
        const parent = window.opener;
        const status = document.getElementById("status");
        if (!parent) {
          status.textContent = "This window could not connect to the CMS. Close it and try again.";
          return;
        }

        let completed = false;
        const finish = (event) => {
          if (
            event.origin !== targetOrigin ||
            event.source !== parent ||
            event.data !== "authorizing:github"
          ) return;

          completed = true;
          window.removeEventListener("message", finish);
          parent.postMessage(message, targetOrigin);
          status.textContent = "Sign-in finished. This window will close.";
          window.setTimeout(() => window.close(), 150);
        };

        window.addEventListener("message", finish);
        parent.postMessage("authorizing:github", targetOrigin);
        window.setTimeout(() => {
          if (!completed) {
            window.removeEventListener("message", finish);
            status.textContent = "The CMS did not respond. Close this window and try again.";
          }
        }, 10000);
      })();
    </script>
  </body>
</html>`;

  return new Response(html, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "Content-Security-Policy": `default-src 'none'; script-src 'nonce-${nonce}'; base-uri 'none'; frame-ancestors 'none'`,
      "Content-Type": "text/html; charset=utf-8",
      "Referrer-Policy": "no-referrer",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

function readCookie(request, name) {
  const cookieHeader = request.headers.get("Cookie");
  if (!cookieHeader) return null;

  for (const cookie of cookieHeader.split(";")) {
    const [key, ...valueParts] = cookie.trim().split("=");
    if (key === name) return valueParts.join("=");
  }

  return null;
}

function secureStateMatch(expected, actual) {
  if (expected.length !== actual.length) return false;
  let difference = 0;
  for (let index = 0; index < expected.length; index += 1) {
    difference |= expected.charCodeAt(index) ^ actual.charCodeAt(index);
  }
  return difference === 0;
}

function addClearedStateCookie(response) {
  response.headers.append(
    "Set-Cookie",
    `${OAUTH_STATE_COOKIE}=; HttpOnly; Secure; SameSite=Lax; Path=/api/callback; Max-Age=0`,
  );
  return response;
}

async function beginGitHubAuth(request, env) {
  if (request.method !== "GET") {
    return jsonResponse("Method not allowed.", 405);
  }

  const url = new URL(request.url);
  if (
    url.searchParams.get("provider") !== "github" ||
    url.searchParams.get("site_id") !== url.host ||
    !CMS_AUTH_SCOPES.has(url.searchParams.get("scope"))
  ) {
    return popupResponse({ success: false, message: "This CMS sign-in request is not valid." }, 400);
  }

  if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) {
    return popupResponse(
      { success: false, message: "GitHub sign-in has not been configured on the Worker yet." },
      503,
    );
  }

  const state = randomHex(32);
  const authorizeUrl = new URL("https://github.com/login/oauth/authorize");
  authorizeUrl.searchParams.set("client_id", env.GITHUB_CLIENT_ID);
  authorizeUrl.searchParams.set("redirect_uri", `${url.origin}/api/callback`);
  authorizeUrl.searchParams.set("scope", OAUTH_SCOPE);
  authorizeUrl.searchParams.set("state", state);

  return new Response(null, {
    status: 302,
    headers: {
      "Cache-Control": "no-store",
      Location: authorizeUrl.toString(),
      "Referrer-Policy": "no-referrer",
      "Set-Cookie": `${OAUTH_STATE_COOKIE}=${state}; HttpOnly; Secure; SameSite=Lax; Path=/api/callback; Max-Age=600`,
    },
  });
}

async function completeGitHubAuth(request, env) {
  if (request.method !== "GET") {
    return jsonResponse("Method not allowed.", 405);
  }

  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const savedState = readCookie(request, OAUTH_STATE_COOKIE);

  if (!state || !savedState || !secureStateMatch(savedState, state)) {
    return addClearedStateCookie(
      popupResponse({ success: false, message: "GitHub sign-in could not be verified. Try again." }, 400),
    );
  }

  if (url.searchParams.has("error")) {
    return addClearedStateCookie(
      popupResponse({ success: false, message: "GitHub sign-in was cancelled or denied." }, 400),
    );
  }

  if (!code || !env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) {
    return addClearedStateCookie(
      popupResponse(
        { success: false, message: "GitHub sign-in could not be completed. Check the Worker setup and try again." },
        503,
      ),
    );
  }

  let accessToken;
  try {
    const callbackUrl = `${url.origin}/api/callback`;
    const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        client_id: env.GITHUB_CLIENT_ID,
        client_secret: env.GITHUB_CLIENT_SECRET,
        code,
        redirect_uri: callbackUrl,
      }),
    });
    const tokenData = await tokenResponse.json();
    if (
      tokenResponse.ok &&
      tokenData &&
      typeof tokenData.access_token === "string" &&
      tokenData.access_token.length > 10
    ) {
      accessToken = tokenData.access_token;
    }
  } catch {
    // Keep provider failures and secrets out of the response.
  }

  if (!accessToken) {
    return addClearedStateCookie(
      popupResponse({ success: false, message: "GitHub could not complete sign-in. Try again." }, 502),
    );
  }

  return addClearedStateCookie(popupResponse({ success: true, token: accessToken }));
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.origin !== CMS_ORIGIN) {
      return new Response("Not found.", { status: 404 });
    }

    if (url.pathname === "/api/auth") {
      return beginGitHubAuth(request, env);
    }

    if (url.pathname === "/api/callback") {
      return completeGitHubAuth(request, env);
    }

    return env.ASSETS.fetch(request);
  },
};
