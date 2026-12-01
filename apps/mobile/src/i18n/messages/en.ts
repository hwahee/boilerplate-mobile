/**
 * English message catalog of the APP — the source of truth for its message
 * keys. Every other locale must provide exactly the same keys (enforced by
 * the `Record<MessageKey, string>` annotation on the other catalogs).
 *
 * Why the app has its own catalog instead of using `@shared/i18n`: screen
 * copy is app-specific, and keeping it here means an upstream boilerplate
 * change to the web/server catalog can never collide with it. The shared
 * catalog stays what the SERVER needs (localized API error messages); the
 * few `error.*` keys below are the app's own wording for the same failures.
 *
 * Interpolation uses `{name}` placeholders, resolved by `translate()`.
 */
export const en = {
  'app.title': 'Mobile Boilerplate',

  'tab.todos': 'Todos',
  'tab.settings': 'Settings',

  'common.loading': 'Loading…',
  'common.retry': 'Retry',
  'common.tapToDismiss': 'Tap to dismiss',
  'common.cancel': 'Cancel',
  'common.delete': 'Delete',
  'common.close': 'Close',
  'common.add': 'Add',

  'offline.banner': 'You are offline. Showing the last saved data.',

  'boot.preparing': 'Getting things ready…',
  'boot.ad.label': 'Advertisement',
  'boot.ad.skip': 'Skip ad',

  'maintenance.title': 'Under maintenance',
  'maintenance.defaultMessage':
    'The service is temporarily unavailable while we perform maintenance. Please try again soon.',

  'update.force.title': 'Update required',
  'update.force.body': 'This version of the app is no longer supported. Please update to continue.',
  'update.optional.title': 'Update available',
  'update.ota.body':
    'A new version ({version}) is ready. It only takes a moment — no store visit needed.',
  'update.store.body': 'A new version ({version}) is available on the store.',
  'update.action.ota': 'Update & restart',
  'update.action.store': 'Open store',
  'update.action.later': 'Later',
  'update.downloading': 'Downloading update…',

  'todos.title': 'Todos',
  'todos.createPlaceholder': 'What needs to be done?',
  'todos.createSubmit': 'Add todo',
  'todos.createLabel': 'New todo title',
  'todos.empty': 'Nothing here yet. Add your first todo above.',
  'todos.loadFailed': 'Could not load todos.',
  'todos.writeFailed': 'Your change was not saved. {reason}',
  'todos.filterLabel': 'Filter by status',
  'todos.filter.all': 'All',
  'todos.filter.open': 'Open',
  'todos.filter.done': 'Done',
  'todos.status.open': 'Open',
  'todos.status.done': 'Done',
  'todos.toggleStatus': 'Mark "{title}" as {status}',
  'todos.deleteTodo': 'Delete "{title}"',
  'todos.searchResults': 'Results for “{query}”',
  'todos.searchClear': 'Clear search',
  'todos.searchEmpty': 'Nothing matches “{query}”.',
  'todos.endReached': 'You have reached the end.',
  'todos.loadingMore': 'Loading more…',

  'settings.title': 'Settings',
  'settings.language': 'Language',
  'settings.language.system': 'Device language',
  'settings.appearance': 'Appearance',
  'settings.theme': 'Theme',
  'settings.theme.system': 'Follow device',
  'settings.theme.light': 'Light',
  'settings.theme.dark': 'Dark',
  'settings.design': 'Design',
  'settings.design.standard': 'Standard skin',
  'settings.design.contrast': 'High-contrast skin (high visibility)',
  'settings.design.office': 'Office skin (classic desktop)',
  'settings.design.kids': 'Kids skin (playground · beta)',
  'settings.developer': 'Developer',
  'settings.designSystem': 'Design system gallery',
  'settings.about': 'About',
  'settings.appVersion': 'App version',
  'settings.environment': 'Environment',
  'settings.checkUpdate': 'Check for updates',
  'settings.upToDate': 'You are on the latest version.',

  'palette.recent': 'Recently used',
  'palette.hexLabel': 'Hex value',
  'palette.hexInvalid': 'Use a color like #5b5bd6 or #5b5bd680.',
  'palette.customColor': 'More colors (system picker)',
  'palette.contrastWarning': 'Contrast {ratio}:1 — below the {minimum}:1 minimum.',

  'designSystem.title': 'Design System',
  'designSystem.description':
    'Every token and component in one place. Toggle theme, design variant and language in Settings.',
  'designSystem.colors': 'Color tokens',
  'designSystem.typography': 'Typography',
  'designSystem.buttons': 'Buttons',
  'designSystem.formFields': 'Form fields',
  'designSystem.feedback': 'Feedback',
  'designSystem.dataDisplay': 'Data display',
  'designSystem.colorInput': 'Color input (palette)',
  'designSystem.overlays': 'Overlays (modal · sheet · sidebar)',
  'designSystem.disclosure': 'Disclosure (accordion)',

  'auth.signIn': 'Sign in',
  'auth.signOut': 'Sign out',
  'auth.signedInAs': 'Signed in as {name}',
  'auth.signedOut': 'You are not signed in.',
  'auth.signInMessage':
    "Only members can save things that stay, like todos. You sign in on the member server's page: it opens in the browser and brings you back here when you are done.",
  'auth.continueAsGuest': 'Look around without signing in',
  'auth.signInFailed': 'Sign-in did not finish. You are not signed in — please try again.',
  'auth.noSignIn': 'This server runs without sign-in: everything is open.',
  'todos.guestHint': 'Sign in to add, check off and delete todos.',
  'settings.account': 'Account',

  'error.validation': 'The request contains invalid data.',
  'error.forbidden': 'You are not allowed to do this.',
  'error.notFound': 'The requested resource was not found.',
  'error.unauthorized': 'Please sign in to continue.',
  'error.upgradeRequired': 'This app version is no longer supported. Please update the app.',
  'error.internal': 'An unexpected error occurred. Please try again.',
  'error.network': 'Network error. Check your connection and try again.',
} as const;

export type MessageKey = keyof typeof en;
