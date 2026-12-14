# qz-mobile-test: an AI-DLC plugin

Adds mobile end-to-end testing to AI-DLC's **Build and Test** stage (Construction): a plan step and a run step, the
`qz-mobile-test-agent` persona and its methodology. Built against AI-DLC 2.12.0 (`dependencies: core@>=2.12.0`).

It works best in a project that also has the kit's `mobile/` framework and `.kiro/steering/` files; without them the
agent still plans and triages, and writes tests in whatever framework the project uses.

To use it, publish this folder as its own repository (or keep it here) and add it to your AI-DLC install with the
plugin commands in AI-DLC's guide, *Authoring a Plugin* and *The Plugin Mechanism*. With the plugin off, AI-DLC
behaves as bare core.
