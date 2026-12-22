# Local synthetic Git reproduction
Executed in local container, no external network or repository writes. Git 2.47.3. Exact shell replay (temporary path and generated hashes vary):
```sh
set -eu
export GIT_CONFIG_NOSYSTEM=1 GIT_CONFIG_GLOBAL=/dev/null
D=$(mktemp -d); trap 'rm -rf "$D"' EXIT
cd "$D"
git --version
git init -q -b main full
git -C full -c user.name=Fixture -c user.email=fixture@example.invalid commit -q --allow-empty -m A
git -C full -c user.name=Fixture -c user.email=fixture@example.invalid commit -q --allow-empty -m B
git -C full branch witness
git -C full -c user.name=Fixture -c user.email=fixture@example.invalid commit -q --allow-empty -m C
B=$(git -C full rev-parse witness); C=$(git -C full rev-parse main)
git clone -q --depth=1 --no-single-branch "file://$D/full" shallow
printf 'B=%s\nC=%s\n' "$B" "$C"
git -C shallow rev-parse --is-shallow-repository
printf 'shallow boundaries:\n'; cat shallow/.git/shallow
printf 'retained B type:\n'; git -C shallow cat-file -t "$B"
printf 'raw C:\n'; git -C shallow cat-file -p "$C"
set +e
git -C shallow merge-base --is-ancestor "$B" "$C"; echo "shallow exit=$?"
git -C full merge-base --is-ancestor "$B" "$C"; echo "full exit=$?"
```
Observed: B=18da40321d0c708eabe194cbb1f4011d21d79e03; C=805bfec42e970857d69f9b0f75eb9c36bad6d293. Shallow repository true; both IDs in shallow boundaries; B type commit; raw C parent equals B. Shallow exit=1; full exit=0. Raw C tree 4b825dc642cb6eb9a060e54bf8d69288fbee4904, synthetic author/committer Fixture <fixture@example.invalid>, timestamp 1797948506 +0000, message C.
This confirms a false negative relative to full fixture even when both endpoints and the direct parent ID are retained. It is not a general Git conformance or security test. No physical timing claimed. Git source credit: git/git@c44beea485f0f2feaf460e2ac87fdd5608d63cf0:Documentation/technical/shallow.adoc; https://git-scm.com/docs/shallow.
