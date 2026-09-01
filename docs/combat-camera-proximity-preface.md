# Camera Proximity — Side-by-Side Preface

Same traversal sequence, same inputs, same geometry — the only variable is boom arm
proximity. At our current default, those actions are near impossible to land: the player
has no visibility on the navmesh below them, so they can't read their own trajectory or
see where a jump lands.

The underlying issue is that one proximity can't serve everything. Move the camera out and
we lose intimacy and the cinematic framing. Bring it in and we lose the ground read, plus
visibility on surroundings in dense areas like a street boxed in by skyscrapers. Cinematics
will always want tighter, gameplay will always want wider, and both are right for their
context.

So proximity needs to be dynamic — driven by what gameplay is actually active. My proposal:
have the camera evaluate the player's current abilities (can they sprint / mantle / vault
right now?) via gameplay tags and BP logic, the way we did it last project. Traversal
available means wide; traversal gated off means we can come in tight and get the cinematic
framing back. LDs get an override for authored scenarios, but as a request into that system,
not volumes scattered everywhere defining proximity by hand.

One thing to avoid: per-ability cameras. We've tried it, and chained traversal turns into
constant camera animation that costs the player the stable perspective they need.

**Ask:** sign-off from cinematics and gameplay on the two presets, and a green light to start
the context logic instead of tuning one global boom length that can't serve both.
