# Camera Proximity — Side-by-Side Preface & Proposed Next Steps

## What you're looking at

This is the same traversal sequence, run twice, with the only variable being boom arm
proximity. Left/right are identical inputs and identical geometry — the only thing that
changed is how far the camera sits off the hero.

The takeaway is immediate: at our current default proximity, those traversal actions are
near impossible to perform reliably. This isn't a polish note or a feel preference. At the
tight boom length the player has no visibility on the navmesh below them, so they can't read
their own trajectory — where a jump starts, where it lands, or whether there's anything
under their feet to land on. The player is being asked to commit to a traversal action they
can't see the outcome of.

## The real problem: one size cannot fit all

Camera proximity is not a value we can solve once and ship globally.

- **Pull the camera out and we lose intimacy.** The hero shrinks, the framing flattens, and
  the player starts to feel detached from the character. It's a less cinematic view, full stop.
- **Push the camera in and we lose legibility.** Traversal breaks (above), and in dense open
  world — a street boxed in by skyscrapers — a tight camera actively hides the player's
  surroundings and the routes through them.

This is the same tension we've had on every project: cinematics pushes for a tighter FOV and
a closer camera; gameplay pushes for a wider third person for visibility. Both sides are
right for their context. The mistake is picking a winner and applying it everywhere.

**Proximity needs to be dynamic and driven by whatever gameplay is currently active.**

## What I think we should build

On our last project we solved this with a combination of gameplay tags, player abilities, and
BP logic that gave the gameplay camera context for what the boom arm's translation and
composition should be. I think we start building that same layer now, and I think we start
this sprint.

The core idea: **the camera asks the gameplay state what the player can currently do, and
picks its proximity from that.** Can the player sprint, mantle, vault right now? Then they
need feet and navmesh visibility — go wide. Are those abilities gated off for this scenario?
Then there's nothing to read on the ground — we can afford to come in tight and get the
cinematic framing back.

Two design constraints I want to hold us to:

1. **Don't lean on level designers dropping volumes everywhere to define proximity.** Volumes
   should be an override for authored moments, not the mechanism the system is built on. If
   proximity is authored by hand across the whole map, it will drift, it will have holes, and
   nobody will be able to reason about why the camera is doing what it's doing. Drive it from
   a state machine / gameplay tags evaluating real conditions instead.
2. **Do give LDs a real override.** For scenarios where the player deliberately doesn't have
   the traversal kit that requires the wide camera, designers should be able to request the
   tighter camera and get it. That's a legitimate, common case and the system should serve it
   as a first-class request, not a hack.

## The approach I want us to avoid

Giving each traversal ability its own camera proximity — a vault camera, a mantle camera, and
so on. We've tried it. It doesn't hold up: chaining traversal actions produces a stream of
camera animation, and the player loses the constant, stable perspective on their surroundings
that traversal depends on in the first place. The cure ends up worse than the disease.

One blend per meaningful state change, damped. Not one per ability activation.

## Immediate next steps

1. **Lock two proximity presets** — a wide "traversal enabled" default and a tight
   "traversal restricted / cinematic" preset — with cinematics and gameplay both signed off on
   the actual values. This is the conversation the video is meant to start.
2. **Stand up the camera context resolver**: gameplay tags + current ability grants evaluated
   into a single requested camera state, with one owner for the blend.
3. **Prototype against the exact sequence in this video** so we can prove the transition reads
   correctly under real traversal, not in isolation.
4. **Add the designer override** as a prioritized request into the same resolver — same code
   path, not a parallel system.

What I need from this review: agreement on the two presets, and a green light to start the
resolver logic rather than continuing to tune a single global boom length that can't serve
both use cases.
