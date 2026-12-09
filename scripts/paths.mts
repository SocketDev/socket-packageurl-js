import path from 'node:path'

import { normalizePath } from './utils/values.mts'

export const REPO_ROOT = path.resolve(import.meta.dirname, '..')

export const PURL_SPEC_FIXTURE_DIR = path.join(
  REPO_ROOT,
  'test',
  'fixture',
  'purl-spec',
)
export const PURL_TEST_DATA_GLOB = `${normalizePath(path.join(REPO_ROOT, 'test', 'data'))}/*.json`

export const GITMODULES_PATH = path.join(REPO_ROOT, '.gitmodules')
export const PURL_SPEC_UPSTREAM_RELATIVE_PATH = 'upstream/purl-spec'
export const PURL_SPEC_UPSTREAM_DIR = path.join(
  REPO_ROOT,
  PURL_SPEC_UPSTREAM_RELATIVE_PATH,
)

export const PURL_SPEC_RULES_PATH = path.join(
  PURL_SPEC_FIXTURE_DIR,
  '..',
  'purl-spec-rules.golden.json',
)
export const PURL_SPEC_DRAFT_RELATIVE_PATH = 'upstream/purl-spec-draft'
export const PURL_SPEC_DRAFT_DIR = path.join(
  REPO_ROOT,
  PURL_SPEC_DRAFT_RELATIVE_PATH,
)
export const PURL_DIST_ENTRY = path.join(REPO_ROOT, 'dist', 'index.js')
