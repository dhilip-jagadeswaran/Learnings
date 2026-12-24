CC := gcc
CFLAGS := -O2 -Wall -Wextra

all: cow_demo

cow_demo: cow_demo.c
	$(CC) $(CFLAGS) cow_demo.c -o cow_demo

run: cow_demo
	./cow_demo

clean:
	rm -f cow_demo
