# Individual DTR (CSC Form 48): single-page layout, logs table in two columns

**Layout.** Header, personnel details, certification, employee signature line and the one signatory ("Verified as to prescribed
office hours / In-Charge") appear **once**. Only the **DTR Logs table** (days 1-31 with totals) is shown **twice, identical, side by
side**, separated by a dashed cut line. The "Approved" signatory stays removed.

- **On screen:** logs in two columns above 1180px, stacked below that. 13px minimum font kept.
- **Printing:** exactly **one page per personnel** (A4, Letter, Legal; 8mm margins). "Print Class DTRs" prints one page per employee.
- **Tests:** `tests/dtr_layout_test.py` (24 checks) - page counts, long names, 28-day month, bulk print, screen widths.
  Not tested on a physical printer.
