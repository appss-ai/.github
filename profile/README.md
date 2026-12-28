[![APPSS — AI-operable business applications. Your team, your rules of engagement.](https://raw.githubusercontent.com/appss-ai/.github/main/profile/appss.jpg)](https://appss.ai/)

# APPSS application server

APPSS runs business applications from a model of records, permissions and workflows. A web app, a native client and an AI agent can request the same operation. The server decides whether the caller can perform it on the **current** record.

[Architecture](https://appss.ai/technology/) · [Managed backend](https://appss.ai/managed-backend/) · [MCP tools](https://appss.ai/knowledge/mcp/)

## Run a tool reservation

A workshop manager opens a drill reservation. The counter staff hand over the drill. Can the manager still cancel it from the screen they opened a minute ago?

[Download the example ZIP](https://github.com/appss-ai/.github/archive/refs/heads/main.zip), extract it and open a terminal in the extracted folder containing `examples`. With Node.js 22 installed, run the commands below. No extra packages, credentials or cloud account are required.

```sh
cd examples
cd tool-reservation
node demo.mjs
node --test
```

The example reads an IAF event definition and runs a JavaScript client against an in-memory test fixture. It exercises the client contract locally. It does not start the APPSS server or publish a model.

| Attempt | Local result |
| --- | --- |
| A viewer submits a manager’s action | 403 · reservation stays open |
| The manager cancels after collection | 400 · collection stands |
| The manager cancels an open reservation | Accepted · cancellation is final |

[Read the model](https://github.com/appss-ai/.github/blob/main/examples/tool-reservation/reservation.json) · [Inspect the client and tests](https://github.com/appss-ai/.github/tree/main/examples/tool-reservation)

## From a model to a running application

**Instant Apps (IAF)** composes an ordered set of components into an application model. An `$entity` describes a standalone record, a `$role` describes a role in the domain, and an `$event` describes an occurrence with a workflow.

**DimML** implements the model processing and backend request handling. IAF resolves inherited definitions, applies component templates and generates the command and query configuration. Queries read records. Commands request changes. Workflow conditions and authorisation rules are checked separately.

In our example, the `reservation` event has two possible actions while open. The following is the actual action map from [reservation.json](https://github.com/appss-ai/.github/blob/main/examples/tool-reservation/reservation.json).

```json
{
  "$cancel": {
    "set": {
      "$cancelled": true
    }
  },
  "collect": {
    "set": {
      "collected": true
    }
  }
}
```

Actions assign values. State conditions determine which states match those values. When the only remaining state is `$finish` or `$cancel`, the workflow is final. Completion alone does not delete the record.

## What a client can discover

1. **Read the model.** The client model describes fields, relationships, scenarios and possible actions.
2. **Read a row.** Request `include=actionCapabilities` to get the actions available to this caller on this record under `_capabilities.actions`.
3. **Request a change.** The backend rechecks permissions and state. A previously available action can be refused. Refresh the record before offering the next step.

An MCP tool gives an AI agent a way to request an operation. The application still controls access. A read-only user cannot acquire a manager’s permissions by reusing the manager’s list of actions.

[See the IAF request paths and run the tests](https://github.com/appss-ai/.github/tree/main/examples/tool-reservation#using-a-published-iaf-application)

## Open source and portability

Our goal is for another team to run a process, change its rules and verify the outcome after an upgrade. This repository publishes the example model, client and tests. The APPSS runtime remains separate and is not published here as open source.

[Explore APPSS](https://appss.ai/) · [Discuss a technical project](https://appss.ai/onboarding/)
