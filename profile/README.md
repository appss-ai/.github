[![APPSS — AI-operable business applications. Your team, your rules of engagement.](https://raw.githubusercontent.com/appss-ai/.github/main/profile/appss.jpg)](https://appss.ai/)

# APPSS application server

APPSS runs an executable model of your business. The model defines records, relationships, permissions and state transitions. Web apps, native clients and AI agents can all invoke the same business actions.

A deployed application exposes **record APIs, model metadata and the actions currently available to the caller**. Clients can use that information to build a screen or choose a tool. The server checks the action again when it runs.

[Architecture](https://appss.ai/technology/) · [Managed backend](https://appss.ai/managed-backend/) · [MCP and business rules](https://appss.ai/knowledge/mcp/)

## How an action runs

Suppose a reservation can be cancelled only while it is open. A support representative can read the reservation, but only a booking manager can cancel it. Here is the rule in pseudocode.

```text
cancel(r, user)
  require user.canCancel(r)
  require r.state == OPEN
  set r.state = CANCELLED
```

1. **Discover.** A manager opens the reservation. The client lists Cancel among the available actions. A read-only caller can see the booking details without receiving that action.
2. **Recheck.** Before the manager clicks Cancel, another user checks the customer in. The server now sees a checked-in reservation and refuses the cancellation.
3. **Refresh.** The client reads the current state and available actions again. An AI agent calling the same action through a configured MCP tool faces the same state check.

This is an illustrative workflow. The action names and inputs come from each application’s published contract.

## What developers configure

- **Data and access.** Define fields and relationships, then scope read and write permissions by user or group. A partner can, for example, read only its own projects.
- **Workflows.** Define states, allowed transitions and conditions for each action. Test custom actions explicitly. Field checks on a standard record update do not automatically apply to every custom action.
- **Integrations.** Decide which system owns each record. APPSS can store application data or route a permitted change to an existing system of record, such as an ERP. [Explore integrations](https://appss.ai/integrations/).
- **Agent tools.** Expose selected operations through the Model Context Protocol (MCP). A tool describes what an agent can request. The application determines whether the caller can perform it on this record now.

Developers can use CLI, API and MCP tooling to prepare and test model changes. The team reviews permissions, exercises allowed and refused actions, and approves the configuration before deployment.

## In production · Riveer

Dutch ferry operator Riveer uses Ferryon, built on APPSS. Travellers can buy tickets through KAI, an AI agent, and check themselves in through the app. Crew updates feed passenger information, while operators reconcile tickets, check-ins and payments for each crossing.

[Explore the Riveer implementation](https://appss.ai/cases/riveer/)

## Open source and portability

We’re exploring a public reference model with sample data and tests for allowed and refused actions. Our portability test is whether another team can run the model, upgrade it and reproduce the same decisions against existing records.

The APPSS runtime is not currently published here as open source.

[APPSS](https://appss.ai/) · [Discuss a technical project](https://appss.ai/onboarding/)
