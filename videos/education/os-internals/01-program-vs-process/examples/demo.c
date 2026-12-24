#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>

static int global_counter = 42;     /* stored in DATA */
static const char banner[] = "OS";  /* stored in .rodata / TEXT-adjacent read-only segment */

int main(void) {
    int stack_var = 7;              /* stored on STACK */
    int *heap_buf = malloc(1024);   /* allocated on HEAP */
    if (!heap_buf) return 1;
    heap_buf[0] = 99;

    printf("PID=%d  PPID=%d  (%s)\n", (int)getpid(), (int)getppid(), banner);
    printf("  TEXT  (main)    : %p\n", (void *)main);
    printf("  DATA  (global)  : %p\n", (void *)&global_counter);
    printf("  HEAP  (malloc)  : %p\n", (void *)heap_buf);
    printf("  STACK (local)   : %p\n", (void *)&stack_var);

    sleep(20);
    free(heap_buf);
    return 0;
}
