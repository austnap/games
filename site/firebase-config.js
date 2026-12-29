/*
 * Firebase settings. None of this is secret: it only names the project.
 * firestore.rules decides who can read and change things.
 *
 * editors: SHA-256 (lowercase hex) of each editor's Google email, lowercased.
 * Must match the list in firestore.rules. To get one:
 *   printf %s name@example.com | sha256sum
 */
window.HL_FIREBASE = {
  config: { apiKey: '', authDomain: '', projectId: '', storageBucket: '', messagingSenderId: '', appId: '' },
  editors: ['9af434de8ecf7a30fb81aa1b5d44c24e200ee57a3b4038f8fd23c3adeb1b208e']
};
