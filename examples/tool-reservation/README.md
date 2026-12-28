# Tool reservation · IAF client example

Run from this directory with Node.js 22. The demo uses only built-in modules.

```sh
node demo.mjs
node --test reservation.test.mjs
```

Expected demo output:

```text
R-17 Cordless drill $register → $cancel
Viewer using manager snapshot: 403 $register
Cancel after collection: 400 $finish
Cancel before collection: accepted $cancel
```

The last line uses a fresh workshop. The first reservation stays collected.

## What runs locally

- [reservation.json](reservation.json) is the Layer 1 definition of an IAF 0.4 event component named `reservation`. It includes the conditions for the open and final states and disables unused default states. It is a component definition, not an entire Registry project.
- [reservation.mjs](reservation.mjs) uses the `read` and `action` methods of the IAF client contract. A missing capability disables the client action. The caller must handle a rejection even if it just read the row.
- [fixture.mjs](fixture.mjs) implements those two methods in memory for one record. It reads the JSON file at startup, evaluates just the boolean comparisons and conjunctions used here and applies the selected action’s literal assignments. It expects exactly one matching state in this example.
- [demo.mjs](demo.mjs) shares that record between three sessions. The viewer can read, the manager can cancel and the desk can record collection. These grants belong to the fixture. The event definition alone grants no permissions.
- [reservation.test.mjs](reservation.test.mjs) checks the two final states, stale commands, missing capabilities, permission failures and the distinction between a failed write and a failed refresh.

**Try a change.** Remove the manager’s `$cancel` grant in the local fixture. Run the tests again. The manager should lose the action even though it remains in the model. Restore the grant to return to the original scenario.

## Using a published IAF application

The native contract separates model discovery, row reads and commands. These paths are relative to the published application URL. Replace `{id}` with the actual record ID.

| Purpose | IAF route |
| --- | --- |
| Read client metadata | `GET /.well-known/client-model` |
| Inspect a reservation | `GET /reservation/{id}?details=true&include=actionCapabilities` |
| Request cancellation | `POST /reservation/{id}/$cancel` with an empty object as the body |

For a matching application, pass an authenticated `IafClient` from `@instant-apps/client` 0.3.0 to [inspect and cancel](reservation.mjs). Both accept the same client object. The SDK and an application with the component, authorised users and test data must be supplied separately. The local demo never calls that service.

The application must enforce the permissions assigned to the caller. The client handles an HTTP 403 (permission denied) or 400 (for example, action unavailable in the current state) by reading the record again. An unknown write outcome is propagated to the caller without retry. If a successful command is followed by a failed read, the client preserves the accepted outcome and returns a separate refresh error.

The fixture uses synthetic records and deterministic grants. It does not implement IAF authentication, persistence, the DimML runtime or general expression evaluation. A passing run checks this example and client behaviour. Verify permissions, state changes and independent readback against a published test application before using the workflow in production.
