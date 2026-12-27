# Project architecture
- Keep interface translations in the language context and its local catalog; use `t` for semantic keys and `tx` for localized content so all three languages share one selection.
- Dashboard and profile counters read user-scoped experiment and safety-analysis records; retired learning tables are not part of the active interface.
- Filter retired learning notifications in both fetched and real-time feeds before calculating unread counts so old events cannot reappear.
- Wait for persisted authorization roles to load before redirecting away from administration; an unresolved role lookup is not a denied role.

- Interactive science activities use three.js and the `3d-game` skill; read the skill before rendering or performance changes, because subtle graphics failures need its checks.
- Keep activity configuration and pure progression rules in `src/activities`, separate from the renderer; preserve stable identities for similar entries so safety and progress cannot overlap.
- Virtual activity progress extends user-owned experiment records; never restore retired learning tables for activity knowledge checks.
