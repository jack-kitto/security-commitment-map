# Security Commitment Map design

Approved world: an editorial field guide with a working commitment map. Preserve the staircase and yellow selected by the user. Build directly from the approved HTML brand board; no new concept round is needed.

Palette: paper #F3F1E9, ink #202C29, yellow #E8C766, green #285548, clay #A13E26, rule #B8BFB3. Yellow carries primary actions and selected commitment. Green means links or included work, not safety. Clay labels remaining risk. Ink on yellow 8.80:1; ink on paper 12.77:1; green on paper 7.48:1; clay on paper 5.74:1.

Newsreader regular/italic for display and reading headings. Public Sans for controls, body, tables and navigation. Self-host fonts with SIL OFL licences. Monospace only for code and preformatted templates.

Surface modes: introduction persuades, map operates, guides and field notes support reading. Short introduction, immediate map, stable section navigation, readable guide drawer. Show a labelled example on first arrival; open setup only on request. Selected steps are cumulative commitments, never a safety score.

Rules separate major sections; avoid walls of bounded cards. Directory entries can be compact rows. Costs and risks stay visible beside commitment details. Responsive layout preserves all navigation, sharing and export actions. Motion is limited to the detail drawer and honours reduced motion.

Blog insights explain asset/threat context, layered defence, the difference between buying tools and maintaining practices, and evidence that work is effective. No unverified stories or statistics, and no universal finish line called secure.

## Commitment ladder motion

The ladder is the focal sequence: native scroll scrubs a marker along the staircase and previews cumulative commitments in a sticky desktop scene. Preview is ephemeral; only “Use this level” updates the saved map. Direct step selection pauses scroll previews until the scene is left. A skip link bypasses the scene. Small screens, short windows and reduced-motion preferences use the same staircase with direct selection and no pinned scroll distance. Mobile includes a native labelled level select so names remain readable and selection does not depend on tiny diagram targets.

Budget: one passive scroll listener, at most one requestAnimationFrame per event batch; updates only the SVG marker/path until a level boundary changes. No perpetual rendering loop, scroll interception or extra runtime dependency. State transitions use interruptible 220ms Web Animations; reduced motion removes spatial animation. Content remains visible if animation APIs or scroll-driven enhancement are unavailable.
