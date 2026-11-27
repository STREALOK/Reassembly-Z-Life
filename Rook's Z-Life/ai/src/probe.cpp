// Rook's Living AI - the loader probe (26 Nov 2026; his «Yes, local only», NUG-20261126-073).
// Our own code. It answers the game's two lookups (GetApiVersion, CreateAiActions: the names the game's exe asks
// GetProcAddress for) and touches nothing of the game's: it returns false, which the game takes as «use your own
// actions» (the public example returns true only because it rebuilds the list itself). So ships behave as before.
// Stage 0 (proven 27 Nov 2026 01:52, the probe's own record): the game loads this DLL and calls it for guild ships.
// Stage 1, this version (27 Nov 2026, his «work on that some please» for the A-Life): how often does the game call
// it, once per ship or on every tick? It counts the calls and the distinct AI pointers (the pointer's value only,
// never dereferenced) and writes one summary line a minute, at most 120 of them, beside the DLL. That answer decides
// where the A-Life's catch-up can hook in.
#include <windows.h>
#include <stdio.h>
#include <time.h>

struct AI;   // never dereferenced here

static HMODULE self_module() {
    HMODULE h = NULL;
    GetModuleHandleExA(GET_MODULE_HANDLE_EX_FLAG_FROM_ADDRESS | GET_MODULE_HANDLE_EX_FLAG_UNCHANGED_REFCOUNT,
                       (LPCSTR)&self_module, &h);
    return h;
}

static void write_line(const char* what) {
    char path[MAX_PATH];
    DWORD n = GetModuleFileNameA(self_module(), path, MAX_PATH);
    if (n == 0 || n >= MAX_PATH) return;
    char* slash = strrchr(path, '\\');
    if (!slash) return;
    strcpy_s(slash + 1, MAX_PATH - (slash + 1 - path), "rook-living-ai-probe.txt");
    FILE* f = NULL;
    if (fopen_s(&f, path, "a") != 0 || !f) return;
    time_t t = time(NULL);
    struct tm lt;
    localtime_s(&lt, &t);
    char stamp[32];
    strftime(stamp, sizeof stamp, "%Y-%m-%d %H:%M:%S", &lt);
    fprintf(f, "%s %s\n", stamp, what);
    fclose(f);
}

// ---- stage 1: the call census. A fixed table, no allocation; a spin lock in case the game calls from two threads.
static const int SLOTS = 8192;
static void* seen[SLOTS];
static volatile LONG lock = 0;
static long total = 0, window_calls = 0, window_new = 0, distinct = 0, summaries = 0;
static ULONGLONG window_start = 0;

static void census(AI* ai) {
    while (InterlockedCompareExchange(&lock, 1, 0) != 0) {}
    total++; window_calls++;
    size_t h = ((size_t)ai >> 4) % SLOTS;
    for (int i = 0; i < SLOTS; i++) {                 // open addressing: stop at the pointer or an empty slot
        size_t k = (h + i) % SLOTS;
        if (seen[k] == ai) break;
        if (seen[k] == NULL) { seen[k] = ai; distinct++; window_new++; break; }
    }
    ULONGLONG now = GetTickCount64();
    if (window_start == 0) window_start = now;
    char line[200] = {0};
    if (now - window_start >= 60000 && summaries < 120) {
        sprintf_s(line, sizeof line, "census: %ld calls in the last %llu s (%ld new ships); %ld calls, %ld distinct ships since load",
                  window_calls, (now - window_start) / 1000, window_new, total, distinct);
        summaries++; window_calls = 0; window_new = 0; window_start = now;
    }
    InterlockedExchange(&lock, 0);
    if (line[0]) write_line(line);
}

extern "C" {

__declspec(dllexport) void GetApiVersion(int* major, int* minor) {
    *major = 1;
    *minor = 0;
    write_line("GetApiVersion: 1.0 (probe v2: the call census)");
}

__declspec(dllexport) bool CreateAiActions(AI* ai) {
    census(ai);
    return false;
}

}  // extern "C"
