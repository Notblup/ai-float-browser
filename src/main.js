const { app, BrowserWindow, Menu, Tray, globalShortcut, nativeImage, screen, shell } = require("electron");
const fs = require("fs");
const path = require("path");

const DEFAULT_BOUNDS = {
  width: 420,
  height: 720
};

const DESKTOP_CHROME_USER_AGENT = `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${process.versions.chrome} Safari/537.36`;

const PROVIDERS = {
  chatgpt: {
    label: "ChatGPT",
    url: "https://chatgpt.com"
  },
  claude: {
    label: "Claude",
    url: "https://claude.ai"
  },
  gemini: {
    label: "Gemini",
    url: "https://gemini.google.com"
  },
  perplexity: {
    label: "Perplexity",
    url: "https://www.perplexity.ai"
  }
};

const CHATGPT_FLOATING_LAYOUT_CSS = `
  html.ai-float-chatgpt,
  html.ai-float-chatgpt body {
    background: transparent !important;
  }

  html.ai-float-chatgpt body {
    overflow: hidden !important;
  }

  html.ai-float-chatgpt * {
    scrollbar-color: rgba(36, 35, 31, 0.22) transparent !important;
  }

  html.ai-float-chatgpt header,
  html.ai-float-chatgpt banner,
  html.ai-float-chatgpt [role="banner"],
  html.ai-float-chatgpt [aria-label="Sidebar"],
  html.ai-float-chatgpt [aria-label="Chat history"] {
    opacity: 0 !important;
    pointer-events: none !important;
    visibility: hidden !important;
  }

  html.ai-float-chatgpt [data-ai-float-sidebar-panel] {
    position: fixed !important;
    top: 12px !important;
    left: 12px !important;
    width: 48px !important;
    height: 48px !important;
    z-index: 2147482800 !important;
    border-radius: 999px !important;
    background: rgba(255, 255, 255, 0.9) !important;
    border: 1px solid rgba(37, 38, 43, 0.12) !important;
    box-shadow: 0 18px 42px rgba(25, 22, 16, 0.18), 0 4px 14px rgba(25, 22, 16, 0.1) !important;
    backdrop-filter: blur(18px) !important;
    pointer-events: none !important;
    overflow: hidden !important;
    transition: width 180ms ease, height 180ms ease, border-radius 180ms ease, background 180ms ease !important;
  }

  html.ai-float-chatgpt.ai-float-sidebar-open [data-ai-float-sidebar-panel] {
    width: min(312px, calc(100vw - 24px)) !important;
    height: calc(100vh - 24px) !important;
    border-radius: 28px !important;
    background: rgba(255, 255, 255, 0.94) !important;
    pointer-events: auto !important;
  }

  html.ai-float-chatgpt [data-ai-float-sidebar-toggle] {
    position: fixed !important;
    top: 12px !important;
    left: 12px !important;
    width: 48px !important;
    height: 48px !important;
    z-index: 2147483200 !important;
    display: grid !important;
    place-items: center !important;
    border: 0 !important;
    border-radius: 999px !important;
    background: transparent !important;
    color: #24231f !important;
    cursor: pointer !important;
  }

  html.ai-float-chatgpt [data-ai-float-sidebar-toggle] span,
  html.ai-float-chatgpt [data-ai-float-sidebar-toggle]::before,
  html.ai-float-chatgpt [data-ai-float-sidebar-toggle]::after {
    content: "" !important;
    display: block !important;
    grid-area: 1 / 1 !important;
    width: 18px !important;
    height: 2px !important;
    border-radius: 999px !important;
    background: currentColor !important;
    transition: transform 160ms ease, opacity 160ms ease !important;
  }

  html.ai-float-chatgpt [data-ai-float-sidebar-toggle]::before {
    transform: translateY(-6px) !important;
  }

  html.ai-float-chatgpt [data-ai-float-sidebar-toggle]::after {
    transform: translateY(6px) !important;
  }

  html.ai-float-chatgpt.ai-float-sidebar-open [data-ai-float-sidebar-toggle] span {
    opacity: 0 !important;
  }

  html.ai-float-chatgpt.ai-float-sidebar-open [data-ai-float-sidebar-toggle]::before {
    transform: rotate(45deg) !important;
  }

  html.ai-float-chatgpt.ai-float-sidebar-open [data-ai-float-sidebar-toggle]::after {
    transform: rotate(-45deg) !important;
  }

  html.ai-float-chatgpt [data-ai-float-sidebar-content] {
    position: absolute !important;
    inset: 58px 10px 12px !important;
    display: flex !important;
    flex-direction: column !important;
    gap: 8px !important;
    opacity: 0 !important;
    pointer-events: none !important;
    transition: opacity 130ms ease !important;
  }

  html.ai-float-chatgpt.ai-float-sidebar-open [data-ai-float-sidebar-content] {
    opacity: 1 !important;
    pointer-events: auto !important;
  }

  html.ai-float-chatgpt [data-ai-float-sidebar-title] {
    margin: 0 8px 4px !important;
    color: rgba(36, 35, 31, 0.62) !important;
    font: 600 11px/1.2 system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif !important;
    letter-spacing: 0 !important;
    text-transform: uppercase !important;
  }

  html.ai-float-chatgpt [data-ai-float-chat-list] {
    display: flex !important;
    flex: 1 !important;
    min-height: 0 !important;
    flex-direction: column !important;
    gap: 4px !important;
    overflow-y: auto !important;
    scrollbar-width: thin !important;
    padding: 0 2px 2px !important;
  }

  html.ai-float-chatgpt [data-ai-float-chat-item] {
    width: 100% !important;
    min-height: 36px !important;
    border: 0 !important;
    border-radius: 14px !important;
    background: transparent !important;
    color: #24231f !important;
    cursor: pointer !important;
    display: flex !important;
    align-items: center !important;
    gap: 8px !important;
    padding: 8px 10px !important;
    text-align: left !important;
    font: 500 13px/1.25 system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif !important;
  }

  html.ai-float-chatgpt [data-ai-float-chat-item]:hover {
    background: rgba(36, 35, 31, 0.08) !important;
  }

  html.ai-float-chatgpt [data-ai-float-chat-item="new"] {
    background: rgba(36, 35, 31, 0.1) !important;
    font-weight: 650 !important;
  }

  html.ai-float-chatgpt [data-ai-float-chat-item] span {
    min-width: 0 !important;
    overflow: hidden !important;
    text-overflow: ellipsis !important;
    white-space: nowrap !important;
  }

  html.ai-float-chatgpt [data-ai-float-chat-empty] {
    margin: 8px !important;
    color: rgba(36, 35, 31, 0.58) !important;
    font: 500 13px/1.35 system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif !important;
  }

  html.ai-float-chatgpt [data-ai-float-chat-status] {
    margin: 4px 8px 8px !important;
    color: rgba(36, 35, 31, 0.48) !important;
    font: 500 12px/1.35 system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif !important;
  }

  html.ai-float-chatgpt main#main {
    min-height: 100vh !important;
    background: transparent !important;
  }

  html.ai-float-chatgpt #thread,
  html.ai-float-chatgpt [data-ai-float-thread="true"] {
    height: 100vh !important;
    min-height: 100vh !important;
  }

  html.ai-float-chatgpt .composer-parent {
    min-height: 100vh !important;
    background: transparent !important;
    padding: 1rem 0 9.5rem !important;
    overflow-y: auto !important;
    scrollbar-width: thin !important;
  }

  html.ai-float-chatgpt main#main > *,
  html.ai-float-chatgpt #thread > *,
  html.ai-float-chatgpt .composer-parent > * {
    background: transparent !important;
  }

  html.ai-float-chatgpt [data-ai-float-composer="true"],
  html.ai-float-chatgpt form[class*="composer"] {
    position: fixed !important;
    left: 14px !important;
    right: 14px !important;
    bottom: 16px !important;
    z-index: 2147483000 !important;
    width: auto !important;
    max-width: none !important;
    margin: 0 !important;
    transform: none !important;
  }

  html.ai-float-chatgpt [data-ai-float-composer="true"] > div,
  html.ai-float-chatgpt form[class*="composer"] > div {
    border-radius: 26px !important;
    background: rgba(255, 255, 255, 0.92) !important;
    border: 1px solid rgba(37, 38, 43, 0.12) !important;
    box-shadow: 0 18px 42px rgba(25, 22, 16, 0.18), 0 4px 14px rgba(25, 22, 16, 0.1) !important;
    backdrop-filter: blur(18px) !important;
  }

  html.ai-float-chatgpt [data-ai-float-composer="true"] > div > div,
  html.ai-float-chatgpt form[class*="composer"] > div > div {
    border-radius: 24px !important;
  }

  html.ai-float-chatgpt h1 {
    opacity: 0 !important;
    pointer-events: none !important;
    visibility: hidden !important;
  }

  html.ai-float-chatgpt article,
  html.ai-float-chatgpt [data-message-author-role],
  html.ai-float-chatgpt [data-testid*="conversation-turn"],
  html.ai-float-chatgpt [data-testid*="message"] {
    max-width: calc(100% - 28px) !important;
    margin: 12px auto !important;
    border-radius: 24px !important;
    border: 1px solid rgba(37, 38, 43, 0.1) !important;
    background: rgba(255, 255, 255, 0.88) !important;
    box-shadow: 0 12px 32px rgba(25, 22, 16, 0.12) !important;
    overflow: hidden !important;
  }

  html.ai-float-chatgpt [data-message-author-role="assistant"] {
    padding: 14px 16px !important;
  }

  html.ai-float-chatgpt [data-message-author-role="user"] {
    max-width: calc(100% - 74px) !important;
    margin-right: 14px !important;
    margin-left: auto !important;
    background: #25272d !important;
    color: #fffaf1 !important;
    padding: 12px 14px !important;
  }

  html.ai-float-chatgpt [data-message-author-role="user"] * {
    color: inherit !important;
  }

  html.ai-float-chatgpt main#main > :not(#thread),
  html.ai-float-chatgpt #thread > :not(.composer-parent),
  html.ai-float-chatgpt .composer-parent > :not([data-ai-float-composer]):not(form):not(article):not([data-message-author-role]):not([data-testid*="conversation-turn"]):not([data-testid*="message"]) {
    background: transparent !important;
  }

  html.ai-float-chatgpt main#main a[href*="terms"],
  html.ai-float-chatgpt main#main a[href*="privacy"],
  html.ai-float-chatgpt main#main a[href*="help.openai.com"] {
    opacity: 0 !important;
    pointer-events: none !important;
    visibility: hidden !important;
  }

  html.ai-float-chatgpt [data-testid*="conversation-turn"] [data-message-author-role],
  html.ai-float-chatgpt article [data-message-author-role] {
    box-shadow: none !important;
    border: 0 !important;
  }

  html.ai-float-chatgpt [aria-label="Chat with ChatGPT"],
  html.ai-float-chatgpt textarea[placeholder],
  html.ai-float-chatgpt [contenteditable="true"] {
    caret-color: #24231f !important;
  }
`;

let mainWindow;
let tray;
let state;

function statePath() {
  return path.join(app.getPath("userData"), "state.json");
}

function loadState() {
  try {
    const rawState = fs.readFileSync(statePath(), "utf8");
    const parsedState = JSON.parse(rawState);
    const parsedBounds = parsedState.bounds || {};
    const bounds = Number.isFinite(parsedBounds.width) && Number.isFinite(parsedBounds.height)
      ? parsedBounds
      : DEFAULT_BOUNDS;

    return {
      provider: PROVIDERS[parsedState.provider] ? parsedState.provider : "chatgpt",
      alwaysOnTop: typeof parsedState.alwaysOnTop === "boolean" ? parsedState.alwaysOnTop : true,
      openAtLogin: typeof parsedState.openAtLogin === "boolean" ? parsedState.openAtLogin : false,
      floatingChatgptLayout: typeof parsedState.floatingChatgptLayout === "boolean"
        ? parsedState.floatingChatgptLayout
        : true,
      bounds
    };
  } catch {
    return {
      provider: "chatgpt",
      alwaysOnTop: true,
      openAtLogin: false,
      floatingChatgptLayout: true,
      bounds: DEFAULT_BOUNDS
    };
  }
}

function saveState() {
  if (!state) {
    return;
  }

  if (mainWindow && !mainWindow.isDestroyed()) {
    state.bounds = mainWindow.getBounds();
  }

  fs.mkdirSync(app.getPath("userData"), { recursive: true });
  fs.writeFileSync(statePath(), JSON.stringify(state, null, 2));
}

function boundsOverlap(first, second) {
  return first.x < second.x + second.width
    && first.x + first.width > second.x
    && first.y < second.y + second.height
    && first.y + first.height > second.y;
}

function visibleWindowBounds(bounds) {
  const normalizedBounds = {
    ...DEFAULT_BOUNDS,
    ...bounds,
    width: Math.max(320, bounds.width || DEFAULT_BOUNDS.width),
    height: Math.max(420, bounds.height || DEFAULT_BOUNDS.height)
  };

  const isVisible = screen.getAllDisplays().some((display) => (
    boundsOverlap(normalizedBounds, display.workArea)
  ));

  if (isVisible) {
    return normalizedBounds;
  }

  const workArea = screen.getPrimaryDisplay().workArea;

  return {
    width: DEFAULT_BOUNDS.width,
    height: DEFAULT_BOUNDS.height,
    x: Math.round(workArea.x + (workArea.width - DEFAULT_BOUNDS.width) / 2),
    y: Math.round(workArea.y + (workArea.height - DEFAULT_BOUNDS.height) / 2)
  };
}

function currentProvider() {
  return PROVIDERS[state.provider] || PROVIDERS.chatgpt;
}

function startupSettings() {
  const settings = {
    openAtLogin: state.openAtLogin,
    path: process.execPath
  };

  if (!app.isPackaged) {
    settings.args = [app.getAppPath()];
  }

  return settings;
}

function applyStartupSetting() {
  try {
    app.setLoginItemSettings(startupSettings());
  } catch {
    // Some environments do not allow editing login items; keep the app usable.
  }
}

function providerFromUrl(url) {
  try {
    const { hostname } = new URL(url);

    return Object.entries(PROVIDERS).find(([, provider]) => {
      const providerHostname = new URL(provider.url).hostname;
      return hostname === providerHostname || hostname.endsWith(`.${providerHostname}`);
    })?.[0] || "";
  } catch {
    return "";
  }
}

function syncProviderFromUrl(url) {
  const providerId = providerFromUrl(url);

  if (!providerId || providerId === state.provider) {
    return;
  }

  state.provider = providerId;
  saveState();

  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.setTitle(`AI Float Browser - ${currentProvider().label}`);
  }

  Menu.setApplicationMenu(createAppMenu());
  updateTrayMenu();
}

function providerSwitcherScript() {
  return `
    (() => {
      const providers = ${JSON.stringify(PROVIDERS)};
      const activeProviderId = ${JSON.stringify(state.provider)};
      const root = document.documentElement;
      const styleId = "ai-float-provider-switcher-style";
      const switcherId = "ai-float-provider-switcher";
      const css = \`
        html [data-ai-float-provider-switcher] {
          position: fixed !important;
          top: 12px !important;
          right: 12px !important;
          z-index: 2147483300 !important;
          display: flex !important;
          flex-direction: column !important;
          align-items: flex-end !important;
          gap: 8px !important;
          color: #202124 !important;
          font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif !important;
          pointer-events: none !important;
        }

        html [data-ai-float-provider-button],
        html [data-ai-float-provider-option] {
          border: 1px solid rgba(32, 33, 36, 0.14) !important;
          background: rgba(255, 255, 255, 0.92) !important;
          color: #202124 !important;
          box-shadow: 0 14px 34px rgba(24, 28, 33, 0.16), 0 4px 12px rgba(24, 28, 33, 0.08) !important;
          backdrop-filter: blur(18px) !important;
          cursor: pointer !important;
          font: 650 13px/1 system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif !important;
          letter-spacing: 0 !important;
          pointer-events: auto !important;
        }

        html [data-ai-float-provider-button] {
          width: 48px !important;
          height: 48px !important;
          border-radius: 999px !important;
          display: grid !important;
          place-items: center !important;
          padding: 0 !important;
        }

        html [data-ai-float-provider-menu] {
          display: none !important;
          min-width: 172px !important;
          padding: 6px !important;
          border-radius: 18px !important;
          background: rgba(255, 255, 255, 0.94) !important;
          border: 1px solid rgba(32, 33, 36, 0.12) !important;
          box-shadow: 0 18px 42px rgba(24, 28, 33, 0.18), 0 5px 16px rgba(24, 28, 33, 0.1) !important;
          backdrop-filter: blur(18px) !important;
          pointer-events: auto !important;
        }

        html.ai-float-provider-open [data-ai-float-provider-menu] {
          display: flex !important;
          flex-direction: column !important;
          gap: 4px !important;
        }

        html [data-ai-float-provider-option] {
          width: 100% !important;
          min-height: 38px !important;
          border-radius: 12px !important;
          box-shadow: none !important;
          display: flex !important;
          align-items: center !important;
          justify-content: space-between !important;
          gap: 12px !important;
          padding: 0 10px !important;
          text-align: left !important;
        }

        html [data-ai-float-provider-option]:hover,
        html [data-ai-float-provider-option][aria-current="true"] {
          background: rgba(32, 33, 36, 0.08) !important;
        }

        html [data-ai-float-provider-option] span {
          min-width: 0 !important;
          overflow: hidden !important;
          text-overflow: ellipsis !important;
          white-space: nowrap !important;
        }

        html [data-ai-float-provider-option] strong {
          width: 8px !important;
          height: 8px !important;
          border-radius: 999px !important;
          background: #0b57d0 !important;
          opacity: 0 !important;
          flex: 0 0 auto !important;
        }

        html [data-ai-float-provider-option][aria-current="true"] strong {
          opacity: 1 !important;
        }
      \`;

      let style = document.getElementById(styleId);
      if (!style) {
        style = document.createElement("style");
        style.id = styleId;
        document.head.appendChild(style);
      }
      style.textContent = css;

      let switcher = document.getElementById(switcherId);
      if (!switcher) {
        switcher = document.createElement("div");
        switcher.id = switcherId;
        switcher.setAttribute("data-ai-float-provider-switcher", "true");
        document.body.appendChild(switcher);
      }

      const activeProvider = providers[activeProviderId] || providers.chatgpt;
      const initials = (activeProvider.label || "?")
        .split(/\\s+/)
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

      switcher.replaceChildren();

      const button = document.createElement("button");
      button.type = "button";
      button.title = "Switch AI model";
      button.setAttribute("aria-label", "Switch AI model");
      button.setAttribute("aria-expanded", String(root.classList.contains("ai-float-provider-open")));
      button.setAttribute("data-ai-float-provider-button", "true");
      button.textContent = initials;

      const menu = document.createElement("div");
      menu.setAttribute("data-ai-float-provider-menu", "true");
      menu.setAttribute("role", "menu");

      for (const [id, provider] of Object.entries(providers)) {
        const option = document.createElement("button");
        option.type = "button";
        option.setAttribute("data-ai-float-provider-option", id);
        option.setAttribute("role", "menuitem");
        option.setAttribute("aria-current", String(id === activeProviderId));
        option.title = provider.label;

        const label = document.createElement("span");
        label.textContent = provider.label;

        const marker = document.createElement("strong");
        marker.setAttribute("aria-hidden", "true");

        option.append(label, marker);
        option.addEventListener("click", () => {
          root.classList.remove("ai-float-provider-open");

          if (id !== activeProviderId) {
            window.location.href = provider.url;
          }
        });

        menu.appendChild(option);
      }

      button.addEventListener("click", () => {
        const isOpen = root.classList.toggle("ai-float-provider-open");
        button.setAttribute("aria-expanded", String(isOpen));
      });

      if (window.__aiFloatProviderOutsideClick) {
        document.removeEventListener("click", window.__aiFloatProviderOutsideClick, true);
      }

      window.__aiFloatProviderOutsideClick = (event) => {
        if (!event.target.closest("#" + switcherId)) {
          root.classList.remove("ai-float-provider-open");
          button.setAttribute("aria-expanded", "false");
        }
      };

      document.addEventListener("click", window.__aiFloatProviderOutsideClick, true);

      switcher.append(button, menu);
    })();
  `;
}

function chatgptFloatingLayoutScript(enabled) {
  return `
    (() => {
      const enabled = ${enabled ? "true" : "false"};
      const styleId = "ai-float-chatgpt-layout";
      const css = ${JSON.stringify(CHATGPT_FLOATING_LAYOUT_CSS)};

      document.documentElement.classList.toggle("ai-float-chatgpt", enabled);

      let style = document.getElementById(styleId);
      if (enabled && !style) {
        style = document.createElement("style");
        style.id = styleId;
        style.textContent = css;
        document.head.appendChild(style);
      } else if (enabled && style) {
        style.textContent = css;
      } else if (!enabled && style) {
        style.remove();
      }

      const markLayoutTargets = () => {
        const textbox = document.querySelector('[aria-label="Chat with ChatGPT"], textarea[placeholder], [contenteditable="true"]');
        const composer = textbox ? textbox.closest("form") : document.querySelector('form[class*="composer"]');
        const thread = document.querySelector("#thread");

        if (composer) {
          composer.setAttribute("data-ai-float-composer", "true");
        }

        if (thread) {
          thread.setAttribute("data-ai-float-thread", "true");
        }
      };

      const ensureSidebarControl = () => {
        let panel = document.querySelector("[data-ai-float-sidebar-panel]");
        let button = document.querySelector("[data-ai-float-sidebar-toggle]");

        if (!enabled) {
          panel?.remove();
          button?.remove();
          document.documentElement.classList.remove("ai-float-sidebar-open");
          return;
        }

        if (!panel) {
          panel = document.createElement("div");
          panel.setAttribute("data-ai-float-sidebar-panel", "true");
          panel.innerHTML = [
            '<div data-ai-float-sidebar-content>',
            '  <div data-ai-float-sidebar-title>Chats</div>',
            '  <div data-ai-float-chat-list></div>',
            '</div>'
          ].join("");
          document.body.appendChild(panel);
        }

        if (!button) {
          button = document.createElement("button");
          button.type = "button";
          button.title = "Chats";
          button.setAttribute("aria-label", "Open chats");
          button.setAttribute("aria-expanded", "false");
          button.setAttribute("data-ai-float-sidebar-toggle", "true");

          const middleLine = document.createElement("span");
          button.appendChild(middleLine);

          button.addEventListener("click", () => {
            const isOpen = document.documentElement.classList.toggle("ai-float-sidebar-open");
            button.setAttribute("aria-expanded", String(isOpen));
            button.setAttribute("aria-label", isOpen ? "Close chats" : "Open chats");

            if (isOpen) {
              const openSidebarButton = Array.from(document.querySelectorAll("button")).find((candidate) => {
                const label = candidate.getAttribute("aria-label") || "";
                return /open sidebar/i.test(label);
              });

              openSidebarButton?.click();
              window.setTimeout(() => {
                markLayoutTargets();
                void syncSidebarContent();
              }, 120);
            }
          });

          document.body.appendChild(button);
        }
      };

      const textOf = (element) => (element?.innerText || element?.textContent || "")
        .replace(/\\s+/g, " ")
        .trim();

      const elementPath = (element) => {
        if (!element) {
          return "";
        }

        if (!element.dataset.aiFloatSourceId) {
          element.dataset.aiFloatSourceId = Math.random().toString(36).slice(2);
        }

        return element.dataset.aiFloatSourceId;
      };

      const sourceById = (id) => document.querySelector('[data-ai-float-source-id="' + CSS.escape(id) + '"]');

      const createChatItem = ({ label, type, sourceId, href }) => {
        const item = document.createElement("button");
        item.type = "button";
        item.setAttribute("data-ai-float-chat-item", type);
        item.title = label;

        const text = document.createElement("span");
        text.textContent = label;
        item.appendChild(text);

        item.addEventListener("click", () => {
          document.documentElement.classList.remove("ai-float-sidebar-open");

          const source = sourceById(sourceId);
          if (source) {
            source.click();
            return;
          }

          if (href) {
            window.location.href = href;
          }
        });

        return item;
      };

      const candidateConversationArrays = (data) => [
        data?.items,
        data?.conversations,
        data?.data,
        data?.data?.items,
        data?.data?.conversations,
        data?.payload?.items,
        data?.payload?.conversations
      ].filter(Array.isArray);

      const normalizeConversationItems = (data) => {
        const arrays = candidateConversationArrays(data);
        const conversations = arrays.flat();

        return conversations
          .filter((conversation) => conversation && (conversation.id || conversation.conversation_id || conversation.conversationId))
          .map((conversation) => {
            const id = conversation.id || conversation.conversation_id || conversation.conversationId;
            const label = conversation.title || conversation.name || conversation.label || "Untitled chat";

            return {
              label,
              type: "chat",
              sourceId: "",
              href: "/c/" + id
            };
          });
      };

      const chatgptAuthHeaders = async () => {
        try {
          const response = await fetch("/api/auth/session", {
            credentials: "include",
            headers: {
              accept: "application/json"
            }
          });

          if (!response.ok) {
            return {
              headers: {},
              status: "Session request: " + response.status
            };
          }

          const session = await response.json();
          const token = session?.accessToken || session?.access_token || session?.token;

          if (!token) {
            return {
              headers: {},
              status: "Session token unavailable"
            };
          }

          return {
            headers: {
              authorization: "Bearer " + token
            },
            status: ""
          };
        } catch {
          return {
            headers: {},
            status: "Session request failed"
          };
        }
      };

      const chatMetadataItems = async () => {
        const endpoints = [
          "/backend-api/conversations?offset=0&limit=100&order=updated",
          "/backend-api/conversations?offset=0&limit=100",
          "/backend-api/conversations?offset=0&limit=100&order=updated&is_archived=false",
          "/backend-api/conversations?limit=100"
        ];

        const result = {
          items: [],
          status: ""
        };

        const auth = await chatgptAuthHeaders();
        if (auth.status) {
          result.status = auth.status;
        }

        for (const endpoint of endpoints) {
          try {
            const response = await fetch(endpoint, {
              credentials: "include",
              headers: {
                accept: "application/json",
                ...auth.headers
              }
            });

            result.status = "Chat list request: " + response.status;

            if (!response.ok) {
              continue;
            }

            const data = await response.json();
            const items = normalizeConversationItems(data);

            if (items.length) {
              return {
                items,
                status: ""
              };
            }
          } catch (error) {
            result.status = "Chat list request failed";
          }
        }

        return result;
      };

      const renderSidebarItems = (list, items, status = "") => {
        list.replaceChildren();

        if (!items.length) {
          const empty = document.createElement("div");
          empty.setAttribute("data-ai-float-chat-empty", "true");
          empty.textContent = "No chats found yet. Try creating a new chat.";
          list.appendChild(empty);
          return;
        }

        for (const item of items.slice(0, 50)) {
          list.appendChild(createChatItem(item));
        }

        if (status && items.length === 1) {
          const statusElement = document.createElement("div");
          statusElement.setAttribute("data-ai-float-chat-status", "true");
          statusElement.textContent = status;
          list.appendChild(statusElement);
        }
      };

      const syncSidebarContent = async () => {
        if (!enabled) {
          return;
        }

        if (window.__aiFloatSyncingSidebar) {
          return;
        }

        const list = document.querySelector("[data-ai-float-chat-list]");
        if (!list) {
          return;
        }

        window.__aiFloatSyncingSidebar = true;

        try {
          const sidebar = document.querySelector('[aria-label="Sidebar"]');
          const history = document.querySelector('[aria-label="Chat history"]');
          const scope = history || sidebar || document;
          const items = [];

          const newChatSource = Array.from(document.querySelectorAll('a, button'))
            .filter((element) => !element.closest("[data-ai-float-sidebar-panel]"))
            .find((element) => /new chat/i.test(textOf(element)) || /new chat/i.test(element.getAttribute("aria-label") || ""));

          items.push({
            label: "New chat",
            type: "new",
            sourceId: newChatSource ? elementPath(newChatSource) : "",
            href: "/"
          });

          const seen = new Set();
          const chatLinks = Array.from(scope.querySelectorAll('a[href^="/c/"], a[href*="/c/"]'))
            .filter((element) => !element.closest("[data-ai-float-sidebar-panel]"));

          for (const link of chatLinks) {
            const label = textOf(link);
            const href = link.href || link.getAttribute("href") || "";

            if (!label || !href || seen.has(href)) {
              continue;
            }

            seen.add(href);
            items.push({
              label,
              type: "chat",
              sourceId: elementPath(link),
              href
            });
          }

          let metadataStatus = "";

          if (items.length <= 1) {
            const metadataResult = await chatMetadataItems();
            metadataStatus = metadataResult.status;

            for (const item of metadataResult.items) {
              if (!seen.has(item.href)) {
                seen.add(item.href);
                items.push(item);
              }
            }
          }

          renderSidebarItems(list, items, metadataStatus);
        } finally {
          window.__aiFloatSyncingSidebar = false;
        }
      };

      markLayoutTargets();
      ensureSidebarControl();
      void syncSidebarContent();

      if (enabled && !window.__aiFloatChatgptObserver) {
        window.__aiFloatChatgptObserver = new MutationObserver((mutations) => {
          const onlyFloatingPanelChanged = mutations.length > 0 && mutations.every((mutation) => {
            const target = mutation.target;
            return target instanceof Element && target.closest("[data-ai-float-sidebar-panel]");
          });

          if (onlyFloatingPanelChanged) {
            return;
          }

          markLayoutTargets();
          ensureSidebarControl();
          void syncSidebarContent();
        });
        window.__aiFloatChatgptObserver.observe(document.documentElement, {
          childList: true,
          subtree: true
        });
      } else if (!enabled && window.__aiFloatChatgptObserver) {
        window.__aiFloatChatgptObserver.disconnect();
        window.__aiFloatChatgptObserver = null;
      }
    })();
  `;
}

function applySitePresentation() {
  if (!mainWindow || mainWindow.isDestroyed()) {
    return;
  }

  const isChatgpt = state.provider === "chatgpt";
  const script = chatgptFloatingLayoutScript(isChatgpt && state.floatingChatgptLayout);

  mainWindow.webContents.executeJavaScript(script).catch(() => {
    // Some provider pages block early injection during navigation. The next load event retries it.
  });

  mainWindow.webContents.executeJavaScript(providerSwitcherScript()).catch(() => {
    // Some provider pages block early injection during navigation. The next load event retries it.
  });
}

function loadProviderUrl(url = currentProvider().url) {
  if (!mainWindow || mainWindow.isDestroyed()) {
    return;
  }

  mainWindow.webContents.setUserAgent(DESKTOP_CHROME_USER_AGENT);
  mainWindow.loadURL(url, {
    userAgent: DESKTOP_CHROME_USER_AGENT
  });
}

function openCurrentProviderExternally() {
  const url = mainWindow && !mainWindow.isDestroyed()
    ? mainWindow.webContents.getURL() || currentProvider().url
    : currentProvider().url;

  shell.openExternal(url).catch(() => {});
}

function authPopupOptions() {
  return {
    width: 520,
    height: 720,
    autoHideMenuBar: true,
    backgroundColor: "#f8fafc",
    webPreferences: {
      partition: "persist:ai-float-browser",
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true
    }
  };
}

function providerLoadErrorHtml(provider, errorDescription) {
  return `
    <!doctype html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>AI Float Browser</title>
        <style>
          html,
          body {
            min-height: 100%;
            margin: 0;
            background: #f8fafc;
            color: #202124;
            font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          }

          body {
            display: grid;
            place-items: center;
            padding: 24px;
            box-sizing: border-box;
          }

          main {
            width: min(100%, 320px);
          }

          h1 {
            margin: 0 0 10px;
            font-size: 18px;
            line-height: 1.2;
          }

          p {
            margin: 0 0 16px;
            color: rgba(32, 33, 36, 0.72);
            font-size: 13px;
            line-height: 1.45;
          }

          button {
            width: 100%;
            min-height: 40px;
            border: 0;
            border-radius: 12px;
            background: #202124;
            color: #fff;
            cursor: pointer;
            font: 650 13px/1 system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          }
        </style>
      </head>
      <body>
        <main>
          <h1>${provider.label} did not load</h1>
          <p>${errorDescription || "The page failed to load. Check your connection, then try again."}</p>
          <button type="button" onclick="location.href = ${JSON.stringify(provider.url)}">Try again</button>
        </main>
      </body>
    </html>
  `;
}

function showProviderLoadError(errorDescription) {
  if (!mainWindow || mainWindow.isDestroyed()) {
    return;
  }

  mainWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(
    providerLoadErrorHtml(currentProvider(), errorDescription)
  )}`);
  mainWindow.show();
  mainWindow.focus();
}

function createTrayIcon() {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
      <rect width="32" height="32" rx="7" fill="#202124"/>
      <path d="M9 10.5h14v8.8H9z" fill="#f8fafc"/>
      <path d="M12.3 23h7.4" stroke="#f8fafc" stroke-width="2" stroke-linecap="round"/>
      <path d="M13 14.7h6" stroke="#202124" stroke-width="1.8" stroke-linecap="round"/>
    </svg>
  `;
  const encodedSvg = encodeURIComponent(svg.replace(/\s+/g, " ").trim());

  return nativeImage.createFromDataURL(`data:image/svg+xml;charset=utf-8,${encodedSvg}`);
}

function updateTrayMenu() {
  if (!tray) {
    return;
  }

  const providerItems = Object.entries(PROVIDERS).map(([id, provider]) => ({
    label: provider.label,
    type: "radio",
    checked: state.provider === id,
    click: () => switchProvider(id)
  }));

  const menu = Menu.buildFromTemplate([
    {
      label: mainWindow && mainWindow.isVisible() ? "Hide" : "Show",
      click: toggleWindow
    },
    {
      label: "Always on Top",
      type: "checkbox",
      checked: state.alwaysOnTop,
      click: toggleAlwaysOnTop
    },
    {
      label: "Open on Startup",
      type: "checkbox",
      checked: state.openAtLogin,
      click: toggleOpenAtLogin
    },
    {
      label: "Open Current Page in Browser",
      click: openCurrentProviderExternally
    },
    {
      label: "Floating ChatGPT Layout",
      type: "checkbox",
      enabled: state.provider === "chatgpt",
      checked: state.floatingChatgptLayout,
      click: toggleFloatingChatgptLayout
    },
    { type: "separator" },
    ...providerItems,
    { type: "separator" },
    {
      label: "Quit",
      click: () => {
        saveState();
        app.quit();
      }
    }
  ]);

  tray.setContextMenu(menu);
  tray.setToolTip(`AI Float Browser - ${currentProvider().label}`);
}

function createAppMenu() {
  const providerSubmenu = Object.entries(PROVIDERS).map(([id, provider]) => ({
    label: provider.label,
    type: "radio",
    checked: state.provider === id,
    click: () => switchProvider(id)
  }));

  return Menu.buildFromTemplate([
    {
      label: "AI Float Browser",
      submenu: [
        {
          label: "Toggle Window",
          accelerator: "Alt+C",
          click: toggleWindow
        },
        {
          label: "Hide Window",
          accelerator: "Esc",
          click: hideWindow
        },
        {
          label: "Always on Top",
          type: "checkbox",
          checked: state.alwaysOnTop,
          click: toggleAlwaysOnTop
        },
        {
          label: "Open on Startup",
          type: "checkbox",
          checked: state.openAtLogin,
          click: toggleOpenAtLogin
        },
        {
          label: "Open Current Page in Browser",
          click: openCurrentProviderExternally
        },
        {
          label: "Floating ChatGPT Layout",
          type: "checkbox",
          enabled: state.provider === "chatgpt",
          checked: state.floatingChatgptLayout,
          click: toggleFloatingChatgptLayout
        },
        { type: "separator" },
        {
          label: "Provider",
          submenu: providerSubmenu
        },
        { type: "separator" },
        {
          label: "Quit",
          role: "quit"
        }
      ]
    },
    {
      label: "Edit",
      submenu: [
        { role: "undo" },
        { role: "redo" },
        { type: "separator" },
        { role: "cut" },
        { role: "copy" },
        { role: "paste" },
        { role: "selectAll" }
      ]
    },
    {
      label: "View",
      submenu: [
        { role: "reload" },
        { role: "forceReload" },
        { role: "toggleDevTools" },
        { type: "separator" },
        { role: "resetZoom" },
        { role: "zoomIn" },
        { role: "zoomOut" }
      ]
    }
  ]);
}

function createWindow() {
  mainWindow = new BrowserWindow({
    ...DEFAULT_BOUNDS,
    ...visibleWindowBounds(state.bounds || DEFAULT_BOUNDS),
    title: `AI Float Browser - ${currentProvider().label}`,
    alwaysOnTop: state.alwaysOnTop,
    autoHideMenuBar: true,
    backgroundColor: "#f8fafc",
    frame: false,
    hasShadow: false,
    show: false,
    transparent: false,
    webPreferences: {
      partition: "persist:ai-float-browser",
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true
    }
  });

  loadProviderUrl();

  mainWindow.once("ready-to-show", () => {
    mainWindow.show();
    mainWindow.focus();
  });

  mainWindow.on("close", (event) => {
    if (!app.isQuitting) {
      event.preventDefault();
      hideWindow();
    }
  });

  mainWindow.on("moved", saveState);
  mainWindow.on("resized", saveState);
  mainWindow.on("hide", updateTrayMenu);
  mainWindow.on("show", updateTrayMenu);

  mainWindow.webContents.setWindowOpenHandler(() => ({
    action: "allow",
    overrideBrowserWindowOptions: authPopupOptions()
  }));

  mainWindow.webContents.on("did-create-window", (childWindow) => {
    childWindow.webContents.setUserAgent(DESKTOP_CHROME_USER_AGENT);
  });

  mainWindow.webContents.on("did-finish-load", applySitePresentation);
  mainWindow.webContents.on("did-fail-load", (_event, errorCode, errorDescription, validatedUrl, isMainFrame) => {
    if (!isMainFrame || errorCode === -3 || validatedUrl.startsWith("data:")) {
      return;
    }

    showProviderLoadError(errorDescription);
  });
  mainWindow.webContents.on("did-navigate", (_event, url) => {
    syncProviderFromUrl(url);
    applySitePresentation();
  });
  mainWindow.webContents.on("did-navigate-in-page", (_event, url) => {
    syncProviderFromUrl(url);
    applySitePresentation();
  });

  mainWindow.webContents.on("before-input-event", (event, input) => {
    if (input.key === "Escape" && input.type === "keyDown") {
      event.preventDefault();
      hideWindow();
    }
  });
}

function switchProvider(providerId) {
  if (!PROVIDERS[providerId]) {
    return;
  }

  state.provider = providerId;
  saveState();

  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.setTitle(`AI Float Browser - ${currentProvider().label}`);
    loadProviderUrl();
  }

  Menu.setApplicationMenu(createAppMenu());
  updateTrayMenu();
}

function toggleFloatingChatgptLayout() {
  state.floatingChatgptLayout = !state.floatingChatgptLayout;

  applySitePresentation();
  saveState();
  Menu.setApplicationMenu(createAppMenu());
  updateTrayMenu();
}

function toggleAlwaysOnTop() {
  state.alwaysOnTop = !state.alwaysOnTop;

  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.setAlwaysOnTop(state.alwaysOnTop);
  }

  saveState();
  Menu.setApplicationMenu(createAppMenu());
  updateTrayMenu();
}

function toggleOpenAtLogin() {
  state.openAtLogin = !state.openAtLogin;

  applyStartupSetting();
  saveState();
  Menu.setApplicationMenu(createAppMenu());
  updateTrayMenu();
}

function showWindow() {
  if (!mainWindow || mainWindow.isDestroyed()) {
    createWindow();
    return;
  }

  mainWindow.show();
  mainWindow.focus();
}

function hideWindow() {
  if (mainWindow && !mainWindow.isDestroyed()) {
    saveState();
    mainWindow.hide();
  }
}

function toggleWindow() {
  if (mainWindow && mainWindow.isVisible()) {
    hideWindow();
  } else {
    showWindow();
  }
}

const gotLock = app.requestSingleInstanceLock();

if (!gotLock) {
  app.quit();
} else {
  app.on("second-instance", () => {
    showWindow();
  });

  app.whenReady().then(() => {
    state = loadState();
    applyStartupSetting();

    createWindow();
    tray = new Tray(createTrayIcon());
    tray.on("click", toggleWindow);

    Menu.setApplicationMenu(createAppMenu());
    updateTrayMenu();

    globalShortcut.register("Alt+C", toggleWindow);
  });
}

app.on("before-quit", () => {
  app.isQuitting = true;
  saveState();
});

app.on("will-quit", () => {
  globalShortcut.unregisterAll();
});

app.on("activate", () => {
  showWindow();
});
