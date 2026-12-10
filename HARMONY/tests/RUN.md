# Tests (Node 18+; browser tests also need python3, playwright and chromium)

    cd tests
    python3 mkharness.py ../ISUFST-DTR.html && python3 mkui.py ../ISUFST-DTR.html
    node t2.js    # multi-campus permissions (80)        node t6.js   # leave/LWOP, E-201, DTR tracking (83)
    node t3.js    # accounts/kiosk UI (14)               node t7.js   # records + tracking UI, printed forms (18)
    node t8.js    # fingerprint API (35)                 node t9.js   # kiosk default/migration (5)
    node t10.js   # fingerprint parser + matcher (66)
    node fp-calib.js / fp-sweep.js / fp-validate.js      # matcher calibration on synthetic fingers (slow)
    ./run_browser_tests.sh   # real Chromium: fingerprint end-to-end with the mock scanner + layout/overlap audits
