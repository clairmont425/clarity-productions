# Camera Proximity — Side-by-Side Preface

**What you're looking at:** the same traversal test cases run at two different boom arm
proximities. These are two separate takes, so the inputs aren't frame-identical — treat it as
an approximation of the same run, not a controlled A/B. The point comes through anyway: at our
current default proximity, those traversal actions are near impossible to perform reliably.

## The core problem

- **Tight camera kills the ground read.** The player has no visibility on the navmesh below
  them, so they can't see their trajectory — where a jump starts, where it lands, or whether
  there's anything under their feet to land on. They're committing to actions they can't see
  the outcome of.
- **Tight camera also hides the open world.** In dense areas — a street boxed in by
  skyscrapers — it costs the player visibility on their surroundings and the routes through them.
- **But wide costs us what tight buys.** Move the camera off the hero and we lose intimacy;
  the player starts to feel detached and the framing gets less cinematic.

This is the same tension we hit every project: cinematics pushes for tighter FOV and a closer
camera, gameplay pushes for a wider third person for visibility. Both are right for their
context. **One proximity cannot serve everything, so it needs to be dynamic — driven by
whatever gameplay is currently active.**

## Proposed plan

1. **Drive proximity from gameplay context, not a global default.** Last project we used
   gameplay tags, player abilities, and BP logic to tell the camera what the boom arm's
   translate/composition should be. I want to start to define that layer now.
2. **Evaluate the player's current ability set.** Can they sprint / mantle / vault right now?
   Then they need feet and navmesh visibility — go wide. Are those gated off for this scenario?
   Nothing to read on the ground — come in tight and get the cinematic framing back. We drove
   this off gameplay tag logic before — **is there something equivalent on our player we can
   query? Abilities?** That's the first thing I'd want to identify.
3. **Give Level Designers/Mission Designers a real override, through the same system.** For authored scenarios where the
   player deliberately doesn't have the traversal kit, designers should be able to request the
   tighter camera. But as a prioritized request into the resolver — not volumes scattered
   across the map as the mechanism. Hand-authored proximity will drift, leave holes, and make
   the camera's behavior impossible to reason about.

## What to avoid

Per-ability cameras — a vault camera, a mantle camera. We've tried it and it doesn't hold up:
chained traversal produces a constant stream of camera animation, and the player loses the
stable perspective on their surroundings that traversal depends on. One damped blend per
meaningful state change, not one per ability activation.

## The ask

I'd like to land on our default traversal boom arm distance, along with what we called the
"interior" boom arm distance — the tighter one, reserved for player walk-only move-sets. The
default matters more than it looks: it's the value every override camera transitions from, so
it sets the blend delta into finishers, the interior camera, and anything else we layer on. If
the default keeps moving, every one of those transitions changes underneath us — so we need to
define it and hold it constant. Once those two are agreed on, I'd like a green light to start
defining the context logic, rather than continuing to tune one global boom length that can't
serve both cases.
