# Discussion preparation

## 30-second introduction

MEMORA is a graphical simulation of virtual memory. It models a single process requesting pages from a virtual address space larger than physical RAM. When a requested page is present, it is a hit. When it is missing, a page fault occurs and the page is loaded into a free frame, or replaces a resident page if memory is full. The simulator implements FIFO and LRU, visualizes the page table and RAM, and compares fault counts for identical workloads.

## Algorithm flow

1. Initialize all frames to null (empty) and both counters to zero.
2. Read the next page from the reference string.
3. Search RAM with indexOf(page). If found, count a hit.
4. Otherwise count a fault; use a free frame if available.
5. If RAM is full, FIFO selects the smallest loadedAt timestamp; LRU selects the smallest lastUsed timestamp.
6. Load the page; update its arrival timestamp on load and access timestamp on every reference.
7. Save a copy of the RAM snapshot and update the display.

## Worked example

Use two frames and sequence `1 2 1 3`.

| Request | FIFO RAM | LRU RAM | Result |
|---|---|---|---|
| 1 | 1, empty | 1, empty | Fault |
| 2 | 1, 2 | 1, 2 | Fault |
| 1 | 1, 2 | 1, 2 | Hit |
| 3 | 3, 2 | 1, 3 | Fault |

Both have three faults, but FIFO evicts page 1 because it arrived first. LRU evicts page 2 because page 1 was accessed more recently. Try requesting page 1 next to see a difference in fault counts.

## Questions and answers

**What is virtual memory?** It allows execution without the entire process being resident in physical memory at once.

**Page vs frame?** A page is a fixed-size block of virtual memory; a frame is a fixed-size slot in physical memory of the same size.

**What is a page fault?** In this model, a request for a valid page not currently in RAM. The OS would handle the fault and load the page before resuming execution.

**What is the page table?** A mapping from virtual page number to physical frame, including residency information. In this model, it is derived from the frame array.

**Why does FIFO ignore hits when choosing a victim?** It uses arrival order, not access order.

**Why does LRU update lastUsed even on a hit?** To record that the page was recently accessed.

**Does a fault always evict a page?** No. It can use an empty frame.

**Why is disk I/O related to process states?** A fault that needs disk I/O can block the process until the page is available; it can then become ready and later resume. Our display illustrates these states, not real CPU scheduling.

**How is the project related to synchronization?** Real concurrent updates to memory metadata require coordination. Our simulator processes one reference at a time on JavaScript's event loop, so it does not implement locks or semaphores.

**What is the difference between FCFS and FIFO?** FCFS chooses the next process to run on the CPU; our FIFO policy chooses which resident page to evict.

**Is LRU always better?** No. Results depend on the access sequence and frame count. LRU uses temporal locality; FIFO is simple but may remove frequently used pages.

**How are statistics calculated?** Fault rate = faults / completed requests × 100. Hits + faults = completed requests.

**Why JavaScript?** It makes a portable GUI with no installation, separates the simulation logic from its visual presentation, and processes the sequence one request at a time.

**Complexity?** Each step scans up to F frames, so O(F) time for F frames; storing RAM snapshots for N requests uses O(NF) history space. Rendering is additional.
