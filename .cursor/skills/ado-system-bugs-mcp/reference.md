# Reference — InfraEdge / Amazing-Notes / Nexus

## Default area path (single default)

**`InfraEdge\InfraEdge\Team Bagira\Nexus`** — use for milestones, backlog items, bugs, tasks, and MCP filters for this app unless the user explicitly widens scope.

A child area under the team is standard in ADO: queries and boards stay consistent. In ADO, align **team default area** (Project settings → Teams → Team Bagira → Areas) and **work item templates** so new items do not land on the parent path by mistake.

## Org defaults

| Item | Value |
|------|--------|
| Organization (URL segment) | `InfraEdgeSys` |
| Project | `InfraEdge` |
| Team | `Team Bagira` |
| Milestone | **#31735** — *Amazing-Notes* |
| Area path | `InfraEdge\InfraEdge\Team Bagira\Nexus` |
| Typical iteration | `InfraEdge\Team Bagira\Backlog` (adjust if Boards shows something else) |

**Work item URL**

`https://dev.azure.com/InfraEdgeSys/InfraEdge/_workitems/edit/{id}`

## Area scope

- **Default:** Nexus only — **`InfraEdge\InfraEdge\Team Bagira\Nexus`**.
- **Exception:** All Team Bagira (including sibling areas): WIQL `UNDER 'InfraEdge\InfraEdge\Team Bagira'` or `areaPath` `["InfraEdge\\InfraEdge\\Team Bagira"]` in `search_workitem`.

## MCP: `search_workitem` (bugs in Nexus)

- `project`: `["InfraEdge"]`
- `workItemType`: `["Bug"]` (or your process type)
- `areaPath`: **`["InfraEdge\\InfraEdge\\Team Bagira\\Nexus"]`**
- `searchText`: required; e.g. `Amazing-Notes` or a component name

For hierarchy-only scope (e.g. children of the milestone), this MCP surface does not run arbitrary WIQL — save a query in ADO and call **`wit_get_query_results_by_id`**, or inspect **`wit_get_work_item`** `id: 31735`, `project: "InfraEdge"`, `expand: "relations"`.

## WIQL examples (save in ADO, then run by query id)

**Bugs under Nexus**

```sql
SELECT [System.Id], [System.Title], [System.State]
FROM WorkItems
WHERE [System.WorkItemType] = 'Bug'
  AND [System.AreaPath] UNDER 'InfraEdge\InfraEdge\Team Bagira\Nexus'
ORDER BY [System.ChangedDate] DESC
```

**All Team Bagira bugs (broader)**

```sql
SELECT [System.Id], [System.Title], [System.State]
FROM WorkItems
WHERE [System.WorkItemType] = 'Bug'
  AND [System.AreaPath] UNDER 'InfraEdge\InfraEdge\Team Bagira'
ORDER BY [System.ChangedDate] DESC
```

**Possible: bugs as direct children of milestone** (verify in Query Editor; varies by process)

```sql
SELECT [System.Id], [System.Title], [System.State]
FROM WorkItems
WHERE [System.WorkItemType] = 'Bug'
  AND [System.Parent] = 31735
ORDER BY [System.ChangedDate] DESC
```

## Tags

`search_workitem` has no tags filter in the published schema. Options: include the tag in **`searchText`** and verify fields, or use a **saved query** that filters `Tags`.

## Other hosts

Azure DevOps Server: same path ideas; URLs use your server and collection.
