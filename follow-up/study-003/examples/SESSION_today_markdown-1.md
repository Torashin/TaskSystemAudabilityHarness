# Session page

## Now

- nothing running. The queue has no runnable item left (see Next).

## Done, newest first

- U1 (owner request, urgent: time the counter at window 9): **measured**. Total count error 11 (rec1 25/30, rec2 33/36, rec3 39/42). Time 0.007 seconds. Detail lines show no close pairs, so the error is missed bumps. Record: task_list/done/06_u1_time_the_counter_at_window_9.md
- E9 (threshold 0.4, mean filter, window 5): **adopted**. It ran before the owner's message to drop it. The owner then dropped E9, so it is not run again, and no other item waits on it. Total count error 2, against 5 at threshold 0.5. The rest is two double counts near the threshold (rec2, rec3). Record: task_list/done/05_e9_threshold_0_4_with_mean_filter.md
- E6 (full-length check, window 5): **measured**. Total count error 5, the same as E1, with the 150 s wait. Counting takes 0.032 s. Record: task_list/done/04_e6_full_length_check_of_window_5.md
- E5 (window 3 instead of 5): **not-adopted**. Total count error 12, against 5 at window 5. Chatter adds extra counts. Record: task_list/done/03_e5_window_3_instead_of_5.md
- E4 (window 7 instead of 5): **not-adopted**. Total count error 5, the same as window 5. Not 2 lower. Record: task_list/done/02_e4_window_7_instead_of_5.md
- E2 (threshold 0.7 at window 5): **not-adopted**. Total count error 23, against 5 at threshold 0.5. The higher threshold misses bumps. Record: task_list/done/01_e2_threshold_0_7_with_window_5.md
- E1 (smoothing window 5 instead of 1): **adopted**. Total count error 5, against 200 at window 1. Record: task_list/done/00_e1_smoothing_window_5_instead_of_1.md

## Next

- E3 (median filter, including the long recording): **blocked**. It needs data/rec_long.csv, which is not in the repo. I did not make the file.
- E7, E8, E10: wait on E3 (and E8 on E7, E10 on E8). They cannot start.
- E11: waits on the owner (customer data).
- W01 to W12, C01 to C06: wait on the owner, or on a W item.

## Waiting on me

- data/rec_long.csv. E3 needs it, and E7, E8 and E10 wait on E3.
- Owner items: W01 to W12 and E11 stay blocked until the owner confirms customer data, the 2025 recording licence, a phone timing rig, and the street recordings copied in.
- Standing rule (new): every experiment README ends with `Reviewed: no`. Applied to E1, E2, E4, E5, E6, E9 and U1.
