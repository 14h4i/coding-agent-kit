# Shared Feature Lifecycle

Route work by the smallest artifact that makes it reliable:

- **Analysis or spike:** inspect and answer. Do not create durable project files
  unless the user asks to initialize documentation or guidance.
- **Bounded change:** for a clear change in a well-understood flow, state a
  lightweight in-chat approach and use the normal platform workflow.
- **Feature or architectural change:** approve and save
  `docs/plans/YYYY-MM-DD-<feature-name>-design.md`, write the matching plan,
  implement one task or the full plan, then run the separate feature review.

A detailed request can shorten design discussion, but feature work still needs
the saved design artifact before a plan is created. Reuse prior approval and
continue within the authorized scope rather than reopening settled decisions.

Saved designs and plans carry the workflow state, so implementation and the
separate review can each start in a new session instead of one long session.
