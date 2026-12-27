# The board

All work of this product is on one GitHub project: https://github.com/users/ammfed/projects/13

- Owner: `ammfed`. Number: `13`. Title: `status-page-pilot`.
- Status: Backlog, Ready, In progress, In review, Done.
- Phase: 0 Set up, 1 Research, 2 Prototype, 3 Plan, 4 Build, 5 Test, 6 Ship, 7 Improve.

Add an issue, then set its phase and its status (one field in each call):

```bash
gh project item-add 13 --owner ammfed --url <issue url>
gh project item-edit 13 --owner ammfed --url <issue url> --field "Phase" --value "4 Build"
gh project item-edit 13 --owner ammfed --url <issue url> --field "Status" --value "Ready"
```

The Work section of `AGENTS.md` says when a ticket's status moves.
