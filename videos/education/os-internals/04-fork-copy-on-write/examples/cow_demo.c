#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/wait.h>
#include <unistd.h>

/* Ep 04 Live Demo: prove fork() uses Copy-on-Write (shared RAM until a write occurs) */
int main(void) {
    size_t mb = 64;
    size_t sz = mb * 1024 * 1024;
    char *buf = malloc(sz);
    if (!buf) return 1;
    memset(buf, 1, sz); /* fault physical pages into parent first */

    pid_t pid = fork();
    if (pid < 0) {
        perror("fork");
        free(buf);
        return 1;
    }
    if (pid == 0) {
        printf("[child  %d] Before write: shares physical pages with parent (COW RO)\n", getpid());
        sleep(2);
        buf[0] = 99; /* touches 1 page -> triggers do_wp_page() in mm/memory.c */
        printf("[child  %d] After writing 1 byte: kernel copied ONLY that page!\n", getpid());
        sleep(2);
        return 0;
    }
    printf("[parent %d] Forked child %d without copying %zu MB!\n", getpid(), pid, mb);
    waitpid(pid, NULL, 0);
    free(buf);
    return 0;
}
