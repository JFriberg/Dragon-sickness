# Dragon-sickness, built

This branch is the built game and nothing else: `index.html` and the files it names. It is one
commit, replaced by CI at every push to `main` that passes its tests. `version.json` says which
commit it was built from.

A site serves it as plain files, from any folder: every address in the page is relative to the
page. A site that keeps its games up to date by itself lists it as kind `files`:

```
dragon-sickness   JFriberg/Dragon-sickness   deploy   files
```

The source, and how to play, are on the `main` branch.
