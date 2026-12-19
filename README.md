# OpenPrompt

Write what you want the way you'd say it. OpenPrompt turns it into a prompt the AI understands, formatted for the model you pick.

It works fully offline and costs nothing: the built-in engine runs on your computer and calls no paid API.

## Install

For Windows 10 and 11 (64-bit).

1. Download `OpenPrompt_<version>_x64-setup.exe` from the [latest release](https://github.com/nightforge-apps/openprompt/releases/latest).
2. Run it. It installs for your Windows user only, needs no administrator rights, and adds OpenPrompt to the Start menu and the desktop.
3. If Windows says **Windows protected your PC**, click **More info**, then **Run anyway**. Windows shows this for installers that aren't code-signed.

**Updates:** from 2.1.0 on, OpenPrompt checks GitHub for a new version when it starts and twice a day. When there is one, **Update available** appears at the bottom left: click **Update** and it downloads, checks the download's signature, installs and reopens. The check sends nothing about you or your prompts. Version 2.0.0 can't update itself, so install 2.1.0 once by hand.

To remove it, go to Settings → Apps → Installed apps → OpenPrompt → Uninstall. Your Recents and settings stay in `.openprompt` in your home folder until you delete that folder.

## What it does

- **Pick the AI you're writing for** in the **For** menu (Ctrl+K), with tabs for Chat, Coding agents, Image and Video. Each one gets the format it follows best:
  - **Chat assistants:** ChatGPT (Markdown sections), Claude (XML tags), Gemini (persona / task / context / format), plus Grok, DeepSeek, Perplexity, Copilot and local models.
  - **Coding agents:** Antigravity (implementation plan first, then browser verification and a walkthrough), Claude Code, Cursor, GitHub Copilot and Codex.
  - **Image models:** Midjourney (`--ar`, `--no`), ChatGPT Images, Nano Banana, Stable Diffusion (prompt, negative prompt and size), Flux and Ideogram.
  - **Video models:** Veo, Gemini Omni and Sora (scene, style, camera, lighting, audio, duration), Runway, Kling, Pika and Luma.
- **Pick the version** with the button next to the model, for example Claude Opus 5.5, Sonnet 5.5 or Haiku 5.5. The format stays the same within a family, but how much guidance helps changes:
  - **Top reasoning models** (Fable, Opus, GPT-6.3 Astra, Gemini 4 Carbon, DeepSeek V4 Pro, Grok 4.7) get a leaner prompt: the goal, context, limits and what a great result looks like. They plan on their own, and step-by-step instructions or a generic "You are an expert…" role make their answers worse, not better. A role you ask for ("act as a pirate") is always kept.
  - **Fast models** (Haiku, GPT-6 Luna, Gemini 4 Hydrogen, DeepSeek Flash, local models) get numbered steps and a closing checklist that repeats the key requirements, because small models lose track of instructions given early.
  - **Image and video versions** change details that matter for that version: Kling 4.5 and Pika H3 Flex make sound, so they get an Audio line; Ideogram 3.0 takes a real negative prompt.
  - The versions were checked against each provider's model list in December 2026. Midjourney, Sora and Luma have no version list because their current versions couldn't be confirmed.
- **Live highlights** show what it understood as you type: audience, tone, length, format, rules. Typos get a wavy underline and filler gets struck through.
- **Missing info** shows up as `[fill in: …]` placeholders and one-click chips that add the line for you.
- **Detail level:** Lean, Balanced or Thorough.
- **Reply to an AI:** when Claude, ChatGPT or an agent answers with questions, click **Reply** and paste its whole message (or paste it in the main box and click **Reply to it**). OpenPrompt lists the questions it asked. Type your answers, by number if you like (`1 b 2 yes`), plus anything else (`also use warm colors`), and you get a clear reply that answers each question. "Option B", "the second one" and similar become the option's name, and unanswered questions are marked. Tick **Include its message** to take the conversation to a new chat or a different AI.
- **Settings** (the gear at the bottom left, or Ctrl+,):
  - **General:** the interface language (English or ქართული; the prompts it writes stay in English), detail level, missing-info placeholders, "ask me questions first", starting a new prompt after copying, saving Recents (or not) and clearing them.
  - **Visual:** System, Light or Dark mode, an accent colour, text size (90–125%), the font of the finished prompt, reduced motion, and whether highlights and typo marks show while you type.
  - **About:** the version, automatic update checks and **Check now**, the GitHub page, and **Donate me**.
- **Recents**: every prompt you write is kept, with its model, version and any helper-AI result. They are saved in `.openprompt\state.json` in your home folder (with your settings), so they are the same however the app is opened.

## Optional: Helper AI (free, on your own computer)

Click **Helper AI** at the bottom left. A helper AI is a model you run yourself, like Gemma. It does two things:

- **Improve with Gemma** polishes the instant draft even further, replies included.
- **Georgian → English:** write your request in Georgian, and it's translated to English before OpenPrompt builds the prompt.

**Don't have one yet?** Both of these are free, and OpenPrompt finds them on its own when they run on the same computer:

- **LM Studio** (easiest): install it from [lmstudio.ai](https://lmstudio.ai), search for **Gemma** and download a size that fits your computer (4B needs about 8 GB of memory, 12B about 16 GB). Open its Developer tab and start the server. Then click **Helper AI** in OpenPrompt, leave the address empty and press **Connect**.
- **Ollama:** install it from [ollama.com](https://ollama.com), run `ollama pull gemma3`, then click **Helper AI** and press **Connect**.

Other ways to run one:

- **Ollama** on this computer is found automatically (`http://localhost:11434`).
- **LM Studio:** turn on the server, address `http://localhost:1234`.
- **LM Studio Bionic:** Settings → Local Model API → turn on Local API server (port 1235). It only accepts its own computer, so on another PC open Helper AI → **Other computer** → *The server only accepts its own computer (SSH tunnel)*, enter `name@<its IP>` and the port, and turn on Remote Login on that computer. OpenPrompt opens the tunnel itself and reopens it if it drops. For no password prompts, give it a key (`~/.ssh/openprompt_ed25519`, used automatically) and limit that key on the other computer to the tunnel: `restrict,port-forwarding,permitopen="localhost:1235" ssh-ed25519 …`.
- **Another computer at home, like a Mac mini:** on that computer run `launchctl setenv OLLAMA_HOST 0.0.0.0` and restart Ollama, then pick **Other computer** in the Helper AI window and enter `http://<its IP>:11434`.
- **BionicGPT, Open WebUI, LiteLLM** and other OpenAI-compatible servers: paste the full API address (ending in `/v1` or `/api`) and the API key it gives you.

**Two computers?** Set up both in the Helper AI window: pick **This computer** or **Other computer** at the top, and give the other one a name, like Mac. A switch then appears under Helper AI at the bottom left, and Ctrl+Shift+H does the same. OpenPrompt keeps to the computer you pick: if it's off, it tells you instead of using the other one. Until you pick, it uses this computer when its server is running and the other one when it isn't.

Your text goes only to the server you enter. Without one, everything stays on this computer.

## Shortcuts

| Keys | Action |
|---|---|
| Ctrl+Enter | Copy the prompt |
| Ctrl+Shift+Enter | Improve with the helper AI |
| Ctrl+Shift+H | Switch the helper AI between your two computers |
| Ctrl+K | Choose the model |
| Ctrl+N | New prompt |
| Ctrl+, | Settings |

## Support

OpenPrompt is free. If you'd like to support it, you can donate on [Kisa](https://www.kisa.ge/donate/zhg15pbjbz); the **Donate me** button in the app opens the same page.

## Build it yourself

OpenPrompt is a [Tauri](https://tauri.app) app: the interface is HTML and JavaScript shown by Windows' own WebView2 (the engine behind Edge), and a small Rust program handles the window, saving and the helper-AI connection. It doesn't bundle a browser of its own, so it is a small download.

You need Rust and Visual Studio Build Tools (the "Desktop development with C++" workload). Then:

```
pnpm install
pnpm tauri dev      # run it
pnpm tauri build    # make the installer, in src-tauri\target\release\bundle\nsis
```

## Publish a new version

1. Raise the version in `src-tauri/tauri.conf.json`, `package.json` and `src-tauri/Cargo.toml`, then commit and push.
2. Run `node scripts/release.mjs "What changed"`.

It builds the installer, signs it with the update key (`~/.tauri/openprompt-updater.key`, which stays on your computer and is never committed), writes `latest.json` and publishes both on GitHub. Installed copies find the new version from `latest.json`. Keep a backup of the key: without it you can't sign updates, and installed copies would have to be reinstalled by hand.

## Files

- `src-tauri/src/main.rs`: the window, its top bar buttons and the clipboard
- `src-tauri/src/store.rs`: saving settings and Recents to `.openprompt\state.json`
- `src-tauri/src/ai.rs`: the helper-AI connection (lists models, streams answers)
- `src-tauri/src/tunnel.rs`: the SSH tunnel to a helper AI on another computer
- `src-tauri/src/update.rs`: checking for, downloading and installing updates
- `scripts/release.mjs`: builds, signs and publishes a release
- `src/bridge.js`: connects the interface to the Rust side
- `src/models.js`: the model list, versions and per-model format rules
- `src/logos.js`: the brand logos, from [LobeHub Icons](https://github.com/lobehub/lobe-icons) (MIT). Each logo is a trademark of its owner, shown only to identify the product a prompt is for.
- `src/engine.js`: the offline rewrite engine
- `src/index.html`, `src/styles.css`, `src/renderer.js`: the interface
- `src/i18n.js`: the Georgian interface text
- `src/fonts/`: [FiraGO](https://github.com/bBoxType/FiraGO) by bBox Type, the Georgian interface font (unmodified, [SIL Open Font License 1.1](src/fonts/FiraGO-OFL.txt))

## License

MIT, see [LICENSE](LICENSE). The brand logos come from LobeHub Icons, also MIT: see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
