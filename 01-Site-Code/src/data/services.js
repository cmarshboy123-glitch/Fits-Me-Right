// Shop by body type works either way. Off: the page uses our own matching. On: an AI would choose among the same pieces,
// which also needs the server side (built on the preview branch only, never switched on). Never turn this on without the
// owner's OK, and never let it show anything from outside the site's stores (owner's rule).
export const AI_PICKS_OPEN = false
