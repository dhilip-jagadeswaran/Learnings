# Makefile — run from examples/:  make -f ../scripts/Makefile hello all inspect
# or from c-compilation/:        make -f scripts/Makefile SRC=examples/hello.c

SHELL   := /bin/sh
CC      := gcc
SRC     ?= hello.c
BASE    := $(basename $(notdir $(SRC)))
OUT     ?= build-$(BASE)
CFLAGS  ?= -Wall -Wextra

.PHONY: all inspect run hex clean demo exports multi run-multi

# Multi-file demo (notes/examples/multi-file): two .o → one link
MULTI_DIR ?= multi-file
MULTI_OUT ?= $(MULTI_DIR)/multi

multi: $(MULTI_OUT)

$(MULTI_DIR)/main.o: $(MULTI_DIR)/main.c $(MULTI_DIR)/greet.h
	$(CC) $(CFLAGS) -c $(MULTI_DIR)/main.c -o $@

$(MULTI_DIR)/greet.o: $(MULTI_DIR)/greet.c $(MULTI_DIR)/greet.h
	$(CC) $(CFLAGS) -c $(MULTI_DIR)/greet.c -o $@

$(MULTI_OUT): $(MULTI_DIR)/main.o $(MULTI_DIR)/greet.o
	$(CC) $(CFLAGS) $^ -o $@

run-multi: $(MULTI_OUT)
	./$(MULTI_OUT)

all: $(OUT)/$(BASE)

$(OUT):
	mkdir -p $(OUT)

$(OUT)/$(BASE).i: $(SRC) | $(OUT)
	$(CC) -E $(SRC) -o $@

$(OUT)/$(BASE).s: $(OUT)/$(BASE).i
	$(CC) -S $< -o $@

$(OUT)/$(BASE).o: $(OUT)/$(BASE).s
	$(CC) -c $< -o $@

$(OUT)/$(BASE): $(OUT)/$(BASE).o
	$(CC) $< -o $@

# Extra artifacts for inspection
$(OUT)/$(BASE).O2.s: $(OUT)/$(BASE).i
	$(CC) -S -O2 $< -o $@

$(OUT)/$(BASE).static: $(SRC) | $(OUT)
	$(CC) -static $(CFLAGS) $(SRC) -o $@

inspect: $(OUT)/$(BASE) $(OUT)/$(BASE).O2.s
	@echo "=== files ===";        file $(OUT)/$(BASE)*
	@echo "=== ELF header ===";   readelf -hW $(OUT)/$(BASE) | grep -E 'Type|Machine|Entry'
	@echo "=== segments ===";     readelf -lW $(OUT)/$(BASE) | grep -E 'LOAD|INTERP'
	@echo "=== symbols (.o) ==="; nm $(OUT)/$(BASE).o
	@echo "=== relocations (.o) ==="; readelf -rW $(OUT)/$(BASE).o | head -n 14
	@echo "=== main bytes ===";   objdump -d -M intel $(OUT)/$(BASE) | sed -n '/<main>:/,/^$$/p'
	@echo "=== PLT ===";          objdump -d -j .plt -M intel $(OUT)/$(BASE) | head -n 12
	@echo "=== .rodata ===";      objdump -s -j .rodata $(OUT)/$(BASE) | tail -n +5
	@echo "=== sizes ===";        size $(OUT)/$(BASE)

run: $(OUT)/$(BASE)
	./$(OUT)/$(BASE)

exports: $(OUT)/$(BASE)
	objcopy -O ihex   $(OUT)/$(BASE) $(OUT)/$(BASE).hex
	objcopy -O binary $(OUT)/$(BASE) $(OUT)/$(BASE).bin
	@head -n 3 $(OUT)/$(BASE).hex
	@echo "(demo only: Linux runs the ELF, not the .hex)"

static: $(OUT)/$(BASE).static

demo:
	../scripts/build.sh $(SRC) $(OUT)-walk

clean:
	rm -rf build-*
