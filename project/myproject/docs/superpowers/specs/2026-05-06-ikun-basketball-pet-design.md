# IKun Basketball Codex Pet Design

## Goal

Create an original Codex Pet named `ikun-basketball`: a cute chibi, meme-inspired basketball pet with grey center-part hair, a yellow face, red cheeks, black top, overalls-inspired lower outfit, and basketball-focused movement.

The pet should be recognizable as an IKun-style basketball meme character without directly copying the provided reference image. The final package should be suitable for local Codex Pet use and later sharing.

## Output

The pet package will live in `pets/ikun-basketball/` and include:

- `pet.json`
- `spritesheet.webp`
- Optional `preview.html` for quick local visual inspection

## Codex Pet Format

The spritesheet will follow the common Codex Pet layout:

- Canvas: `1536x1872`
- Grid: `8` columns by `9` rows
- Frame size: `192x208`
- Background: transparent
- Format: WebP

Rows map to these animation states:

1. Idle
2. Run right
3. Run left
4. Waving
5. Jumping
6. Failed
7. Waiting
8. Running
9. Review

## Character Design

The character is an original Q-style pixel pet:

- Rounded yellow head and face
- Grey center-part hair with chunky pixel locks
- Large expressive eyes
- Red cheek circles
- Small rounded mouth/beak-like expression for meme charm
- Black top
- Grey-white pants with subtle overalls/basketball outfit cues
- Basketball as the main prop

The visual direction should combine:

- Q-version chibi proportions
- Meme-like IKun basketball energy
- Black-and-white pixel styling accents
- Anime-inspired expression and hair
- Basketball dribbling as the core motion identity

## Animation Design

Each row has 8 frames:

- Idle: holds or leans on the basketball, with blinking and a small bounce.
- Run right: moves right while dribbling the basketball.
- Run left: mirrored movement while dribbling the basketball.
- Waving: performs a small sing-and-dance style wave.
- Jumping: jumps upward into a basketball shot pose.
- Failed: misses the ball or gets bonked by it, with a surprised expression.
- Waiting: spins the basketball or lightly taps it while waiting.
- Running: fast in-place dribble with more energetic body motion.
- Review: studies code or a small screen while the basketball bounces nearby.

## `pet.json` Metadata

Use concise metadata:

- `id`: `ikun-basketball`
- `displayName`: `IKun Basketball`
- `description`: `A chibi basketball meme pet with dribbling animations.`
- `spritesheetPath`: `spritesheet.webp`

If the local Codex Pet loader expects additional keys, add only the required compatibility fields after inspecting available examples.

## Implementation Notes

Use generated bitmap art for the spritesheet rather than directly tracing the reference image. Keep a consistent silhouette across frames so the pet does not jitter visually.

Frame content should remain inside the `192x208` cell with enough transparent padding to avoid clipping during movement. The basketball should be large enough to read at small desktop-pet sizes.

## Acceptance Criteria

- `pet.json` is valid JSON.
- `spritesheet.webp` exists and is exactly `1536x1872`.
- The spritesheet has transparent background.
- The character appears consistently across all 72 frames.
- Movement rows clearly communicate basketball dribbling or basketball action.
- The design is original and not a direct copy of the reference image.
- A local preview can show individual frames or animations for inspection.
