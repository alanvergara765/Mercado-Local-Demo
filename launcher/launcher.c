/*
 * MercadoLocal.exe — Lanzador para Windows
 * Abre la demo (app\index.html, al lado de este .exe) en una ventana propia,
 * como una aplicación: sin barra de direcciones ni pestañas.
 * Usa Microsoft Edge (viene con Windows 10/11) en "modo aplicación";
 * si no está, prueba con Google Chrome y, si tampoco, con el navegador
 * predeterminado.
 */
#define WIN32_LEAN_AND_MEAN
#include <windows.h>
#include <shellapi.h>
#include <wchar.h>

static int run(const wchar_t *exe, const wchar_t *args) {
    HINSTANCE r = ShellExecuteW(NULL, L"open", exe, args, NULL, SW_SHOWNORMAL);
    return (INT_PTR)r > 32;
}

static int file_exists(const wchar_t *p) {
    DWORD a = GetFileAttributesW(p);
    return a != INVALID_FILE_ATTRIBUTES && !(a & FILE_ATTRIBUTE_DIRECTORY);
}

/* Busca el navegador en las carpetas habituales (por si no está registrado) */
static int find_browser(const wchar_t *rel, wchar_t *out, size_t n) {
    const wchar_t *vars[] = { L"ProgramFiles(x86)", L"ProgramFiles", L"LOCALAPPDATA" };
    wchar_t base[MAX_PATH];
    for (int i = 0; i < 3; i++) {
        if (!GetEnvironmentVariableW(vars[i], base, MAX_PATH)) continue;
        _snwprintf(out, n, L"%ls\\%ls", base, rel);
        out[n - 1] = 0;
        if (file_exists(out)) return 1;
    }
    return 0;
}

int WINAPI wWinMain(HINSTANCE hInst, HINSTANCE hPrev, PWSTR cmd, int show) {
    (void)hInst; (void)hPrev; (void)cmd; (void)show;

    wchar_t dir[MAX_PATH];
    DWORD len = GetModuleFileNameW(NULL, dir, MAX_PATH);
    if (!len || len >= MAX_PATH) return 1;
    wchar_t *slash = wcsrchr(dir, L'\\');
    if (slash) *slash = 0;

    wchar_t page[MAX_PATH + 32];
    _snwprintf(page, MAX_PATH + 32, L"%ls\\app\\index.html", dir);
    page[MAX_PATH + 31] = 0;
    if (!file_exists(page)) {
        MessageBoxW(NULL,
            L"No se encontró la carpeta \"app\" al lado de MercadoLocal.exe.\n\n"
            L"Copiá la carpeta MercadoLocal-Demo completa, sin separar sus archivos.",
            L"MercadoLocal", MB_ICONERROR | MB_OK);
        return 1;
    }

    /* Armar la dirección file:///C:/.../app/index.html */
    wchar_t url[4 * MAX_PATH];
    size_t u = 0;
    const wchar_t *pre = L"file:///";
    while (*pre) url[u++] = *pre++;
    for (const wchar_t *c = page; *c && u < (sizeof url / sizeof url[0]) - 4; c++) {
        if (*c == L'\\') url[u++] = L'/';
        else if (*c == L' ') { url[u++] = L'%'; url[u++] = L'2'; url[u++] = L'0'; }
        else if (*c == L'#') { url[u++] = L'%'; url[u++] = L'2'; url[u++] = L'3'; }
        else if (*c == L'%') { url[u++] = L'%'; url[u++] = L'2'; url[u++] = L'5'; }
        else url[u++] = *c;
    }
    url[u] = 0;

    wchar_t args[5 * MAX_PATH];
    _snwprintf(args, 5 * MAX_PATH, L"--app=\"%ls\" --window-size=1280,820", url);
    args[5 * MAX_PATH - 1] = 0;

    wchar_t path[MAX_PATH];
    if (run(L"msedge.exe", args)) return 0;
    if (find_browser(L"Microsoft\\Edge\\Application\\msedge.exe", path, MAX_PATH) && run(path, args)) return 0;
    if (run(L"chrome.exe", args)) return 0;
    if (find_browser(L"Google\\Chrome\\Application\\chrome.exe", path, MAX_PATH) && run(path, args)) return 0;

    /* Último recurso: el navegador predeterminado (con barra de direcciones) */
    if (run(page, NULL)) return 0;

    MessageBoxW(NULL, L"No se encontró un navegador para abrir MercadoLocal.",
                L"MercadoLocal", MB_ICONERROR | MB_OK);
    return 1;
}
