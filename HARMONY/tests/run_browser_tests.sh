#!/bin/sh
# Real-browser tests. Needs: python3 + playwright + chromium, node. Run from this folder.
cd "$(dirname "$0")"
python3 mkbrowser.py ../ISUFST-DTR.html test.html >/dev/null
pkill -f fp-mock-bridge 2>/dev/null; pkill -f "http.server 8080" 2>/dev/null
node ../tools/fp-mock-bridge.js 8787 >/dev/null 2>&1 &
python3 -m http.server 8080 --bind 127.0.0.1 >/dev/null 2>&1 &
sleep 1.5
mkdir -p /tmp/shots
python3 e2e_fp.py && python3 dtr_layout_test.py test.html && python3 layout_audit.py test.html && python3 dialog_audit.py test.html
rc=$?
pkill -f fp-mock-bridge 2>/dev/null; pkill -f "http.server 8080" 2>/dev/null
exit $rc
