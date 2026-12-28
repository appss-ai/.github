[![APPSS — AI-operable business applications. Your team, your rules of engagement.](https://raw.githubusercontent.com/appss-ai/.github/main/profile/appss.jpg)](https://appss.ai/)

# APPSS application server

APPSS runs business applications from a model of records, permissions and workflows. A web app, a native client and an AI agent can request the same operation. The server decides whether the caller can perform it on the **current** record.

[Architecture](https://appss.ai/technology/) · [Managed backend](https://appss.ai/managed-backend/) · [MCP tools](https://appss.ai/knowledge/mcp/)

## From a model to a running application

**Instant Apps (IAF)** composes an ordered set of components into an application model. An `$entity` describes a standalone record, a `$role` describes a role in the domain, and an `$event` describes an occurrence with a workflow.

**DimML** implements the model processing and backend request handling. IAF resolves inherited definitions, applies component templates and generates the command and query configuration. Queries read records. Commands request changes. Workflow conditions and authorisation rules are checked separately.

An event scenario defines conditions and actions. An action can assign values to fields. The runtime evaluates the conditions against the updated record to determine its state. When the only remaining state is `$finish` or `$cancel`, the workflow is final. Completion alone does not delete the record.

## What a client can discover

1. **Read the model.** The client model describes fields, relationships, scenarios and possible actions.
2. **Read a row.** Request `include=actionCapabilities` to get the actions available to this caller on this record under `_capabilities.actions`.
3. **Request a change.** The backend rechecks permissions and state. A previously available action can be refused. Refresh the record before offering the next step.

An MCP tool gives an AI agent a way to request an operation. The application still controls access. A read-only user cannot acquire a manager’s permissions by reusing the manager’s list of actions.

## Open source and portability

Our goal is for another team to run a process, change its rules and verify the outcome after an upgrade. The APPSS runtime is not currently published here as open source.

[Explore APPSS](https://appss.ai/) · [Discuss a technical project](https://appss.ai/onboarding/)
