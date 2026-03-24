---
name: ado-system-bugs-mcp
description: >-
  Fetches Azure DevOps (ADO) bugs and related work for this repo using the
  user-ado MCP server, defaulting to project InfraEdge and area
  InfraEdge\InfraEdge\Team Bagira\Nexus (Amazing-Notes). Use when the user asks
  for ADO bugs, Azure Boards items, work items for Amazing-Notes/Nexus, or
  defects via the ADO MCP integration.
---

# ADO system bugs via MCP (this workspace)

## Preconditions

1. **Server**: Call tools on MCP server **`user-ado`** (Azure DevOps).
2. **Schemas**: Before the first call in a session, read the tool descriptor under `mcps/user-ado/tools/<tool>.json` (or the Cursor MCP folder for that server) so arguments match the current schema.
3. **Defaults**: Read [reference.md](reference.md) for org, project, **Nexus** area path, milestone id, links, and WIQL. **Area is not iteration** — sprint/iteration is chosen separately in ADO.

## How to fetch bugs

### 1. Work item search (`search_workitem`)

- **`searchText`**: Required. Use `Amazing-Notes`, a component name, or another keyword; add filters to reduce noise.
- **`workItemType`**: `["Bug"]` unless the process uses another name (e.g. `Defect`).
- **`project`**: `["InfraEdge"]` unless the user names another project.
- **`areaPath`**: **`["InfraEdge\\InfraEdge\\Team Bagira\\Nexus"]`** by default. Use `["InfraEdge\\InfraEdge\\Team Bagira"]` only if the user wants all Team Bagira work, not only Nexus.
- **`state`**, **`assignedTo`**: Optional.
- **`top`** / **`skip`**: Pagination.

### 2. Saved queries (`wit_get_query` + `wit_get_query_results_by_id`)

Use when the team maintains a shared query (e.g. parent-milestone or link-based scope the search API cannot express).

1. **`wit_get_query`**: `project` + `query` (id or path). Expand to **Wiql** if you need the filter text.
2. **`wit_get_query_results_by_id`**: query `id`, optional `project`, `team`, `top`, `responseType` (`full` vs `ids`).

If the response is ids-only, load details with **`wit_get_work_items_batch_by_ids`**.

### 3. Drill-down

- **`wit_get_work_item`**: `id` + `project`; `expand: "relations"` for links/children.
- **`wit_get_work_items_batch_by_ids`**: many ids at once.

## Suggested workflow

1. Assume **Amazing-Notes / Nexus** scope from [reference.md](reference.md) unless the user says otherwise.
2. Prefer **`search_workitem`** with **`areaPath`** defaulting to **Nexus**; widen to the parent team path only on request.
3. If the user references a **named query** in ADO, use **`wit_get_query_results_by_id`**.
4. Summarize id, title, state, assignee, area path; use the **work item URL template** from [reference.md](reference.md) when links help.

## Custom fields or tags

If “system” is not area-based, document field names and query paths in [reference.md](reference.md). Tags are not a first-class filter on `search_workitem` in the published schema — prefer a **saved query** or confirm tags on **`wit_get_work_item`**.
