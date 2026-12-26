const FLAG = "ROOT@KNU11{CHRITMAS_THATHA _VANDACHUU}";

function parseCookies(header = "") {
  return Object.fromEntries(
    header.split(";").filter(Boolean).map((item) => {
      const [key, ...value] = item.trim().split("=");
      return [key, value.join("=")];
    })
  );
}

function decodeSession(value) {
  try {
    return JSON.parse(Buffer.from(value, "base64").toString());
  } catch {
    return null;
  }
}

function html(content) {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Santa's HR Department</title>
  <style>
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      background: #102a43;
      color: white;
      font-family: Arial, sans-serif;
    }
    .card {
      width: min(90%, 600px);
      padding: 35px;
      text-align: center;
      background: #243b53;
      border: 3px solid #ef4444;
      border-radius: 18px;
      box-shadow: 0 0 25px #ef4444;
    }
    h1 { color: #fca5a5; }
    input, button {
      padding: 12px;
      margin: 8px;
      border: 0;
      border-radius: 8px;
    }
    button {
      background: #ef4444;
      color: white;
      cursor: pointer;
      font-weight: bold;
    }
    code { color: #fde68a; word-break: break-all; }
  </style>
</head>
<body>
  <div class="card">${content}</div>
</body>
</html>`;
}

module.exports = function handler(req, res) {
  const cookies = parseCookies(req.headers.cookie);
  const session = cookies.session ? decodeSession(cookies.session) : null;

  // If already Santa → show flag
  if (session && session.role === "santa") {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    return res.end(html(`
      <h1>Welcome, Santa!</h1>
      <p>Christmas control panel unlocked.</p>
      <p>Your secret flag is:</p>
      <code>${FLAG}</code>
    `));
  }

  // Login form (GET)
  if (req.method === "GET") {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    return res.end(html(`
      <h1>Santa's HR Department</h1>
      <p>North Pole employee login portal</p>
      <p>Only Santa can access the secret workshop.</p>

      <form method="POST" action="">
        <input name="username" placeholder="Elf username" required>
        <input name="password" type="password" placeholder="Password" required>
        <br>
        <button type="submit">Login</button>
      </form>

      <p>Current position: Junior Elf</p>
      ${session ? `<p>Your current role: <code>${session.role}</code></p>` : ""}
    `));
  }

  // Login attempt (POST) → always set "elf" role (vulnerable cookie)
  if (req.method === "POST") {
    const sessionData = {
      username: "elf",
      role: "elf"
    };

    const cookie = Buffer.from(JSON.stringify(sessionData)).toString("base64");

    res.writeHead(302, {
      Location: "/api",               // stay on the same page
      "Set-Cookie": `session=${cookie}; Path=/`
    });
    return res.end();
  }

  res.statusCode = 404;
  res.end("North Pole page not found");
};
