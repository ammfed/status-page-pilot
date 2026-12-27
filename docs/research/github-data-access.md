# Reading GitHub data: which caller can read what

Research for [issue 3](https://github.com/ammfed/status-page-pilot/issues/3). Done on 2026-12-27.

Subject: the public repository `ammfed/status-page-pilot` and the public board of the user account `ammfed`, project number 13.

Each claim is marked **tested** (I sent the request with `curl` and no `Authorization` header, 2026-12-27 about 17:26 to 17:31 UTC) or **from the documentation** (docs.github.com, read the same day). No token case was tested, as the ticket asks.

## Short answer

- A browser with no token can read issues, sub-issues, issue dependencies, pull requests and releases through the REST API. It can read the board's description and its field definitions (the Status and Phase options). It cannot read the board items, so it cannot read the Status or Phase value of any item. The GraphQL API refuses every call with no token. The limit is 60 requests per hour for each IP address.
- A GitHub Actions run with `GITHUB_TOKEN` can read all repository data through REST and GraphQL, at 1,000 requests per hour for each repository. It cannot read the board. The documentation says `GITHUB_TOKEN` "cannot access projects", and that the user project endpoints do not work with its kind of token.
- A token that a person created can read everything, but only if it is a personal access token (classic) with the `read:project` scope. A fine-grained personal access token cannot read a board that a user account owns. The limit is 5,000 requests per hour for the person, for REST, and 5,000 points per hour for GraphQL.

So the board items with Status and Phase have one reader only: a classic token of a person.

## What each caller can read

"Yes" means GitHub answers with the data. The last two columns split the third caller, because the two kinds of personal token differ.

| Data | Interface | Browser, no token | Actions, `GITHUB_TOKEN` | Classic token of a person | Fine-grained token of a person |
| --- | --- | --- | --- | --- | --- |
| Issues | REST `GET /repos/{owner}/{repo}/issues` | Yes (tested) | Yes (documentation) | Yes (documentation) | Yes (documentation) |
| Sub-issues and parent | REST `.../issues/{n}/sub_issues`, `.../issues/{n}/parent` | Yes (tested) | Yes (documentation) | Yes (documentation) | Yes (documentation) |
| Issue dependencies | REST `.../issues/{n}/dependencies/blocked_by`, `.../blocking` | Yes (tested) | Yes (documentation) | Yes (documentation) | Yes (documentation) |
| Pull requests | REST `GET /repos/{owner}/{repo}/pulls` | Yes (tested) | Yes (documentation) | Yes (documentation) | Yes (documentation) |
| Releases | REST `GET /repos/{owner}/{repo}/releases` | Yes, published ones only (tested, the list is empty today) | Yes (documentation) | Yes (documentation) | Yes (documentation) |
| Board itself | REST `GET /users/{user}/projectsV2/{number}` | Yes (tested) | No (documentation) | Yes (documentation) | No (documentation) |
| Board fields, with the Status and Phase options | REST `.../projectsV2/{number}/fields` | Yes (tested) | No (documentation) | Yes (documentation) | No (documentation) |
| Board items, with their Status and Phase values | REST `.../projectsV2/{number}/items` | **No, 401** (tested) | No (documentation) | Yes (documentation) | No (documentation) |
| All repository data | GraphQL `POST /graphql` | **No, 403** (tested) | Yes (documentation) | Yes (documentation) | Yes (documentation) |
| Board and its items | GraphQL `user.projectV2.items` | **No, 403** (tested) | No (documentation) | Yes, with `read:project` (documentation) | No (documentation) |

## Caller 1: a browser with no token

### What it can read

All requests below had no `Authorization` header. All answers carried `access-control-allow-origin: *`.

| Request | Status | Part of the answer | Mark |
| --- | --- | --- | --- |
| `GET https://api.github.com/repos/ammfed/status-page-pilot/issues?state=all&per_page=5` | 200 | Issues 9 to 5. Each has `sub_issues_summary`, `issue_dependencies_summary`, `parent_issue_url` and `status`. | tested |
| `GET .../pulls?state=all&per_page=5` | 200 | Pull request 1, open. | tested |
| `GET .../releases?per_page=5` | 200 | `[]`. The repository has no release yet. | tested |
| `GET .../issues/2/sub_issues?per_page=3` | 200 | Issues 3, 4 and 5, with a `link` header for the next page. | tested |
| `GET .../issues/9/parent` | 200 | Issue 2. | tested |
| `GET .../issues/9/dependencies/blocked_by` | 200 | Issues 8 and 7. | tested |
| `GET .../issues/8/dependencies/blocking` | 200 | Issue 9. | tested |
| `GET .../issues/3/timeline?per_page=100` | 200 | Events such as `parent_issue_added`, `blocking_added`, `added_to_project_v2`, `project_v2_item_status_changed`. | tested |
| `GET https://api.github.com/users/ammfed/projectsV2/13` with `X-GitHub-Api-Version: 2026-03-10` | 200 | `"title": "status-page-pilot"`, `"public": true`, `"number": 13`. | tested |
| `GET https://api.github.com/users/ammfed/projectsV2` with the same header | 200 | A list that holds project 13. | tested |
| `GET https://api.github.com/users/ammfed/projectsV2/13/fields` with the same header | 200 | 12 fields. Status (id 466363491) has Backlog, Ready, In progress, In review, Done. Phase (id 466363545) has 0 Set up to 7 Improve. | tested |
| The same fields request with no version header | 200 | The same answer, with `x-github-api-version-selected: 2026-03-10`. | tested |

The documentation agrees for the repository data. The pages for these endpoints say: "This endpoint can be used without authentication or the aforementioned permissions if only public resources are requested." See [issues](https://docs.github.com/en/rest/issues/issues#list-repository-issues), [sub-issues](https://docs.github.com/en/rest/issues/sub-issues#list-sub-issues), [issue dependencies](https://docs.github.com/en/rest/issues/issue-dependencies#list-dependencies-an-issue-is-blocked-by), [pull requests](https://docs.github.com/en/rest/pulls/pulls#list-pull-requests), [releases](https://docs.github.com/en/rest/releases/releases#list-releases) and [timeline](https://docs.github.com/en/rest/issues/timeline#list-timeline-events-for-an-issue). (from the documentation)

The pages for the user project endpoints do not carry that sentence. So the 200 answers for the board and its fields are tested but not promised by the documentation. See [Get project for user](https://docs.github.com/en/rest/projects/projects#get-project-for-user) and [List project fields for user](https://docs.github.com/en/rest/projects/fields#list-project-fields-for-user).

A browser on another origin can make these calls. The REST API "supports cross-origin resource sharing (CORS) for AJAX requests from any origin". ([Using CORS and JSONP](https://docs.github.com/en/rest/using-the-rest-api/using-cors-and-jsonp-to-make-cross-origin-requests), from the documentation) The preflight request `OPTIONS .../issues` with `Origin: https://example.com` answered 204 with `access-control-allow-origin: *`. Its allowed headers include `Authorization`, `If-None-Match` and `X-GitHub-Api-Version`. (tested) JSONP also works: `GET .../releases?callback=foo` answered 200 with `/**/foo({"meta": ...`. (tested)

### What GitHub refuses

| Request | Status | Answer | Mark |
| --- | --- | --- | --- |
| `GET https://api.github.com/users/ammfed/projectsV2/13/items?per_page=3` with `X-GitHub-Api-Version: 2026-03-10` | 401 | `{"message": "Requires authentication", ...}` | tested |
| `GET .../projectsV2/13/items/1` with the same header | 401 | The same message. | tested |
| `GET .../projectsV2/13/views/1/items` with the same header | 401 | The same message. | tested |
| `POST https://api.github.com/graphql` with `{"query":"{ repository(owner:\"ammfed\", name:\"status-page-pilot\") { name } }"}` | 403 | `"API rate limit exceeded for <IP address>..."`, with `x-ratelimit-limit: 0` and `x-ratelimit-resource: graphql`. | tested |
| `GET https://api.github.com/graphql` | 403 | The same answer. | tested |

- The board items are the only place that holds the Status and Phase values. No request with no token returned them. (tested)
- The GraphQL API gives a caller with no token a limit of zero. `GET /rate_limit` with no token shows `"graphql": {"limit": 0, "remaining": 0}`. (tested) The documentation lists only signed-in ways to call GraphQL: "You can authenticate to the GraphQL API using a personal access token, GitHub App, or OAuth app." ([Forming calls with GraphQL](https://docs.github.com/en/graphql/guides/forming-calls-with-graphql#authenticating-with-graphql), from the documentation)
- Draft releases are hidden. "Information about published releases are available to everyone. Only users with push access will receive listings for draft releases." ([List releases](https://docs.github.com/en/rest/releases/releases#list-releases), from the documentation)
- The timeline shows that an item's status changed on the board, but not the new value. The events `added_to_project_v2` and `project_v2_item_status_changed` came with no field other than the actor and the time. (tested) These two event names are not on the page [Issue event types](https://docs.github.com/en/rest/using-the-rest-api/issue-event-types).

### Two partial ways round the refusal

Neither gives the Phase value.

- The search endpoint tells which issues are on the board. `GET https://api.github.com/search/issues?q=repo:ammfed/status-page-pilot+is:issue+project:ammfed/13` answered 200 with `"total_count": 8`. (tested) The `project` qualifier is documented in [Search by project](https://docs.github.com/en/search-github/searching-on-github/searching-issues-and-pull-requests#search-by-project). It gives no field value.
- Each issue carries a `status` object, for example `{"id": 2, "name": "Backlog", "category": "backlog"}`. (tested) This is the issue status, a feature in public preview, and it is not the board's Status field. GitHub copies one to the other only "when status sync is enabled for a project", and only for options with the same name. "Sync is off by default." ([About issue statuses](https://docs.github.com/en/issues/tracking-your-work-with-issues/learning-about-issues/about-issue-statuses#syncing-statuses-with-projects), from the documentation) The board's option "Ready" has no issue status with the same name. The issue statuses of this repository are Backlog, Todo, In progress, In review, Done, Not planned and Duplicate (`GET .../planning-statuses`, 200, tested). Today the two values differ for issue 2: its issue status is Backlog, and the public board page shows it under the Status option In progress. (tested, see the note on the board page below)

### Rate limits

- 60 requests per hour, counted for the IP address and shared by everyone behind it. "Unauthenticated requests are associated with the originating IP address, not with the user or application that made the request. The primary rate limit for unauthenticated requests is 60 requests per hour." ([Rate limits for the REST API](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api#primary-rate-limit-for-unauthenticated-users), from the documentation) Every answer carried `x-ratelimit-limit: 60` and `x-ratelimit-resource: core`. (tested)
- A refused request also counts. The 401 answers for the board items lowered `x-ratelimit-remaining` by one each. (tested)
- A conditional request does not help this caller. `GET .../issues?state=all&per_page=5` with `If-None-Match` and the saved `etag` answered 304, and `x-ratelimit-used` rose from 20 to 21. (tested) The documentation says a 304 is free only when "the request was made while correctly authorized with an `Authorization` header". ([Best practices](https://docs.github.com/en/rest/using-the-rest-api/best-practices-for-using-the-rest-api#use-conditional-requests), from the documentation)
- The preflight `OPTIONS` requests did not count. They carried no rate limit header, and the count did not rise. (tested) The preflight answer has `access-control-max-age: 86400`.
- Search has its own limit of 10 requests per minute with no token. ([Search, rate limit](https://docs.github.com/en/rest/search/search#rate-limit), from the documentation) The answer carried `x-ratelimit-limit: 10` and `x-ratelimit-resource: search`. (tested)
- `GET /rate_limit` does not count against the limit. ([Rate limits for the REST API](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api#checking-the-status-of-your-rate-limit), from the documentation)
- Over the limit, GitHub answers 403 or 429 with `x-ratelimit-remaining: 0`, until the time in `x-ratelimit-reset`. ([Exceeding the rate limit](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api#exceeding-the-rate-limit), from the documentation)
- Each list answer holds at most 100 entries (`per_page`, default 30). So one page load costs one request for each list, and one more for each issue whose sub-issues or dependencies it asks for. The summaries inside the issue list (`sub_issues_summary`, `issue_dependencies_summary`, `parent_issue_url`) come with the list at no extra cost. (tested)
- Answers carry `cache-control: public, max-age=60, s-maxage=60`. (tested)

### Note on the board's web page

`GET https://github.com/users/ammfed/projects/13` answered 200 with no sign-in (`set-cookie: logged_in=no`). (tested) The documentation says: "For public projects, everyone on the internet can view the project." ([Managing visibility of your projects](https://docs.github.com/en/issues/planning-and-tracking-with-projects/managing-your-project/managing-visibility-of-your-projects), from the documentation) The page holds item data inside its HTML. It is not a documented interface, and the answer carried no `access-control-allow-origin` header, so a browser on another origin cannot read it. (tested) The release feed `https://github.com/ammfed/status-page-pilot/releases.atom` answered 200, also with no `access-control-allow-origin` header. (tested)

## Caller 2: a GitHub Actions run with `GITHUB_TOKEN`

Nothing in this section was tested.

### What it can read

- All repository data through REST: issues, sub-issues, dependencies, pull requests, releases. `GITHUB_TOKEN` is "a GitHub App installation access token", and "the token's permissions are limited to the repository that contains your workflow". ([GITHUB_TOKEN](https://docs.github.com/en/actions/concepts/security/github_token), from the documentation) The endpoint pages name "GitHub App installation access tokens" among the tokens that work, with the permission "Issues" (read), "Pull requests" (read) or "Contents" (read, for releases). The same pages say the permission is not needed for public resources. (from the documentation, same endpoint links as above)
- The workflow sets these with the `permissions` key: `issues: read`, `pull-requests: read`, `contents: read`. "If you specify the access for any of these permissions, all of those that are not specified are set to `none`." ([Workflow syntax, permissions](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax#permissions), from the documentation)
- The same data through GraphQL. The GraphQL rate limit page gives a limit "for `GITHUB_TOKEN` in GitHub Actions workflows", so the token is accepted there. ([Rate limits for the GraphQL API](https://docs.github.com/en/graphql/overview/rate-limits-and-query-limits-for-the-graphql-api#primary-rate-limit), from the documentation) The fields exist: `Repository.issues`, `Repository.pullRequests`, `Repository.releases`, and on `Issue` the fields `subIssues`, `parent`, `blockedBy`, `blocking`, `subIssuesSummary`, `issueDependenciesSummary`. ([GraphQL reference, issues](https://docs.github.com/en/graphql/reference/issues), [repositories](https://docs.github.com/en/graphql/reference/repos), from the documentation)

### What GitHub refuses

- The whole board. "`GITHUB_TOKEN` is scoped to the repository level and cannot access projects. To access projects you can either create a GitHub App (recommended for organization projects) or a personal access token (recommended for user projects)." ([Automating Projects using Actions](https://docs.github.com/en/issues/planning-and-tracking-with-projects/automating-your-project/automating-projects-using-actions), from the documentation)
- The REST pages say the same for every user project endpoint: "This endpoint does not work with GitHub App user access tokens, GitHub App installation access tokens, or fine-grained personal access tokens." ([List items for a user owned project](https://docs.github.com/en/rest/projects/items#list-items-for-a-user-owned-project), [Get project for user](https://docs.github.com/en/rest/projects/projects#get-project-for-user), [List project fields for user](https://docs.github.com/en/rest/projects/fields#list-project-fields-for-user), from the documentation)
- The `permissions` key has no entry for Projects, so a workflow cannot grant this access. ([Workflow syntax, permissions](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax#permissions), from the documentation)
- A GitHub App does not help for this board. The list of project endpoints open to installation tokens holds only `/orgs/{org}/projectsV2/...` paths. ([Permissions required for GitHub Apps](https://docs.github.com/en/rest/authentication/permissions-required-for-github-apps), from the documentation)

A run can still send requests with no token, like caller 1. Then it gets the board and its fields but not the items, at 60 requests per hour for the runner's IP address. This follows from the tests of caller 1. I did not test it from a runner.

### Rate limits

- REST: "The rate limit for `GITHUB_TOKEN` is 1,000 requests per hour per repository." ([Rate limits for the REST API](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api#primary-rate-limit-for-github_token-in-github-actions), from the documentation)
- GraphQL: "1,000 points per hour per repository." A query costs at least 1 point. ([Rate limits for the GraphQL API](https://docs.github.com/en/graphql/overview/rate-limits-and-query-limits-for-the-graphql-api#primary-rate-limit), from the documentation)
- A 304 answer to a conditional request with the token does not count. ([Best practices](https://docs.github.com/en/rest/using-the-rest-api/best-practices-for-using-the-rest-api#use-conditional-requests), from the documentation)
- Secondary limits apply to every signed-in caller: at most 100 concurrent requests, 900 points per minute for REST and 2,000 points per minute for GraphQL. ([About secondary rate limits](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api#about-secondary-rate-limits), from the documentation)
- The token ends with the job, after 6 hours at most on a GitHub-hosted runner. ([GITHUB_TOKEN](https://docs.github.com/en/actions/concepts/security/github_token), from the documentation)

## Caller 3: a run with a token that a person created

Nothing in this section was tested. The two kinds of personal access token differ.

### Personal access token (classic)

- It reads all repository data through REST and GraphQL. A classic token with no scope has "read-only access to public information". ([Scopes for OAuth apps](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/scopes-for-oauth-apps#available-scopes), from the documentation) The GraphQL guide asks for more: "To access public repositories with a personal access token (classic), select the `public_repo` scope." ([Forming calls with GraphQL](https://docs.github.com/en/graphql/guides/forming-calls-with-graphql#authenticating-with-a-personal-access-token), from the documentation) The two pages do not agree on whether GraphQL needs `public_repo` for a public repository.
- It reads the board and its items with the scope `read:project`: "Grants read only access to user and organization projects." ([Scopes for OAuth apps](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/scopes-for-oauth-apps#available-scopes), from the documentation) The GraphQL guide for projects asks for "a token that has the `read:project` scope (for queries)", and says "the token can be a personal access token (classic) for a user". ([Using the API to manage Projects](https://docs.github.com/en/issues/planning-and-tracking-with-projects/automating-your-project/using-the-api-to-manage-projects#authentication), from the documentation)
- GraphQL path for the values: `user(login).projectV2(number).items`, then on each item `fieldValueByName(name: "Status")` and `fieldValueByName(name: "Phase")`, which give a `ProjectV2ItemFieldSingleSelectValue` with `name` and `optionId`. ([GraphQL reference, projects](https://docs.github.com/en/graphql/reference/projects), from the documentation)
- REST path for the values: `GET /users/{username}/projectsV2/{project_number}/items` with the `fields` parameter. "Limit results to specific fields, by their IDs. If not specified, the title field will be returned." ([List items for a user owned project](https://docs.github.com/en/rest/projects/items#list-items-for-a-user-owned-project), from the documentation) The ids for this board are 466363491 (Status) and 466363545 (Phase). (tested, from the fields request of caller 1)

What GitHub refuses: nothing that this question asks for, once the token has `read:project`. The token can do no more than its owner can. ([Managing your personal access tokens](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens), from the documentation) The scope `read:project` covers every board the person can see, not only this one. A classic token cannot be limited to one board or one repository.

### Fine-grained personal access token

- It reads all repository data. "All fine-grained personal access tokens include read access to public repositories." ([Forming calls with GraphQL](https://docs.github.com/en/graphql/guides/forming-calls-with-graphql#authenticating-with-a-personal-access-token), from the documentation)
- It cannot read this board. The page on tokens lists among the gaps: "Using fine-grained personal access token to access Projects owned by a user account." ([Fine-grained personal access tokens limitations](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens#fine-grained-personal-access-tokens-limitations), from the documentation) The REST pages say the user project endpoints do "not work with ... fine-grained personal access tokens". (from the documentation, links above) The Projects permission of a fine-grained token exists only for organizations. ([Permissions required for fine-grained personal access tokens](https://docs.github.com/en/rest/authentication/permissions-required-for-fine-grained-personal-access-tokens), from the documentation)

### Rate limits

- REST: 5,000 requests per hour for the person. All tokens and apps of that person share it. ([Rate limits for the REST API](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api#primary-rate-limit-for-authenticated-users), from the documentation)
- GraphQL: "5,000 points per hour per user." Each connection needs `first` or `last` between 1 and 100, and one call may ask for at most 500,000 nodes. ([Rate limits for the GraphQL API](https://docs.github.com/en/graphql/overview/rate-limits-and-query-limits-for-the-graphql-api), from the documentation)
- Search: 30 requests per minute. ([Search, rate limit](https://docs.github.com/en/rest/search/search#rate-limit), from the documentation)
- A 304 answer to a conditional request does not count. The secondary limits are the same as for caller 2. (from the documentation, links above)

## What I could not confirm

- No token case was tested. Every statement about `GITHUB_TOKEN` and personal tokens comes from the documentation.
- The exact status and message that GitHub sends when `GITHUB_TOKEN` or a fine-grained token asks for the board. The documentation says only that the endpoints do "not work" with them.
- Which scope the REST user project endpoints need from a classic token. Their pages name none. `read:project` comes from the scopes page and from the GraphQL guide.
- Whether GraphQL needs the `public_repo` scope from a classic token for a public repository. Two pages of the documentation differ.
- Whether reading the board and its fields with no token will stay possible. It works today, but the endpoint pages do not promise it.
- Whether GitHub means to refuse GraphQL with no token for good. I found no sentence that says so. I saw only the 403 answer and the limit of zero.
- Whether status sync is on for board 13. The issue status and the board Status differ for issue 2 today, which suggests it is off, or that the names do not match. The board value in that comparison comes from the board's web page, not from an API.
- Why the count of remaining requests once fell from 49 to 42 between two REST requests of mine that followed each other. I expected 48. Between them I sent only the two refused GraphQL requests. Either other requests with no token came from the same IP address, or the refused GraphQL requests count, or it is the difference between regions that the documentation describes. I did not find out which.
- The version header. The task named `X-GitHub-Api-Version: 2026-03-10` for the project endpoints. They answered the same with no header. The documentation says requests with no header use `2022-11-28` ([API versions](https://docs.github.com/en/rest/about-the-rest-api/api-versions)), but the answer said `x-github-api-version-selected: 2026-03-10`.
