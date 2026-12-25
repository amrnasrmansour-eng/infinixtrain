/* Infinix Academy KSA: this site no longer saves a copy on the phone.
   A version of Dec 25, 2026 did, through this file. This one removes that copy and then itself, so those phones open the plain site.
   Leave the file here: a phone that opened that version needs to find it the next time it comes online. */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("ia-")) await caches.delete(k);
  await self.registration.unregister();
})()));
