# Interactive 3D Projects and Recipes

## Scope
Upgrade the existing Projects and Recipes sections in place. Preserve all 25 project entries and all four built-in recipes, including names, descriptions, categories, durations, difficulty, translations and existing user data. Keep unrelated safety tools, authentication, administration and navigation intact. Do not restore courses, certificates or the retired quiz system.

Include short knowledge checks only inside the new virtual activities, as the user approved. Do not connect them to retired courses, certificates, quiz tables, scores or notifications.

## Confirmed review findings
- Projects combines 15 primary entries and 10 local-material entries: 25 total. Three identifiers are duplicated between collections: wood-ash-soap, casein-plastic and bioethanol. Preserve the separate entries while assigning stable distinct activity identities.
- The current project equipment display is animated HTML/CSS, not an interactive WebGL environment.
- Projects currently unlocks an instructions tab rather than entering an interactive activity.
- Recipes writes `projectStartContext`, whereas the shared checklist reads `project_start_context`; the checklist returns to Projects rather than Recipes.
- Recipes advertises 50+ recipes but has four built-in entries. The live recipes table currently has no rows. Preserve the built-in inventory and report loading failures separately rather than silently treating errors as empty data.
- The app already includes React 18, Three.js, React Three Fiber 8 and Drei 9; reuse these versions.
- Lovable Cloud is now healthy. Its experiments table stores experiment status and recipe references but has no dedicated structured activity stages or project identity fields. Inspect policies and constraints before choosing the smallest progress extension.
- Existing activity content includes actionable preparation steps. Retain source records and metadata, but do not expose hazardous procedures, quantities, temperatures or mixing sequences in the new student-facing experiences.

## Stage 1 — Inventory and safety foundation
1. Create an explicit manifest covering the 25 original project entries and four built-in recipes.
2. Give similar projects distinct stable identities without merging or renaming their visible titles. Ensure safety verification cannot carry over between separate activities or accounts.
3. Define localized conceptual explanations and scientific limitations. Preserve original descriptions; replace hazardous operational instruction displays with safe conceptual content.
4. Correct the recipe count dynamically and retain current access rules. Do not silently unlock premium recipes.

## Stage 2 — Shared activity system
1. Add a lazily loaded activity screen within the existing application, reached from both libraries.
2. Share camera rotation, zoom, reset, selectable objects, inspection panels, help, fullscreen where supported, simulation playback and replay.
3. Provide guided and free modes, compact mobile panels, keyboard-accessible object selection and reduced-motion support.
4. Adapt rendering resolution, shadows and effects to device capabilities and measured performance, with an explicit quality selector.
5. Supply a usable interactive lightweight alternative for unavailable WebGL or rendering errors; never leave a permanent loading indicator.
6. Add narration, subtitles, separate sound-effect controls and muted-by-default playback. Check language voice availability; clearly disclose unavailable voices and retain translated subtitles rather than using a wrong-language voice. Evaluate available narration generation before promising Amharic or Oromo speech on every device.

## Stage 3 — Fully interactive reference environments
### Water Filtration from Clay & Charcoal
Build a dedicated water-science workbench with transparent filtration equipment, clay, charcoal, sand, gravel, sample containers and an observation station. Allow object inspection and camera manipulation. Animate conceptual particle separation, adsorption and water flow with play, pause and replay. Explain porosity and filtration limitations. Always show that clear water is not proof of safe drinking water.

### Basic Cold Process Soap
Build a dedicated soap-science workbench with virtual oil samples, demonstration vessels, a soap sample and product inspection. Connect the laboratory view to molecular views of triglycerides, saponification, surfactants and micelles. Keep all activity interactions conceptual: no lye quantities, handling procedures, mixing instructions or real-world operating conditions.

Test both references before using the framework for the rest of the inventory.

## Stage 4 — Remaining distinct environments
Create individual scene configurations, objects, scientific animations, explanations and guided stages for the other 24 projects and three recipes. Similar projects remain separate with different emphasis and environments. A common renderer does not count as distinct content. Track each activity independently as implemented and tested; do not report all 29 complete until verified.

## Stage 5 — Checklist and persistent sessions
1. Use one typed start context with activity kind, stable identity and validated return destination.
2. After the correct checklist, enter the actual activity. Cancellation returns to the originating library.
3. Keep safety review specific to the signed-in user and activity; validate expiry at use time, not only on initial load.
4. Persist activity start, mode, completed guided stages, activity-specific knowledge checks, explored animations and resume point in Lovable Cloud. Inspect existing policies and constraints first; extend existing experiment records where appropriate instead of recreating learning tables.
5. Opening an activity never marks it complete. Save errors must be visible; keep the activity usable and allow retry.
6. Restore the most recent unfinished session and show truthful progress.

## Stage 6 — Verification and polish
- Test manifest cardinality, unique identities, checklist isolation/expiry, return destinations and completion rules with retained unit tests.
- Exercise both reference activities in the signed-in running app: select objects, change modes/views, control animation, return and resume, and switch all three languages.
- Test every activity route/configuration and all recipe entries, preserving premium access.
- Verify rendering fallback, loading/save errors, reduced motion, desktop and mobile layouts.
- Check saved progress and user-scoped access using actual Cloud rows and signed-in app checks.
- Read the compilation results after the final changes and fix reported errors.
- Keep the prior live dashboard/profile/admin count-verification task until separately exercised; Cloud health alone does not finish that task.

## Technical details
- Keep the existing React Router, language context/catalog, authentication and Three.js dependencies.
- Separate activity manifests and pure progression logic from rendering; use per-frame refs rather than React state updates.
- Keep graphics/audio resources disposable and bound resolution/draw-call budgets.
- Use project-compatible assets and accurate modeled equipment; inspect models and licensing before importing. Do not upload user content to external services without permission.
- Any required schema extension uses authenticated user ownership, row-level security and no anonymous access; verify existing policies first.

## Delivery report
Report completed stages and individually verified environments, remaining environments, preserved existing features, available narration languages, graphics/device limitations and checks still outstanding. This review alone does not claim any new 3D environment has been implemented.
