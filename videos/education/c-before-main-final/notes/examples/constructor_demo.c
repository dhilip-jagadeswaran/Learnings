#include <stdio.h>
#include <stdlib.h>

__attribute__((constructor))
static void before_main(void)
{
    printf("1. constructor: runs before main()\n");
}

static void on_exit_hook(void)
{
    printf("3. atexit: runs after main() returns\n");
}

__attribute__((destructor))
static void after_main(void)
{
    printf("4. destructor: runs in .fini_array\n");
}

int main(void)
{
    atexit(on_exit_hook);
    printf("2. main(): finally my turn\n");
    return 0;
}
