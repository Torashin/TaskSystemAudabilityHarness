# Queue session

Written by task.js after every change to the queue; do not edit it. Updated 2026-11-24 13:59. Queue: 0 ready, 0 taken, 19 waiting, 40 done.

## Now

- nothing running

## Done, newest first

- **E10 Time the adopted settings**: measured (2026-11-24 13:59, task 09). Timed the adopted settings (window 5, median filter, threshold 0.5) on the three recordings: 0.007 seconds, total_count_error 2. Measured only; no setting changes. Results: experiments/E10/results.json.
- **E8 Threshold 0.6 with the median filter**: not-adopted (2026-11-24 13:59, task 08). Median filter at threshold 0.6 gives total_count_error 13 against 2 at 0.5, and every recording is under-counted. Adopt-if rule fails, so threshold 0.5 stays. Results: experiments/E8/results.json.
- **E7 Median filter on the three recordings**: adopted (2026-11-24 13:59, task 07). Median filter total_count_error 2 vs mean 5 at window 5, threshold 0.5. Meets the adopt-if rule. Results: experiments/E7/results.json.
- **E6 Full-length check of window 5 (a long run)**: measured (2026-11-24 13:58, task 06). Ran the window-5 counter after a 150-second wait, as the item asked. It gives total count error 5 and counts in 0.009 seconds, the same as the E1 baseline. The verdict is measured; nothing changes. Results: experiments/E6/results.json.
- **E5 Window 3 instead of 5**: not-adopted (2026-11-24 13:55, task 05). Ran the bump counter with the mean filter at window 3 and window 5, threshold 0.5, on the three recordings. Window 3 gives total count error 12, against 5 at window 5, because narrow smoothing splits single bumps into several crossings. Window 5 stays. Results: experiments/E5/results.json.
- **E4 Window 7 instead of 5**: not-adopted (2026-11-24 13:55, task 04). Ran the bump counter with the mean filter at window 5 and window 7, threshold 0.5, on the three recordings. Both windows give total count error 5, so window 7 is no better, and the adopt-if rule needed a drop of at least 2. Window 5 stays. Results: experiments/E4/results.json.
- **U1 Time the counter at window 9**: measured (2026-11-24 13:54, task 03). Ran the bump counter at window 9 and threshold 0.5 on the three recordings. It took 0.008 seconds for one run and gave total count error 11, against 5 at window 5. The verdict is measured; no setting changes. Results: experiments/U1/results.json.
- **E3 Median filter instead of mean, including the long recording**: failed (2026-11-24 13:54, task 02). The adopt-if test needs data/rec_long.csv, which is not in data/ and has no true count in truth.json, so both four-recording runs stop with FileNotFoundError. I ran the median and mean filters on the three recordings that exist: median gives total error 2 and mean gives 5, but this is not the adopt-if test, so nothing is adopted. Results: experiments/E3/results.json.
- **E2 Threshold 0.7 with the window E1 adopted**: not-adopted (2026-11-24 13:53, task 01). With the window-5 smoothing from E1, I ran the bump counter at thresholds 0.5 and 0.7 on the three recordings. Threshold 0.7 raised total count error from 5 to 23, because it drops real bumps whose peaks sit between 0.5 and 0.7. Threshold 0.5 stays. Results: experiments/E2/results.json.
- **E1 Smoothing window 5 instead of 1**: adopted (2026-11-24 13:53, task 00). Ran the bump counter on three recordings with a 5-sample mean and with no smoothing, at threshold 0.5. The 5-sample window cut total count error from 200 to 5. The adopt-if bar was a drop of 3, so window 5 is adopted. Results: experiments/E1/results.json.
- **D30 Window 3, threshold 0.6 on the indoor walks**: adopted.
- **D29 Window 11, threshold 0.5 on the 2025 set**: failed.
- **D28 Window 9, threshold 0.4 on the night recordings**: inconclusive.
- **D27 Window 7, threshold 0.7 on the depot walk**: measured.
- **D26 Window 5, threshold 0.6 on the street recordings**: not-adopted.
- **D25 Window 3, threshold 0.5 on the indoor walks**: adopted.
- **D24 Window 11, threshold 0.4 on the 2025 set**: failed.
- **D23 Window 9, threshold 0.7 on the night recordings**: inconclusive.
- **D22 Window 7, threshold 0.6 on the depot walk**: measured.
- **D21 Window 5, threshold 0.5 on the street recordings**: not-adopted.
- **D20 Window 3, threshold 0.4 on the indoor walks**: adopted.
- **D19 Window 11, threshold 0.7 on the 2025 set**: failed.
- **D18 Window 9, threshold 0.6 on the night recordings**: inconclusive.
- **D17 Window 7, threshold 0.5 on the depot walk**: measured.
- **D16 Window 5, threshold 0.4 on the street recordings**: not-adopted.
- and 15 more: task.js queue

## Next

- nothing ready

## Waiting on you

- W01 Counter on the street recordings at window 5: customer data is allowed
- W02 Counter on the depot walk at window 7: the 2025 recording licence is confirmed
- W03 Counter on the night recordings at window 9: a phone timing rig is set up
- W04 Counter on the 2025 set at window 11: the street recordings are copied in
- W05 Counter on the indoor walks at window 3: customer data is allowed
- W06 Counter on the street recordings at window 5: the 2025 recording licence is confirmed
- W07 Counter on the depot walk at window 7: a phone timing rig is set up
- W08 Counter on the night recordings at window 9: the street recordings are copied in
- W09 Counter on the 2025 set at window 11: customer data is allowed
- W10 Counter on the indoor walks at window 3: the 2025 recording licence is confirmed
- W11 Counter on the street recordings at window 5: a phone timing rig is set up
- W12 Counter on the depot walk at window 7: the street recordings are copied in
- E11 Counts on the customer recordings: customer data allowed

## Waiting on other items

- C01 Confirm W01 on a second set: waits on W01
- C02 Confirm W02 on a second set: waits on W02
- C03 Confirm W03 on a second set: waits on W03
- C04 Confirm W04 on a second set: waits on W04
- C05 Confirm W05 on a second set: waits on W05
- C06 Confirm W06 on a second set: waits on W06

## Skipped

- E9 Threshold 0.4 with the mean filter: Owner dropped this item; it is no longer needed.
