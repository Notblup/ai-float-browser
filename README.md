# ai-float-browser

A tiny always-on-top browser that lets you open your favorite AI chat apps with a global shortcut.

Bring ChatGPT, Claude, Gemini, or Perplexity up with `Alt+C` without leaving your current workflow.

## What it does

- Opens a mobile-width frameless transparent overlay at `420x720`
- Loads ChatGPT by default
- Switches between ChatGPT, Claude, Gemini, and Perplexity
- Adds an in-window switcher button for changing AI providers from the frameless overlay
- Toggles always-on-top behavior
- Optionally opens automatically when you sign in
- Remembers window size and position
- Adds a tray icon with provider and window controls
- Uses a Chrome-like browser identity for provider login flows
- Hides the window with `Esc`
- Lets users log in normally through the official websites
- Applies an optional floating ChatGPT layout that separates the input composer and responses into rounded floating panels
- Adds a small expanding ChatGPT chat switcher button for creating or switching chats

## What it does not do

- No scraping
- No automation
- No OCR
- No AI context capture
- No custom ChatGPT client or unofficial API
- No password handling or storage by this app

## Floating ChatGPT layout

When ChatGPT is selected, the app can apply a local presentation layer to the official ChatGPT website. The normal page chrome is hidden, the Electron window is frameless and transparent, the message composer becomes a floating rounded input panel, and conversation turns are styled as separate rounded response panels.

The small circle in the top-left opens ChatGPT's own chat sidebar as a rounded floating panel, so new-chat and chat-switching actions still happen on the official website.

This is only visual styling inside the Electron browser window. The app does not read, scrape, submit, or store your messages.

## Open-source boundary

This project is a general-purpose floating browser window for AI web apps. It is not affiliated with OpenAI, Anthropic, Google, or Perplexity. Users log in directly through the official websites.

## Development

Install dependencies:

```bash
npm install
```

Run the app:

```bash
npm start
```

Build the Windows portable exe:

```bash
npm run dist:portable
```

Build the Windows installer:

```bash
npm run dist
```

Build the macOS zip on a Mac:

```bash
npm run dist:mac
```

macOS builds must be created on macOS. This repo includes a GitHub Actions workflow that can build both Windows and macOS artifacts when run on GitHub.

## Shortcut

`Alt+C` opens or hides the floating browser.

## License

MIT
