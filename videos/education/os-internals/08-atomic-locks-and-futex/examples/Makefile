CC := gcc
CFLAGS := -O2 -Wall -Wextra -pthread

all: race_vs_atomic

race_vs_atomic: race_vs_atomic.c
	$(CC) $(CFLAGS) race_vs_atomic.c -o race_vs_atomic

run: race_vs_atomic
	./race_vs_atomic

clean:
	rm -f race_vs_atomic
