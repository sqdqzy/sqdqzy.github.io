"""Upload files to the sqdqzy.github.io repo through the GitHub Contents API.

Usage:  python3 _upload_files.py <local_path> <remote_path> [...]

Each local path is base64-encoded and PUT to repos/<repo>/contents/<remote_path>.
Existing blobs are updated in place (their current sha is fetched first).
"""
import base64
import json
import os
import subprocess
import sys
import tempfile

REPO = "sqdqzy/sqdqzy.github.io"
BRANCH = "main"


def gh(args, stdin_file=None):
    return subprocess.run(
        ["gh", "api"] + args,
        capture_output=True, text=True, errors="replace",
    )


def upload(local, remote):
    if not os.path.exists(local):
        print("SKIP  (missing local)  %s" % local)
        return False
    with open(local, "rb") as f:
        raw = f.read()

    body = {
        "message": "chore: update %s" % remote,
        "content": base64.b64encode(raw).decode("ascii"),
        "path": remote,
        "branch": BRANCH,
    }

    probe = gh(["repos/%s/contents/%s" % (REPO, remote), "--jq", ".sha // empty"])
    sha = (probe.stdout or "").strip()
    if sha:
        body["sha"] = sha

    tmp = os.path.join(tempfile.gettempdir(), "_a7_body.json")
    with open(tmp, "w", encoding="ascii") as f:
        json.dump(body, f)

    r = gh(["--method", "PUT",
            "repos/%s/contents/%s" % (REPO, remote),
            "--input", tmp])
    os.remove(tmp)

    ok = r.returncode == 0
    size = len(raw)
    print("%-5s %-34s %8d bytes%s" % (
        "OK" if ok else "FAIL", remote, size,
        "  (update)" if sha else "  (new)"))
    if not ok:
        print("      ", (r.stderr or r.stdout).strip()[:200])
    return ok


def delete(remote):
    probe = gh(["repos/%s/contents/%s" % (REPO, remote), "--jq", ".sha // empty"])
    sha = (probe.stdout or "").strip()
    if not sha:
        print("SKIP  (not found)       %s" % remote)
        return False
    r = gh(["--method", "DELETE",
            "repos/%s/contents/%s" % (REPO, remote),
            "-f", "message=chore: remove stale file",
            "-f", "sha=" + sha, "-f", "branch=" + BRANCH])
    ok = r.returncode == 0
    print("%-5s %-34s" % ("OK" if ok else "FAIL", remote))
    if not ok:
        print("      ", (r.stderr or r.stdout).strip()[:200])
    return ok


if __name__ == "__main__":
    args = sys.argv[1:]
    if not args:
        sys.exit(__doc__)
    allok = True
    for a in args:
        if a.startswith("-"):
            delete(a[1:])
        else:
            local, remote = a.split("::")
            allok &= upload(local, remote)
    sys.exit(0 if allok else 1)
