#!/usr/bin/env python3
# Booboink Universal Edition · micv389 · v2.0.0 — Fork von SlimeCodex/Booboink (MIT)
"""Backwards-compatible HTTPS LAN server wrapper — delegates to booboink.py."""
import sys
from booboink import main

if __name__ == "__main__":
    if len(sys.argv) == 2 and sys.argv[1].isdigit():
        sys.argv = [sys.argv[0], "--lan", "--https", "--port", sys.argv[1]]
    elif "--https" not in sys.argv:
        sys.argv.extend(["--lan", "--https"])
    main()
