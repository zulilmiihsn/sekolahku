/**
 * Server-side query helpers for public pages. Page components consume
 * these instead of calling Supabase (or the app's own API routes)
 * directly, keeping data-access concerns out of the view layer.
 *
 * Implementations are split by data source behind this stable barrel:
 * `settingsQueries` (Setting key/value) and `contentQueries` (entity
 * tables). Import from this module, not the submodules.
 */
export * from './queries/contentQueries'
export * from './queries/settingsQueries'
