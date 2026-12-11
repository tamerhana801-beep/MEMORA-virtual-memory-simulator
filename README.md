# MEMORA | Virtual Memory Lab

An educational operating systems project that demonstrates demand paging and compares FIFO and LRU page replacement policies in an interactive graphical dashboard.

## Run locally

1. Download or clone the repository, then extract it if needed.
2. Open `index.html` in Chrome, Edge, Firefox or another modern browser. No server, installation, or internet access is required.
3. Choose FIFO or LRU, set 1–8 physical frames, and enter 1–80 page numbers (0–99) separated by spaces or commas. Click **Load experiment**.
4. Use Step, Play/Pause, Run all or Reset. The comparison always evaluates the full loaded sequence, not just the executed steps. Export saves completed steps as a CSV.

## Files

- `index.html` — GUI structure.
- `style.css` — responsive dashboard design.
- `simulator.js` — core replacement algorithms and statistics.
- `app.js` — input validation, playback, display and CSV export.
- `test.js` — automated algorithm tests (optional; run `node test.js` if Node.js is installed).
- `DISCUSSION.md` — explanation, example and revision questions.
- `Report.pdf` — add your existing course report before submission; it is not supplied with this starter package.

## Course connection

Operating System Concepts, 9th edition, Silberschatz, Galvin and Gagne: Chapter 1 slides 20–21, 31, 38 (storage, virtual memory, memory management); Chapter 2 slides 4, 6 (GUI, allocation); Chapter 3 slides 7–9 (process states, PCB); Chapter 5 slide 4 (shared-data consistency); Chapter 6 slide 9 (FCFS ordering). FIFO/LRU page replacement, page faults and page tables are implementation extensions, not detailed topics in the supplied slides. FCFS schedules processes; FIFO here replaces pages.

## Model limitations

One process, read-only references, initially empty RAM, no actual operating-system memory access, no TLB, address translation, dirty pages or timing measurements. The backing-store display shows referenced pages that are currently non-resident; actual systems may also keep backing copies of resident pages. The process-state trace is illustrative; no actual scheduler or concurrent processes are implemented. All events execute sequentially, so no mutex is required. Hit/fault percentages count page requests, not CPU utilization or measured performance.

## Demo

Reference string: `7 0 1 2 0 3 0 4 2 3 0 3 2` with 3 frames. FIFO: 10 faults, 3 hits. LRU: 9 faults, 4 hits. Neither policy always wins.
