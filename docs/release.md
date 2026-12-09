# Release

Use the [npm publish workflow](https://github.com/SocketDev/socket-packageurl-js/actions/workflows/publish-npm.yml).
The default dry run previews the version or verifies the tarball without writing
a release.

1. Run the workflow on `main` with `mode=release-pr` and `dry-run=false`.
2. Review and merge the signed release preparation PR.
3. Run the same workflow on `main` with `mode=publish` and `dry-run=false`.
   The workflow verifies the merged preparation, then builds and tags the
   signed `main` commit selected at dispatch. npm provenance points to that
   same commit.
4. Approve the stage with `pnpm run approve:npm <stage-id>`. Use the stage ID
   in the workflow summary. Do not reuse a reserved version after a failed run.
5. Run the [GitHub release workflow](https://github.com/SocketDev/socket-packageurl-js/actions/workflows/release-github.yml)
   for the reserved tag. It waits for the version and its provenance to appear
   on npm before publishing the GitHub release.

The npm trusted publisher must allow `publish-npm.yml` in the `publish-npm`
GitHub environment.
