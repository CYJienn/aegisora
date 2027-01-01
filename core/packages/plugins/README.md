# @aegisora/plugins

Plugin system for extending the Aegisora AI governance runtime.

## Purpose

Provides plugin lifecycle and integration primitives used to extend Aegisora without bypassing governance controls.

## Status

The public `@aegisora/runtime` and `@aegisora/sdk` packages cannot connect a `PluginRegistry` yet, so a loaded plugin's `analyze()` is never called and does not affect any decision. Do not rely on a plugin for enforcement. See [the plugin system page](https://github.com/aegisora-ai/aegisora/blob/main/docs/PLUGIN_SYSTEM.md) for details.

## Install

```bash
pnpm add @aegisora/plugins
```

See the Aegisora repository documentation for the complete architecture, security model, governance flow, and integration guidance.

