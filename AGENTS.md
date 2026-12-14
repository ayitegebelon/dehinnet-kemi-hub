# Project architecture
- Keep interface translations in the language context and its local catalog; use `t` for semantic keys and `tx` for localized content so all three languages share one selection.
- Dashboard and profile counters read user-scoped experiment and safety-analysis records; retired learning tables are not part of the active interface.
- Filter retired learning notifications in both fetched and real-time feeds before calculating unread counts so old events cannot reappear.
- Wait for persisted authorization roles to load before redirecting away from administration; an unresolved role lookup is not a denied role.
