/**
 * Mock de ambiente NUI (FiveM) para rodar no navegador durante o dev.
 *
 * Fora do jogo não existe `GetParentResourceName`, o `fetch` para
 * `https://<resource>/<callback>` não resolve, e o client nunca dispara os
 * `SendNUIMessage`. Este módulo simula tudo isso. Todo o corpo fica atrás de
 * `import.meta.env.DEV && isBrowser()`, então em produção (`vite build`) vira
 * código morto e some do bundle, e dentro do CEF do FiveM não ativa.
 */
import isBrowser from "@utils/isBrowser";

if (import.meta.env.DEV && isBrowser()) {
  const THEME_URL = "https://atmusbr.github.io/theme.json";
  const BACKGROUND_URL = "https://atmusbr.github.io/background-blur.jpg";
  const FAVICON_URL = "https://atmusbr.github.io/favicon.png";

  // 1) Stub do resource name (usado por fetchNui/registerTheme).
  if (typeof window.GetParentResourceName !== "function") {
    window.GetParentResourceName = () => "party";
  }

  // Estado simulado das salas/membros.
  const MY_PASSPORT = 101;
  let nextId = 3;
  const rooms = [
    {
      Id: "1",
      Name: "Sala do Pessoal",
      Mode: "public",
      Members: 3,
      Creator: { Name: "João Silva", Passport: 102 },
    },
    {
      Id: "2",
      Name: "Privada VIP",
      Mode: "private",
      Members: 1,
      Creator: { Name: "Maria Santos", Passport: 103 },
    },
  ];
  const members = {
    1: [
      { Passport: 102, Name: "João Silva" },
      { Passport: 104, Name: "Pedro Costa" },
      { Passport: 105, Name: "Ana Pereira" },
    ],
    2: [{ Passport: 103, Name: "Maria Santos" }],
  };
  let myGroup = null;

  // 2) Intercepta as chamadas NUI (https://<resource>/<callback>).
  const realFetch = window.fetch.bind(window);
  let themeCache = null;

  const getTheme = async () => {
    if (themeCache) return themeCache;
    try {
      const res = await realFetch(THEME_URL);
      themeCache = await res.json();
    } catch (err) {
      console.warn("[mock] falha ao buscar theme.json, usando defaults", err);
      themeCache = {};
    }
    return themeCache;
  };

  const callbacks = {
    Theme: () => getTheme(),
    GetRooms: () => ({ Group: myGroup, Rooms: rooms }),
    GetMembers: (body) => members[body.Room] ?? [],
    EnterRoom: (body) => {
      const room = rooms.find((r) => r.Id === body.Room);
      if (!room) return false;
      if (room.Mode === "private" && body.Password !== "1234") return false;
      myGroup = room.Id;
      return true;
    },
    CreateRoom: (body) => {
      const id = String(nextId++);
      rooms.push({
        Id: id,
        Name: body.Name,
        Mode: body.Password ? "private" : "public",
        Members: 1,
        Creator: { Name: "Você", Passport: MY_PASSPORT },
      });
      members[id] = [{ Passport: MY_PASSPORT, Name: "Você" }];
      myGroup = id;
      return id;
    },
    KickMember: () => true,
    Close: (body) => {
      console.log("[mock] Close", body);
      return {};
    },
  };

  window.fetch = async (input, init) => {
    const url = typeof input === "string" ? input : (input?.url ?? "");
    const match = /^https?:\/\/(?:party|vrp|nui-fallback)\/(.+)$/.exec(url);
    if (!match) return realFetch(input, init);

    const method = match[1];
    let body = {};
    try {
      if (init?.body) body = JSON.parse(init.body);
    } catch {
      /* corpo não-JSON, ignora */
    }
    const handler = callbacks[method];
    const data = handler ? await handler(body) : {};
    return new Response(JSON.stringify(data ?? {}), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  };

  // 3) Favicon + fundo (simula a cena do jogo atrás da NUI transparente).
  const applyAssets = () => {
    let icon = document.querySelector("link[rel~='icon']");
    if (!icon) {
      icon = document.createElement("link");
      icon.rel = "icon";
      document.head.appendChild(icon);
    }
    icon.href = FAVICON_URL;

    const s = document.body.style;
    s.backgroundImage = `url("${BACKGROUND_URL}")`;
    s.backgroundSize = "cover";
    s.backgroundPosition = "center";
    s.backgroundRepeat = "no-repeat";
  };
  if (document.body) applyAssets();
  else document.addEventListener("DOMContentLoaded", applyAssets);

  // 4) Helpers para testar pelo console do navegador (window.nui).
  const send = (Action, Payload) =>
    window.postMessage({ Action, Payload }, "*");

  window.nui = {
    send,
    open: () =>
      send("Open", { Passport: MY_PASSPORT, Group: myGroup, Rooms: rooms }),
    close: () => send("Close"),
  };

  const seed = () => {
    window.nui.open();

    console.log(
      [
        "%c[mock] Helpers de teste (window.nui):",
        "  nui.open()                          // abre a NUI",
        "  nui.close()                         // fecha",
        "  nui.send('Open', { ... })           // evento customizado",
        "  Senha das salas privadas: 1234",
      ].join("\n"),
      "font-weight:bold",
    );
  };

  // Espera o mount/listeners (useNuiEvent registra no onMounted).
  setTimeout(seed, 50);
}
