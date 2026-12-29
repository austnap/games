/*
 * Firebase settings. None of this is secret: it only names the project.
 * firestore.rules decides who can read and change things.
 *
 * editors: SHA-256 (lowercase hex) of each editor's Google email, lowercased.
 * Must match the list in firestore.rules. To get one:
 *   printf %s name@example.com | sha256sum
 */
window.HL_FIREBASE = {
  host: 'Austin',
  config: {
    apiKey: 'AIzaSyBSBAMgiQWIHsEDJQu2kbqADNaG5ZVD55A',
    authDomain: 'house-league-a6acf.firebaseapp.com',
    projectId: 'house-league-a6acf',
    storageBucket: 'house-league-a6acf.firebasestorage.app',
    messagingSenderId: '363065968051',
    appId: '1:363065968051:web:5cb025a4a9ff1f4ef8b7c6'
  },
  editors: ['9af434de8ecf7a30fb81aa1b5d44c24e200ee57a3b4038f8fd23c3adeb1b208e']
};
