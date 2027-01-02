/* Leave blank to run on one device with no accounts.
   To turn on accounts, put the Supabase project URL and its PUBLISHABLE key here. Never the secret key.
   signIn: false hides accounts but keeps the live board. Change it to true once sign-in emails work. */
window.DRAFT_CONFIG = { url: 'https://hpqhwhpmvyhrxigepwpb.supabase.co', key: 'sb_publishable_Y3zLpjQLNMimWCVoBSVhbw_NbrxSSdM', signIn: true,
  /* Sign-in buttons to show: 'google', 'apple', 'azure' (Microsoft). List only the ones set up in Supabase. emailCodes: false hides the emailed code. */
  providers: [], emailCodes: true };
