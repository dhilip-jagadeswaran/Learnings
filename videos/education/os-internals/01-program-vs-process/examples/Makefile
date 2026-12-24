CC := gcc
CFLAGS := -O2 -Wall -Wextra

all: demo

demo: demo.c
	$(CC) $(CFLAGS) demo.c -o demo

run: demo
	chmod +x inspect_maps.sh
	./inspect_maps.sh

clean:
	rm -f demo
