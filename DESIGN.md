# Security Commitment Map design

Approved world: a whiteboard workshop with a working commitment map. Preserve the staircase, yellow identity, factual content and all existing interactions. The previous editorial design is committed at 028e0a5. Handwriting animation is parked.

Palette: board #FAFAF6, marker #25312C and brand yellow #E8C766. Decision notes use #F5DA78, cost notes #DCE7D6 and risk notes #F4E2D9. Green #285548 supports links; clay #A13E26 labels open risk. Colours always accompany written labels.

Kalam regular supplies static marker headings and short prompts. Public Sans remains the body and control face. Fonts are self-hosted with SIL OFL licences. Detailed explanations never use handwriting. The heading animation remains a separate prototype.

Surface modes: introduction persuades, map operates, guides and field notes support reading. Short introduction, immediate map, stable section navigation, readable guide drawer. Show a labelled example on first arrival; open setup only on request. Selected steps are cumulative commitments, never a safety score.

Marker-like rules separate major sections. Sticky notes carry the setup, leadership decisions, costs, open risks and field notes; directories and detailed work stay in readable rows. Notes use subtle shadows, square corners and limited rotation on wide screens. Do not rotate controls or the staircase geometry. Directory entries can be compact rows. Costs and risks stay visible beside commitment details. Responsive layout preserves all navigation, sharing and export actions. Existing ladder and drawer motion is retained and honours reduced motion. Headings do not animate.

Blog insights explain asset/threat context, layered defence, the difference between buying tools and maintaining practices, and evidence that work is effective. No unverified stories or statistics, and no universal finish line called secure.

## Commitment ladder motion

The ladder is the focal sequence: native scroll scrubs a marker along the staircase and previews cumulative commitments in a sticky desktop scene. Preview is ephemeral; only “Use this level” updates the saved map. Direct step selection pauses scroll previews until the scene is left. A skip link bypasses the scene. Small screens, short windows and reduced-motion preferences use the same staircase with direct selection and no pinned scroll distance. Mobile includes a native labelled level select so names remain readable and selection does not depend on tiny diagram targets.

Budget: one passive scroll listener, at most one requestAnimationFrame per event batch; updates only the SVG marker/path until a level boundary changes. No perpetual rendering loop, scroll interception or extra runtime dependency. State transitions use interruptible 220ms Web Animations; reduced motion removes spatial animation. Content remains visible if animation APIs or scroll-driven enhancement are unavailable.
