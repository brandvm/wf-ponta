# Build kickoff

The message that starts the Webflow build session. Paste it into a new
Claude Code session opened in the workspace folder (`Ponta/`, not the repo),
once the two **before the build** decisions in `HANDOFF.md` are made and the
client has approved Home and the style guide in writing.

> Continue Ponta: build in Webflow. In scope: Home, the style guide pages
> (/design/style-guide, components, media, motion) and the shared parts
> (G | Nav W, G | Footer W, the page transition). About and Contact are not
> in this build: they aren't final in Figma. Home and the style guide were
> approved on <date>.
>
> Read the workspace CLAUDE.md, docs/handoff/ (HANDOFF, MANUAL-TODO,
> BUILD-NOTES) and the webflow-build skill. Use only the MCP server
> webflow-wf-ponta, and check the site ID before the first write.
>
> Start with the foundation: propose the variable batch from
> prototype/design/variables.json and proposed.css (including the rename
> Family/Serif → Family/Display and the Outfit font), and wait for my
> go-ahead before each Webflow write. Then, in this order:
> 1. Tag styles.
> 2. Classes, from the styles plan (`pnpm wf:styles`).
> 3. The Partners CMS collection.
> 4. The repo port of the modules and the loader, with three.js loaded on
>    Home only.
> 5. The style guide pages and the media page.
> 6. Components: Nav, Footer, Partner Card, Contact Card.
> 7. Home, section by section.
>
> Links to About and Contact follow the decision in HANDOFF.md.
