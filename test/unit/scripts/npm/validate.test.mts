import { expect, it } from 'vitest'

import { validateWorkflowSource } from '../../../../scripts/npm/validate.mts'

const workflowSha = 'a'.repeat(40)

it('accepts a checkout at the workflow provenance commit', () => {
  expect(() => validateWorkflowSource(workflowSha, workflowSha)).not.toThrow()
})

it('rejects packing or staging from a different commit', () => {
  expect(() => validateWorkflowSource(workflowSha, 'b'.repeat(40))).toThrow(
    'Release checkout does not match the workflow source commit.',
  )
})
