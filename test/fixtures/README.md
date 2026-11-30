Reconstructed, not captured. The full DOM couldn't be exported, so these were
rebuilt by hand from the ancestor chains, ids, classes and data-*/role/href
attributes recorded on live google.com result pages on 2026-11-30.

- row.html, locked.html, videos-hidden.html: the path from #taw/#botstuff down
  to the SafeSearch element follows what was recorded. Wrappers such as `.menu`
  in row.html and the exact position of the Learn more link inside `.mnr-c`
  are guesses.
- clean.html is synthetic: a normal results page plus a decoy
  `data-key="off"` button, for the "nothing else is hidden" tests.

When Google changes the page, re-record the chains and update these.
