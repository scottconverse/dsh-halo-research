# Claude provider repair

The November 14 Halo repair added native executable discovery for Scoop, npm prefixes, and absolute Windows PATH directories. The finder still supports explicit executable overrides and Claude Desktop's CLI cache. It accepts native `.exe` files and does not run shell wrappers.

The Halo Web and Desktop profiles now agree on Opus 5.5, Sonnet 5.5, Haiku 4.5 and Haiku 5.5. The Desktop picker curation script retains those entries. Opus and Sonnet keep their existing effort options, and both Haiku entries omit effort controls. The repair leaves provider defaults, permissions and authentication handling alone. Catalog entries describe available configuration and require the user's Claude account to have access to the corresponding models.

The original work was recorded on `fix/claude-native-discovery-20261114` at `a3a79700`. The November 28 integration exercised 35 mock provider and runtime tests, including native path lookup and shell-wrapper exclusion. It also compared the four Claude entries across the Web profile, Desktop profile and picker curation source. No Claude command or inference ran for the repository integration. The working installation and the existing installer artifact were not changed.
