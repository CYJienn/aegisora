# Aegisora Plugin System Architecture

> **Status:** this page describes the intended design. In the published packages, a loaded plugin does not affect any decision yet.
>
> - You can load a plugin into a `PluginRegistry` from `@aegisora/plugins`, but `@aegisora/runtime` and `@aegisora/sdk` have no public way to connect that registry. Its `analyze()` is never called, and a `BLOCK` or `ESCALATE` it would return has no effect.
> - Inside the repository, the unexported `AegisoraRuntime` class runs plugins for provider calls only. Protected tool calls do not go through plugins.
>
> Do not rely on a plugin for enforcement. To control tool calls today, use the task contract (`allowedTools`, `approvalRequiredTools`) and a tool's `preflight` check, as shown in the [SDK README](../core/packages/sdk/README.md) and the [threat cookbook](./security/THREAT_COOKBOOK.md). Progress is tracked in [#407](https://github.com/aegisora-ai/aegisora/issues/407).

## Overview

Aegisora is designed as an extensible AI security platform.

The plugin system allows developers to extend runtime governance capabilities without modifying the Aegisora core.

Plugins can introduce new:

- Security detectors
- Policy rules
- Agent integrations
- Compliance modules
- Data protection mechanisms
- Observability capabilities

The goal is to build an open ecosystem around AI runtime security.

---

## Design Goals

The plugin architecture follows these principles:

### 1. Core Stability

The Aegisora core runtime should remain stable.

New capabilities should be added through plugins instead of modifying core components.

### 2. Developer Experience

Creating a plugin should be simple.

A developer should be able to create a security extension with minimal code.

### 3. Isolation

Plugins should run independently.

A failure in one plugin should not compromise the entire runtime.

### 4. Composability

Multiple plugins should work together.

Example:

```
Agent Request
     |
Prompt Security Plugin
     |
PII Detection Plugin
     |
Policy Plugin
     |
Audit Plugin
     |
Decision
```

---

## Plugin Lifecycle

Every plugin follows a standard lifecycle.

```
Register
   |
Initialize
   |
Analyze
   |
Evaluate
   |
Execute
   |
Shutdown
```

---

## Plugin Types

Aegisora supports multiple plugin categories.

### Security Plugins

**Purpose**

Detect and prevent threats.

**Examples**

- Prompt injection detection
- Malware detection
- Data leakage prevention
- Identity verification

**Example package**

```
@aegisora/plugin-prompt-firewall
```

### Integration Plugins

**Purpose**

Connect Aegisora with external AI frameworks.

**Examples**

- LangChain
- OpenAI Agents
- CrewAI
- AutoGen
- MCP

**Example package**

```
@aegisora/plugin-langchain
```

### Policy Plugins

**Purpose**

Provide organization-specific security rules.

**Examples**

- Healthcare compliance
- Financial regulations
- Enterprise policies

**Example package**

```
@aegisora/plugin-hipaa-policy
```

### Observability Plugins

**Purpose**

Improve visibility.

**Examples**

- Logging
- Metrics
- Tracing
- SIEM integrations

**Example package**

```
@aegisora/plugin-datadog
```

---

## Plugin Interface

Every plugin implements the `AegisoraPlugin` interface from `@aegisora/plugins`. The three methods are optional.

```typescript
interface AegisoraPlugin {
  name: string;
  version: string;
  type: "SECURITY" | "POLICY" | "INTEGRATION" | "OBSERVABILITY";
  permissions?: readonly ("READ_CONTEXT" | "ANALYZE_REQUEST" | "EMIT_AUDIT")[];

  initialize?(context: PluginContext): Promise<void>;
  analyze?(
    request: AgentRequest,
    context: PluginAnalysisContext,
  ): Promise<PluginAnalysisResult> | PluginAnalysisResult;
  destroy?(): Promise<void>;
}
```

---

## Security Result

Plugins return standardized results.

```json
{
  "riskScore": 85,
  "decision": "ESCALATE",
  "reason": "Sensitive customer data detected",
  "metadata": {
    "detector": "pii-plugin"
  }
}
```

---

## Plugin Execution Model

In the intended design, plugins execute inside the runtime pipeline.

```
                Agent Request
                      |
              Aegisora Runtime
                      |
        +-------------+-------------+
        |             |             |
   Plugin A      Plugin B      Plugin C
        |             |             |
        +-------------+-------------+
                      |
              Policy Engine
                      |
                Final Decision
```

---

## Plugin Marketplace

Future versions may include a public plugin registry.

Developers can publish:

- Security plugins
- Framework adapters
- Enterprise integrations
- Compliance modules

Example registry domain:

```
registry.aegisora.ai
```

---

## Versioning

Plugins follow semantic versioning.

Format:

```
MAJOR.MINOR.PATCH
```

Example:

```
1.2.0
```

Breaking changes require a major version update.

---

## Security Requirements

Plugins must:

- Declare permissions
- Avoid unauthorized data access
- Provide documentation
- Include tests
- Follow security guidelines

---

## Community Ecosystem

The plugin system enables a global developer community.

Possible future ecosystem:

```
Aegisora Core
      |
      +-- OpenAI Security Plugin
      +-- MCP Security Plugin
      +-- AWS Security Plugin
      +-- Database Security Plugin
      +-- Compliance Plugin
      +-- Enterprise Plugin
```

---

## Long-Term Vision

The plugin ecosystem will transform Aegisora from a security tool into an open AI governance platform.

The core team maintains the runtime.

The community expands the intelligence layer.

Together they create the security infrastructure for autonomous AI.
