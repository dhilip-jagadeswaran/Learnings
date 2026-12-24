#include <pthread.h>
#include <stdatomic.h>
#include <stdio.h>

/* Ep 08 Live Demo: race on non-atomic counter vs exact _Atomic / mutex result */
static volatile long unsafe_count = 0;
static atomic_long atomic_count = 0;

static void *worker(void *arg) {
    (void)arg;
    for (int i = 0; i < 500000; i++) {
        unsafe_count++;          /* non-atomic load -> add -> store */
        atomic_fetch_add(&atomic_count, 1); /* hardware atomic LOCK XADD */
    }
    return NULL;
}

int main(void) {
    pthread_t t1, t2;
    pthread_create(&t1, NULL, worker, NULL);
    pthread_create(&t2, NULL, worker, NULL);
    pthread_join(t1, NULL);
    pthread_join(t2, NULL);

    printf("Expected total : 1000000\n");
    printf("unsafe_count++ : %ld (LOST UPDATES due to race!)\n", unsafe_count);
    printf("atomic_count   : %ld (100%% accurate)\n", (long)atomic_count);
    return 0;
}
