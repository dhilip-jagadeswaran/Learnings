# TTS lexicon (spoken / display)

Format: `spoken form` → `display form`. Capital letters hint at letter-by-letter reading; commas are pauses.

## Shell / commands
| Spoken | Display |
|---|---|
| L S, dash L I | `ls -li` |
| D F, dash I | `df -i` |
| D F, dash H T | `df -hT` |
| cat, proc, cpu info | `cat /proc/cpuinfo` |
| G C C, save temps | `gcc -save-temps` |
| dot slash A dot out | `./a.out` |
| exe C V E | `execve` |
| dot slash configure, make, sudo make install | `./configure && make && sudo make install` |
| R M | `rm` |
| L S | `ls` |
| L S dash L | `ls -l` |
| V M stat | `vmstat` |
| V M stat one | `vmstat 1` |
| pidstat dash W | `pidstat -w` |
| S trace dash C | `strace -c` |
| ipcs dash M | `ipcs -m` |
| P S dash L | `ps -L` |
| P S dash E L F | `ps -eLf` |
| you name dash R | `uname -r` |
| C H R T | `chrt` |
| kill dash nine | `kill -9` |
| D message | `dmesg` |
| D message dash T | `dmesg -T` |
| O D dash T X one | `od -tx1` |
| read elf dash H L | `readelf -hl` |

## Files, paths, kernel
| Spoken | Display |
|---|---|
| proc F S | `procfs` |
| sys F S | `sysfs` |
| dev T M P F S | `devtmpfs` |
| proc, cpu info | `/proc/cpuinfo` |
| proc, sys | `/proc/sys` |
| V F S mount | `vfsmount` |
| i node | `inode` |
| E T C, F S tab | `/etc/fstab` |
| lost plus found | `lost+found` |
| task struct | `task_struct` |
| proc | `/proc` |
| P I D | `PID` |
| S P I D | `SPID` |
| debug F S | `debugfs` |
| M M struct | `mm_struct` |
| thread struct | `thread_struct` |
| core dot C | `core.c` |
| switch M M | `switch_mm()` |
| switch to | `switch_to()` |
| cswch per second | `cswch/s` |
| nvcswch per second | `nvcswch/s` |
| ring zero | `Ring 0` |
| ring three | `Ring 3` |
| entry syscall sixty four | `entry_SYSCALL_64` |
| sysret Q | `sysretq` |
| fork | `fork()` |
| kernel fork dot C | `kernel/fork.c` |
| copy process | `copy_process()` |
| do W P page | `do_wp_page()` |
| smaps rollup | `smaps_rollup` |
| private dirty | `Private_Dirty` |
| slash dev slash S H M | `/dev/shm` |
| F S pipe dot C | `fs/pipe.c` |
| I P C S H M dot C | `ipc/shm.c` |
| F S eventpoll dot C | `fs/eventpoll.c` |
| clone | `clone()` |
| clone V M | `CLONE_VM` |
| epoll | `epoll` |
| epoll wait | `epoll_wait()` |
| fair dot C | `fair.c` |
| V runtime | `vruntime` |
| sched set attr | `sched_setattr()` |
| futex | `futex` |
| futex wait | `FUTEX_WAIT` |
| futex wake | `FUTEX_WAKE` |
| atomic dot H | `atomic.h` |
| lock compare exchange | `LOCK CMPXCHG` |
| X add | `XADD` |
| compare exchange | `CMPXCHG` |
| oom kill dot C | `oom_kill.c` |
| oom badness | `oom_badness()` |
| oom score | `oom_score` |
| oom score adj | `oom_score_adj` |
| proc self oom score | `/proc/self/oom_score` |
| cgroup V two | `cgroup v2` |
| memory dot max | `memory.max` |
| memory dot events | `memory.events` |
| sig kill | `SIGKILL` |
| binfmt elf dot C | `binfmt_elf.c` |
| load elf binary | `load_elf_binary()` |
| P T interp | `PT_INTERP` |
| ld linux x eighty six sixty four | `/lib64/ld-linux-x86-64.so.2` |
| bin ls | `/bin/ls` |
| app dot pie | `app.py` |

## Languages, formats, tools
| Spoken | Display |
|---|---|
| gee C C | `gcc` |
| C C one | `cc1` |
| E L F | `ELF` |
| E X T four | `ext4` |
| B T R F S | `btrfs` |
| V F A T | `vfat` |
| x eighty-six, sixty-four | `x86-64` |
| engine X | `nginx` |
| cube control | `kubectl` |
| sequel | `SQL` |
| oh auth | `OAuth` |
| git hub | `GitHub` |
| pie thon | `Python` |
| F A S T A P I | `FastAPI` |
| G A D K / A D K | `ADK` |
| GEM in eye | `Gemini` |
| python three | `python3` |
| C P U | `CPU` |
| C F S | `CFS` |
| E E V D F | `EEVDF` |
| O O M | `OOM` |
| A B I | `ABI` |
| dot E X E | `.exe` |

## Operators and numbers
| Spoken | Display |
|---|---|
| equals equals | `==` |
| not equals | `!=` |
| arrow | `→` |
| greater than | `>` |
| hex zero x four zero zero zero | `0x4000` |
| one seven seven seven | `1777` |
| fourteen L U F S | `-14 LUFS` |
| count plus plus | `count++` |
| seven F forty five four C forty six | `7f 45 4c 46` |
| exit one thirty seven | `Exit 137` |
| ten gigabyte | `10 GB` |
| four kilobyte | `4 KB` |
| sixty four megabytes | `64 MB` |
| read only | `read-only` |

## Handles and CTAs
| Spoken | Display |
|---|---|
| at the linux dot dev / at thelinux dot dev | `@thelinux.dev` |
| comment bytes | `Comment "BYTES"` |
| link count equals zero | `nlink == 0` |
| comment process | `Comment "PROCESS"` |
| comment C switch | `Comment "CSWITCH"` |
| comment syscall | `Comment "SYSCALL"` |
| comment fork | `Comment "FORK"` |
| comment I P C | `Comment "IPC"` |
| comment clone | `Comment "CLONE"` |
| comment E E V D F | `Comment "EEVDF"` |
| comment futex | `Comment "FUTEX"` |
| comment O O M | `Comment "OOM"` |
| comment kernel pack | `Comment "KERNELPACK"` |

## Boot and firmware (checked with `en-CA-LiamNeural`)
| Spoken | Display |
|---|---|
| U E F I | `UEFI` |
| grub | `GRUB` |
| init RAM F S | `initramfs` |
| system D | `systemd` |

"Stop, your PC ..." pauses about 0.24 s; "Stop." or "Stop!" leaves about 0.9 s. Show `Stop!` in the caption.
