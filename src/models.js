/*
 * OpenPrompt model catalog: every AI the app can write prompts for, with its current versions.
 *
 * Versions were checked against each provider's own model list on 2026-12-17:
 *   OpenAI developers.openai.com/api/docs/models · Google aistudio.google.com/docs/models
 *   xAI docs.grok.com/docs/models · DeepSeek api-docs.deepseek.com · Anthropic's Claude model list
 *   Black Forest Labs docs.bfl.ai · Ideogram docs.ideogram.ai · Stability AI stability.ai
 *   Runway docs.dev.runwayml.com · Kling kling.ai · Pika pika.art
 * Midjourney, Sora and Luma are left without a version list: their current versions could not be confirmed.
 *
 * tier says how to prompt a version:
 *   frontier  top reasoning models: goal, context, limits and success criteria; no step-by-step hand-holding
 *   balanced  the default
 *   fast      small, fast models: explicit numbered steps and a closing checklist
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./logos.js'));
  else root.OpenPromptModels = factory(root.OpenPromptLogos || {});
})(typeof self !== 'undefined' ? self : this, function (LOGOS) {
  'use strict';

  const GROUPS = [
    { id: 'chat', name: 'Chat assistants' },
    { id: 'agent', name: 'Coding agents' },
    { id: 'image', name: 'Image models' },
    { id: 'video', name: 'Video models' },
  ];

  // name: full name; short: what the version button shows next to the product; note: one line in the menu.
  const v = (id, name, short, note, tier, set) => ({ id, name, short, note, tier: tier || 'balanced', set: set || null });

  const CLAUDE = [
    v('claude-fable-5-2', 'Claude Fable 5.2', 'Fable 5.2', 'Most capable, for the hardest work', 'frontier'),
    v('claude-opus-5-5', 'Claude Opus 5.5', 'Opus 5.5', 'Smartest for everyday complex work', 'frontier'),
    v('claude-sonnet-5-5', 'Claude Sonnet 5.5', 'Sonnet 5.5', 'Fast and capable', 'balanced'),
    v('claude-haiku-5-5', 'Claude Haiku 5.5', 'Haiku 5.5', 'Fastest, for simple tasks', 'fast'),
  ];

  const MODELS = [
    // chat assistants
    { id: 'chatgpt', name: 'ChatGPT', maker: 'OpenAI', group: 'chat', style: 'markdown', logo: 'openai', def: 'gpt-6.3-astra', versions: [
      v('gpt-6.3-astra', 'GPT-6.3 Astra', 'GPT-6.3 Astra', 'Most capable, reasons before answering', 'frontier'),
      v('gpt-6.2-sol', 'GPT-6.2 Sol', 'GPT-6.2 Sol', 'Balance of smarts and speed', 'balanced'),
      v('gpt-6-luna', 'GPT-6 Luna', 'GPT-6 Luna', 'Fastest, for simple tasks', 'fast'),
    ] },
    { id: 'claude', name: 'Claude', maker: 'Anthropic', group: 'chat', style: 'xml', logo: 'claude', def: 'claude-opus-5-5', versions: CLAUDE },
    { id: 'gemini', name: 'Gemini', maker: 'Google', group: 'chat', style: 'ptcf', logo: 'gemini', def: 'gemini-4-carbon', versions: [
      v('gemini-4-carbon', 'Gemini 4 Carbon', '4 Carbon', 'Strongest reasoning', 'frontier'),
      v('gemini-4-neon', 'Gemini 4 Neon', '4 Neon', 'Frontier smarts, faster', 'balanced'),
      v('gemini-4-hydrogen', 'Gemini 4 Hydrogen', '4 Hydrogen', 'Fastest, for everyday tasks', 'fast'),
    ] },
    { id: 'grok', name: 'Grok', maker: 'xAI', group: 'chat', style: 'markdown', logo: 'grok', versions: [
      v('grok-4.7', 'Grok 4.7', '4.7', 'Most capable', 'frontier'),
    ] },
    { id: 'deepseek', name: 'DeepSeek', maker: 'DeepSeek', group: 'chat', style: 'markdown', logo: 'deepseek', def: 'deepseek-v4-pro', versions: [
      v('deepseek-v4-pro', 'DeepSeek V4 Pro', 'V4 Pro', 'Most capable, thinks first', 'frontier'),
      v('deepseek-flash', 'DeepSeek V4.1 Flash', 'V4.1 Flash', 'Fast and cheap', 'fast'),
    ] },
    { id: 'perplexity', name: 'Perplexity', maker: 'Perplexity', group: 'chat', style: 'markdown', logo: 'perplexity', extra: ['Cite a source for every factual claim.'] },
    { id: 'copilot', name: 'Copilot', maker: 'Microsoft', group: 'chat', style: 'markdown', logo: 'copilot' },
    { id: 'local', name: 'Local model', maker: 'Llama, Gemma, Qwen', group: 'chat', style: 'markdown', tier: 'fast' },

    // coding agents
    { id: 'antigravity', name: 'Antigravity', maker: 'Google', group: 'agent', style: 'agent', agent: 'antigravity', logo: 'antigravity', tier: 'frontier' },
    { id: 'claude-code', name: 'Claude Code', maker: 'Anthropic', group: 'agent', style: 'agent-xml', agent: 'claude-code', logo: 'claudecode', def: 'claude-opus-5-5', versions: CLAUDE },
    { id: 'cursor', name: 'Cursor', maker: 'Anysphere', group: 'agent', style: 'agent', agent: 'cursor', logo: 'cursor' },
    { id: 'copilot-gh', name: 'GitHub Copilot', maker: 'GitHub', group: 'agent', style: 'agent', agent: 'copilot', logo: 'githubcopilot' },
    { id: 'codex', name: 'Codex', maker: 'OpenAI', group: 'agent', style: 'agent', agent: 'codex', logo: 'codex', tier: 'frontier' },

    // image models
    { id: 'midjourney', name: 'Midjourney', maker: 'Midjourney', group: 'image', style: 'image', dialect: 'mj', logo: 'midjourney' },
    { id: 'gpt-image', name: 'ChatGPT Images', maker: 'OpenAI', group: 'image', style: 'image', dialect: 'natural', logo: 'openai', versions: [
      v('gpt-image-2.6-sunburst', 'GPT Image 2.6 Sunburst', 'Sunburst', 'Detailed visual work'),
      v('gpt-image-2.6-flare', 'GPT Image 2.6 Flare', 'Flare', 'Fast iteration'),
    ] },
    { id: 'imagen', name: 'Nano Banana', maker: 'Google', group: 'image', style: 'image', dialect: 'imagen', logo: 'nanobanana', versions: [
      v('gemini-nano-banana-3', 'Nano Banana 3', '3', 'Newest, up to 8K'),
      v('gemini-3-pro-image', 'Nano Banana Pro', 'Pro', 'Detailed, up to 4K'),
      v('gemini-nano-banana-2.1', 'Nano Banana 2.1', '2.1', 'Stable all-rounder'),
      v('gemini-3.1-flash-lite-image', 'Nano Banana 2 Lite', '2 Lite', 'Fastest and cheapest'),
    ] },
    { id: 'sd', name: 'Stable Diffusion', maker: 'Stability AI', group: 'image', style: 'image', dialect: 'sd', logo: 'stability', versions: [
      v('sd3.5-large', 'Stable Diffusion 3.5 Large', '3.5 Large', 'Most powerful'),
      v('sd3.5-medium', 'Stable Diffusion 3.5 Medium', '3.5 Medium', 'Lighter, runs on more PCs'),
      v('sd3.5-large-turbo', 'Stable Diffusion 3.5 Turbo', '3.5 Turbo', 'Fastest, 4 steps'),
    ] },
    { id: 'flux', name: 'Flux', maker: 'Black Forest Labs', group: 'image', style: 'image', dialect: 'flux', logo: 'flux', versions: [
      v('flux-3.1', 'FLUX 3.1', '3.1', 'Newest, up to 4K'),
      v('flux-3-klein', 'FLUX 3 Klein', '3 Klein', 'Fast, open weights'),
      v('flux-2-pro', 'FLUX.2 [pro]', '.2 [pro]', 'Proven all-rounder'),
    ] },
    { id: 'ideogram', name: 'Ideogram', maker: 'Ideogram', group: 'image', style: 'image', dialect: 'natural', logo: 'ideogram', versions: [
      v('ideogram-4.6', 'Ideogram 4.6', '4.6', 'Newest, up to 4K'),
      v('ideogram-4.5', 'Ideogram 4.5', '4.5', 'Precise edits'),
      v('ideogram-3.0', 'Ideogram 3.0', '3.0', 'Style presets and negative prompts', 'balanced', { negativeLine: true }),
    ] },

    // video models
    { id: 'veo', name: 'Veo', maker: 'Google', group: 'video', style: 'video', dialect: 'rich', audio: true, negative: true, logo: 'deepmind', versions: [
      v('veo-3.1', 'Veo 3.1', '3.1', 'Best quality, with sound'),
      v('veo-3.1-fast', 'Veo 3.1 Fast', '3.1 Fast', 'Faster and cheaper'),
    ] },
    { id: 'gemini-omni', name: 'Gemini Omni', maker: 'Google', group: 'video', style: 'video', dialect: 'rich', audio: true, logo: 'gemini', versions: [
      v('gemini-omni-1.2-flash', 'Gemini Omni Flash', 'Flash', 'Up to 15 seconds, with sound'),
    ] },
    { id: 'sora', name: 'Sora', maker: 'OpenAI', group: 'video', style: 'video', dialect: 'rich', audio: true, logo: 'sora' },
    { id: 'runway', name: 'Runway', maker: 'Runway', group: 'video', style: 'video', dialect: 'runway', logo: 'runway', versions: [
      v('gen4.5', 'Runway Gen-4.5', 'Gen-4.5', 'Best quality'),
      v('gen4_turbo', 'Runway Gen-4 Turbo', 'Gen-4 Turbo', 'Fastest, image to video'),
    ] },
    { id: 'kling', name: 'Kling', maker: 'Kuaishou', group: 'video', style: 'video', dialect: 'kling', negative: true, logo: 'kling', versions: [
      v('kling-4.5', 'Kling 4.5', '4.5', 'Newest, with sound', 'balanced', { audio: true }),
      v('kling-4.0', 'Kling 4.0', '4.0', 'Multi-shot scenes'),
    ] },
    { id: 'pika', name: 'Pika', maker: 'Pika', group: 'video', style: 'video', dialect: 'short', logo: 'pika', versions: [
      v('pika-2.5', 'Pika 2.5', '2.5', 'Quick, playful clips'),
      v('pika-h3-flex', 'Pika H3 Flex', 'H3 Flex', '5 to 15 seconds, with sound', 'balanced', { audio: true }),
    ] },
    { id: 'luma', name: 'Luma Dream Machine', maker: 'Luma AI', group: 'video', style: 'video', dialect: 'short', logo: 'luma' },
  ];

  const byId = (id) => MODELS.find((m) => m.id === id) || null;

  /** The version to use: the one asked for if this model has it, else its default, else none. */
  function versionOf(model, id) {
    const list = model && model.versions;
    if (!list || !list.length) return null;
    return list.find((x) => x.id === id) || list.find((x) => x.id === model.def) || list[0];
  }

  /** The model as a given version sees it: version-specific settings (sound, negative prompts) applied. */
  function resolve(model, versionId) {
    const version = versionOf(model, versionId);
    const eff = version && version.set ? { ...model, ...version.set } : model;
    return { model: eff, version, tier: version ? version.tier : model.tier || 'balanced' };
  }

  /** Display name, with the version when there is one: "Claude Opus 5.5", "Veo 3.1". */
  const fullName = (model, version) => (version ? version.name : model.name);

  /** How a local AI should format the prompt for each target (used by Improve with AI). */
  function guide(model, version) {
    const name = fullName(model, version);
    const tier = resolve(model, version && version.id).tier;
    const tierNote = model.group === 'chat' || model.group === 'agent'
      ? (tier === 'frontier'
        ? ` ${name} is a top reasoning model that plans on its own: give it the goal, the context, the limits and what a great result looks like. Leave out step-by-step instructions and "think step by step"; over-specifying makes its answers worse.`
        : tier === 'fast'
          ? ` ${name} is a small, fast model: be explicit, number the steps it should follow, keep the scope narrow, and end with a short checklist that repeats the key requirements.`
          : '')
      : '';
    switch (model.style) {
      case 'xml':
        return 'Claude follows XML-tagged prompts very well. Put each section in its own tag: <role>, <task>, <context>, <requirements>, <constraints>, <output_format>. Skip tags that would be empty.' + tierNote;
      case 'ptcf':
        return "Use Gemini's Persona / Task / Context / Format structure, each as a Markdown heading (## Persona, ## Task, ## Context, ## Requirements, ## Format). Skip sections that would be empty." + tierNote;
      case 'agent':
      case 'agent-xml': {
        const tags = model.style === 'agent-xml' ? 'XML tags (<goal>, <context>, <requirements>, <constraints>, <plan>, <acceptance_criteria>, <verification>, <deliverable>)' : 'Markdown headings (## Goal, ## Context, ## Requirements, ## Constraints, ## Plan, ## Acceptance criteria, ## Verification, ## Deliverable)';
        const extra = model.agent === 'antigravity'
          ? ' Ask it to start with an implementation plan for review, and to verify the result (run it, and check any UI in the browser) before finishing with a short walkthrough.'
          : ' Ask it to explore the relevant files before coding, and to run the code or tests to verify before finishing.';
        return `${name} is an autonomous coding agent. Use ${tags}.${extra}${tierNote}`;
      }
      case 'image':
        switch (model.dialect) {
          case 'mj': return 'Write a Midjourney prompt: comma-separated descriptive phrases (subject first, then style, lighting, mood, composition), followed by parameters such as --ar 16:9 and --no for anything to exclude. One line only.';
          case 'sd': return `Write a ${name} prompt as comma-separated tags (subject, style, lighting, quality), then a line "Negative prompt: ...", then a line "Size: ..." with a fitting resolution.`;
          case 'flux': return `Write one vivid natural-language paragraph for ${name}. Flux has no negative prompt, so describe what you want instead of what to avoid.`;
          case 'imagen': return `Write one vivid natural-language paragraph for ${name} (subject, setting, style, lighting, colors, composition), then a line "Aspect ratio: ...". Put any text that must appear in the image in quotes.`;
          default: return `Write one vivid natural-language paragraph describing the image for ${name} (subject, setting, style, lighting, colors, composition). Put any text that must appear in the image in quotes. ${model.negativeLine ? 'End with a line "Negative prompt: ..." if something must be excluded.' : 'End with "Avoid: ..." if something must be excluded.'}`;
        }
      case 'video': {
        const sound = model.audio ? ' It generates sound too, so add a line "Audio: ..." (sound effects, music, dialogue in quotes).' : '';
        switch (model.dialect) {
          case 'runway': return `Write one paragraph for ${name} in the form "[camera movement]: [scene]. [details]." Describe what should happen; never use negative phrasing.${sound} Then a line "Settings: <aspect ratio>, <duration>".`;
          case 'kling': return `Write one paragraph for ${name} covering subject, action, scene, camera movement, lighting and atmosphere.${sound} Then a line "Negative prompt: ..." and a line "Settings: <aspect ratio>, <duration>".`;
          case 'short': return `Write 1-3 sentences for ${name} covering subject, action, style, camera movement and mood.${sound} Then a line "Settings: <aspect ratio>, <duration>".`;
          default: return `Write a ${name} prompt with one labeled line each for: Scene, Style, Camera, Lighting and mood,${model.audio ? ' Audio (sound effects, music, dialogue in quotes),' : ''} Duration, Aspect ratio${model.negative ? ', Negative prompt' : ''}.`;
        }
      }
      default:
        return 'Use Markdown headings: ## Role, ## Task, ## Context, ## Requirements, ## Constraints, ## Output format. Skip sections that would be empty.' + tierNote;
    }
  }

  // ---------------------------------------------------------------- icons
  // Real brand logos (logos.js). Each copy gets its own element ids, so logos with gradients or masks
  // still draw when the same logo appears twice, or when another copy sits in a closed menu.
  let uid = 0;
  const CUBE = '<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M10 2.8l6.2 3.6v7.2L10 17.2 3.8 13.6V6.4z M3.8 6.4L10 10l6.2-3.6 M10 10v7.2"/></svg>';
  function iconSvg(model) {
    const raw = model.logo && LOGOS[model.logo];
    const inner = raw ? raw.replace(/lobe-icons-/g, `lobe-icons-u${++uid}-`) : CUBE;
    return `<span class="micon" aria-hidden="true">${inner}</span>`;
  }

  return { GROUPS, MODELS, byId, versionOf, resolve, fullName, guide, iconSvg };
});
