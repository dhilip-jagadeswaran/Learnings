window.TIMELINE = {
 "title": "How C Becomes Bytes (Linux Compilation Pipeline)",
 "width": 1080,
 "height": 1920,
 "fps": 30,
 "duration": 67.7,
 "voice": "en-US-AndrewNeural",
 "rate": "-3%",
 "scenes": [
  {
   "id": "hook",
   "start": 0.0,
   "end": 7.636,
   "lines": [
    "L1",
    "L2"
   ]
  },
  {
   "id": "pipeline",
   "start": 7.636,
   "end": 14.733,
   "lines": [
    "L3"
   ]
  },
  {
   "id": "preprocess",
   "start": 14.733,
   "end": 21.572,
   "lines": [
    "L4"
   ]
  },
  {
   "id": "compile",
   "start": 21.572,
   "end": 29.636,
   "lines": [
    "L5"
   ]
  },
  {
   "id": "assemble",
   "start": 29.636,
   "end": 36.539,
   "lines": [
    "L6"
   ]
  },
  {
   "id": "link",
   "start": 36.539,
   "end": 42.103,
   "lines": [
    "L7"
   ]
  },
  {
   "id": "load",
   "start": 42.103,
   "end": 48.736,
   "lines": [
    "L8"
   ]
  },
  {
   "id": "execute",
   "start": 48.736,
   "end": 58.243,
   "lines": [
    "L9"
   ]
  },
  {
   "id": "end",
   "start": 58.243,
   "end": 67.7,
   "lines": [
    "L10",
    "L11"
   ]
  }
 ],
 "lines": [
  {
   "id": "L1",
   "speech": "Your processor only understands numbers. It has never seen C.",
   "start": 0.22,
   "end": 4.203,
   "tokens": [
    {
     "text": "Your",
     "start": 0.19,
     "end": 0.439,
     "mono": false
    },
    {
     "text": "processor",
     "start": 0.422,
     "end": 1.083,
     "mono": false
    },
    {
     "text": "only",
     "start": 1.066,
     "end": 1.393,
     "mono": false
    },
    {
     "text": "understands",
     "start": 1.376,
     "end": 1.921,
     "mono": false
    },
    {
     "text": "numbers.",
     "start": 1.904,
     "end": 2.488,
     "mono": false
    },
    {
     "text": "It",
     "start": 2.833,
     "end": 3.044,
     "mono": false
    },
    {
     "text": "has",
     "start": 3.027,
     "end": 3.198,
     "mono": false
    },
    {
     "text": "never",
     "start": 3.181,
     "end": 3.508,
     "mono": false
    },
    {
     "text": "seen",
     "start": 3.491,
     "end": 3.817,
     "mono": false
    },
    {
     "text": "C.",
     "start": 3.8,
     "end": 4.203,
     "mono": false
    }
   ],
   "words": [
    {
     "t0": 0.22,
     "t1": 0.439,
     "text": "Your"
    },
    {
     "t0": 0.452,
     "t1": 1.083,
     "text": "processor"
    },
    {
     "t0": 1.096,
     "t1": 1.393,
     "text": "only"
    },
    {
     "t0": 1.406,
     "t1": 1.921,
     "text": "understands"
    },
    {
     "t0": 1.934,
     "t1": 2.488,
     "text": "numbers"
    },
    {
     "t0": 2.863,
     "t1": 3.044,
     "text": "It"
    },
    {
     "t0": 3.057,
     "t1": 3.198,
     "text": "has"
    },
    {
     "t0": 3.211,
     "t1": 3.508,
     "text": "never"
    },
    {
     "t0": 3.521,
     "t1": 3.817,
     "text": "seen"
    },
    {
     "t0": 3.83,
     "t1": 4.203,
     "text": "C"
    }
   ]
  },
  {
   "id": "L2",
   "speech": "Watch hello dot C become bytes your processor can run.",
   "start": 4.564,
   "end": 7.322,
   "tokens": [
    {
     "text": "Watch",
     "start": 4.534,
     "end": 4.77,
     "mono": false
    },
    {
     "text": "hello.c",
     "start": 4.753,
     "end": 5.492,
     "mono": true
    },
    {
     "text": "become",
     "start": 5.475,
     "end": 5.866,
     "mono": false
    },
    {
     "text": "bytes",
     "start": 5.849,
     "end": 6.162,
     "mono": false
    },
    {
     "text": "your",
     "start": 6.145,
     "end": 6.278,
     "mono": false
    },
    {
     "text": "processor",
     "start": 6.248,
     "end": 6.832,
     "mono": false
    },
    {
     "text": "can",
     "start": 6.815,
     "end": 7.013,
     "mono": false
    },
    {
     "text": "run.",
     "start": 6.996,
     "end": 7.322,
     "mono": false
    }
   ],
   "words": [
    {
     "t0": 4.564,
     "t1": 4.77,
     "text": "Watch"
    },
    {
     "t0": 4.783,
     "t1": 5.067,
     "text": "hello"
    },
    {
     "t0": 5.08,
     "t1": 5.312,
     "text": "dot"
    },
    {
     "t0": 5.325,
     "t1": 5.492,
     "text": "C"
    },
    {
     "t0": 5.505,
     "t1": 5.866,
     "text": "become"
    },
    {
     "t0": 5.879,
     "t1": 6.162,
     "text": "bytes"
    },
    {
     "t0": 6.175,
     "t1": 6.278,
     "text": "your"
    },
    {
     "t0": 6.278,
     "t1": 6.832,
     "text": "processor"
    },
    {
     "t0": 6.845,
     "t1": 7.013,
     "text": "can"
    },
    {
     "t0": 7.026,
     "t1": 7.322,
     "text": "run"
    }
   ]
  },
  {
   "id": "L3",
   "speech": "G C C is a driver that runs four tools: preprocessor, compiler, assembler, linker.",
   "start": 7.976,
   "end": 14.419,
   "tokens": [
    {
     "text": "gcc",
     "start": 7.946,
     "end": 8.865,
     "mono": false
    },
    {
     "text": "is",
     "start": 8.848,
     "end": 8.998,
     "mono": false
    },
    {
     "text": "a",
     "start": 8.977,
     "end": 9.071,
     "mono": false
    },
    {
     "text": "driver",
     "start": 9.041,
     "end": 9.483,
     "mono": false
    },
    {
     "text": "that",
     "start": 9.466,
     "end": 9.715,
     "mono": false
    },
    {
     "text": "runs",
     "start": 9.698,
     "end": 9.96,
     "mono": false
    },
    {
     "text": "four",
     "start": 9.943,
     "end": 10.218,
     "mono": false
    },
    {
     "text": "tools:",
     "start": 10.201,
     "end": 10.733,
     "mono": false
    },
    {
     "text": "preprocessor,",
     "start": 11.013,
     "end": 11.983,
     "mono": false
    },
    {
     "text": "compiler,",
     "start": 12.185,
     "end": 12.834,
     "mono": false
    },
    {
     "text": "assembler,",
     "start": 13.152,
     "end": 13.697,
     "mono": false
    },
    {
     "text": "linker.",
     "start": 14.015,
     "end": 14.419,
     "mono": false
    }
   ],
   "words": [
    {
     "t0": 7.976,
     "t1": 8.259,
     "text": "G"
    },
    {
     "t0": 8.272,
     "t1": 8.517,
     "text": "C"
    },
    {
     "t0": 8.53,
     "t1": 8.865,
     "text": "C"
    },
    {
     "t0": 8.878,
     "t1": 8.998,
     "text": "is"
    },
    {
     "t0": 9.007,
     "t1": 9.071,
     "text": "a"
    },
    {
     "t0": 9.071,
     "t1": 9.483,
     "text": "driver"
    },
    {
     "t0": 9.496,
     "t1": 9.715,
     "text": "that"
    },
    {
     "t0": 9.728,
     "t1": 9.96,
     "text": "runs"
    },
    {
     "t0": 9.973,
     "t1": 10.218,
     "text": "four"
    },
    {
     "t0": 10.231,
     "t1": 10.733,
     "text": "tools"
    },
    {
     "t0": 11.043,
     "t1": 11.983,
     "text": "preprocessor"
    },
    {
     "t0": 12.215,
     "t1": 12.834,
     "text": "compiler"
    },
    {
     "t0": 13.182,
     "t1": 13.697,
     "text": "assembler"
    },
    {
     "t0": 14.045,
     "t1": 14.419,
     "text": "linker"
    }
   ]
  },
  {
   "id": "L4",
   "speech": "The preprocessor expands hash include and macros, pasting headers in. hello dot I is still C.",
   "start": 15.073,
   "end": 21.258,
   "tokens": [
    {
     "text": "The",
     "start": 15.043,
     "end": 15.266,
     "mono": false
    },
    {
     "text": "preprocessor",
     "start": 15.249,
     "end": 16.065,
     "mono": false
    },
    {
     "text": "expands",
     "start": 16.048,
     "end": 16.542,
     "mono": false
    },
    {
     "text": "#include",
     "start": 16.525,
     "end": 17.328,
     "mono": false
    },
    {
     "text": "and",
     "start": 17.311,
     "end": 17.431,
     "mono": false
    },
    {
     "text": "macros,",
     "start": 17.401,
     "end": 18.127,
     "mono": false
    },
    {
     "text": "pasting",
     "start": 18.316,
     "end": 18.771,
     "mono": false
    },
    {
     "text": "headers",
     "start": 18.754,
     "end": 19.145,
     "mono": false
    },
    {
     "text": "in.",
     "start": 19.128,
     "end": 19.39,
     "mono": false
    },
    {
     "text": "hello.i",
     "start": 19.734,
     "end": 20.459,
     "mono": true
    },
    {
     "text": "is",
     "start": 20.442,
     "end": 20.588,
     "mono": false
    },
    {
     "text": "still",
     "start": 20.558,
     "end": 20.859,
     "mono": false
    },
    {
     "text": "C.",
     "start": 20.842,
     "end": 21.258,
     "mono": false
    }
   ],
   "words": [
    {
     "t0": 15.073,
     "t1": 15.266,
     "text": "The"
    },
    {
     "t0": 15.279,
     "t1": 16.065,
     "text": "preprocessor"
    },
    {
     "t0": 16.078,
     "t1": 16.542,
     "text": "expands"
    },
    {
     "t0": 16.555,
     "t1": 16.813,
     "text": "hash"
    },
    {
     "t0": 16.825,
     "t1": 17.328,
     "text": "include"
    },
    {
     "t0": 17.341,
     "t1": 17.431,
     "text": "and"
    },
    {
     "t0": 17.431,
     "t1": 18.127,
     "text": "macros"
    },
    {
     "t0": 18.346,
     "t1": 18.771,
     "text": "pasting"
    },
    {
     "t0": 18.784,
     "t1": 19.145,
     "text": "headers"
    },
    {
     "t0": 19.158,
     "t1": 19.39,
     "text": "in"
    },
    {
     "t0": 19.764,
     "t1": 20.073,
     "text": "hello"
    },
    {
     "t0": 20.086,
     "t1": 20.305,
     "text": "dot"
    },
    {
     "t0": 20.318,
     "t1": 20.459,
     "text": "I"
    },
    {
     "t0": 20.472,
     "t1": 20.588,
     "text": "is"
    },
    {
     "t0": 20.588,
     "t1": 20.859,
     "text": "still"
    },
    {
     "t0": 20.872,
     "t1": 21.258,
     "text": "C"
    }
   ]
  },
  {
   "id": "L5",
   "speech": "The compiler translates C into assembly, hello dot S: one instruction per line, load, call, return.",
   "start": 21.912,
   "end": 29.322,
   "tokens": [
    {
     "text": "The",
     "start": 21.882,
     "end": 22.118,
     "mono": false
    },
    {
     "text": "compiler",
     "start": 22.101,
     "end": 22.634,
     "mono": false
    },
    {
     "text": "translates",
     "start": 22.617,
     "end": 23.291,
     "mono": false
    },
    {
     "text": "C",
     "start": 23.274,
     "end": 23.484,
     "mono": false
    },
    {
     "text": "into",
     "start": 23.467,
     "end": 23.768,
     "mono": false
    },
    {
     "text": "assembly,",
     "start": 23.751,
     "end": 24.335,
     "mono": false
    },
    {
     "text": "hello.s",
     "start": 24.653,
     "end": 25.585,
     "mono": true
    },
    {
     "text": "one",
     "start": 25.89,
     "end": 26.074,
     "mono": false
    },
    {
     "text": "instruction",
     "start": 26.057,
     "end": 26.603,
     "mono": false
    },
    {
     "text": "per",
     "start": 26.586,
     "end": 26.77,
     "mono": false
    },
    {
     "text": "line:",
     "start": 26.753,
     "end": 27.183,
     "mono": false
    },
    {
     "text": "load,",
     "start": 27.462,
     "end": 27.814,
     "mono": false
    },
    {
     "text": "call,",
     "start": 28.093,
     "end": 28.497,
     "mono": false
    },
    {
     "text": "return.",
     "start": 28.841,
     "end": 29.322,
     "mono": false
    }
   ],
   "words": [
    {
     "t0": 21.912,
     "t1": 22.118,
     "text": "The"
    },
    {
     "t0": 22.131,
     "t1": 22.634,
     "text": "compiler"
    },
    {
     "t0": 22.647,
     "t1": 23.291,
     "text": "translates"
    },
    {
     "t0": 23.304,
     "t1": 23.484,
     "text": "C"
    },
    {
     "t0": 23.497,
     "t1": 23.768,
     "text": "into"
    },
    {
     "t0": 23.781,
     "t1": 24.335,
     "text": "assembly"
    },
    {
     "t0": 24.683,
     "t1": 24.915,
     "text": "hello"
    },
    {
     "t0": 24.94,
     "t1": 25.211,
     "text": "dot"
    },
    {
     "t0": 25.224,
     "t1": 25.585,
     "text": "S"
    },
    {
     "t0": 25.92,
     "t1": 26.074,
     "text": "one"
    },
    {
     "t0": 26.087,
     "t1": 26.603,
     "text": "instruction"
    },
    {
     "t0": 26.616,
     "t1": 26.77,
     "text": "per"
    },
    {
     "t0": 26.783,
     "t1": 27.183,
     "text": "line"
    },
    {
     "t0": 27.492,
     "t1": 27.814,
     "text": "load"
    },
    {
     "t0": 28.123,
     "t1": 28.497,
     "text": "call"
    },
    {
     "t0": 28.871,
     "t1": 29.322,
     "text": "return"
    }
   ]
  },
  {
   "id": "L6",
   "speech": "The assembler turns instructions into machine code bytes: hello dot O, an E L F with unresolved calls.",
   "start": 29.976,
   "end": 36.226,
   "tokens": [
    {
     "text": "The",
     "start": 29.946,
     "end": 30.156,
     "mono": false
    },
    {
     "text": "assembler",
     "start": 30.139,
     "end": 30.697,
     "mono": false
    },
    {
     "text": "turns",
     "start": 30.68,
     "end": 31.032,
     "mono": false
    },
    {
     "text": "instructions",
     "start": 31.015,
     "end": 31.638,
     "mono": false
    },
    {
     "text": "into",
     "start": 31.621,
     "end": 31.844,
     "mono": false
    },
    {
     "text": "machine",
     "start": 31.827,
     "end": 32.269,
     "mono": false
    },
    {
     "text": "code",
     "start": 32.252,
     "end": 32.566,
     "mono": false
    },
    {
     "text": "bytes:",
     "start": 32.549,
     "end": 32.965,
     "mono": false
    },
    {
     "text": "hello.o",
     "start": 33.27,
     "end": 34.048,
     "mono": true
    },
    {
     "text": "an",
     "start": 34.34,
     "end": 34.46,
     "mono": false
    },
    {
     "text": "ELF",
     "start": 34.43,
     "end": 35.092,
     "mono": false
    },
    {
     "text": "with",
     "start": 35.074,
     "end": 35.233,
     "mono": false
    },
    {
     "text": "unresolved",
     "start": 35.216,
     "end": 35.8,
     "mono": false
    },
    {
     "text": "calls.",
     "start": 35.783,
     "end": 36.226,
     "mono": false
    }
   ],
   "words": [
    {
     "t0": 29.976,
     "t1": 30.156,
     "text": "The"
    },
    {
     "t0": 30.169,
     "t1": 30.697,
     "text": "assembler"
    },
    {
     "t0": 30.71,
     "t1": 31.032,
     "text": "turns"
    },
    {
     "t0": 31.045,
     "t1": 31.638,
     "text": "instructions"
    },
    {
     "t0": 31.651,
     "t1": 31.844,
     "text": "into"
    },
    {
     "t0": 31.857,
     "t1": 32.269,
     "text": "machine"
    },
    {
     "t0": 32.282,
     "t1": 32.566,
     "text": "code"
    },
    {
     "t0": 32.579,
     "t1": 32.965,
     "text": "bytes"
    },
    {
     "t0": 33.3,
     "t1": 33.545,
     "text": "hello"
    },
    {
     "t0": 33.558,
     "t1": 33.816,
     "text": "dot"
    },
    {
     "t0": 33.88,
     "t1": 34.048,
     "text": "O"
    },
    {
     "t0": 34.37,
     "t1": 34.46,
     "text": "an"
    },
    {
     "t0": 34.46,
     "t1": 34.628,
     "text": "E"
    },
    {
     "t0": 34.641,
     "t1": 34.885,
     "text": "L"
    },
    {
     "t0": 34.898,
     "t1": 35.092,
     "text": "F"
    },
    {
     "t0": 35.104,
     "t1": 35.233,
     "text": "with"
    },
    {
     "t0": 35.246,
     "t1": 35.8,
     "text": "unresolved"
    },
    {
     "t0": 35.813,
     "t1": 36.226,
     "text": "calls"
    }
   ]
  },
  {
   "id": "L7",
   "speech": "The linker adds startup code and lib C, resolves calls, and writes a dot out.",
   "start": 36.879,
   "end": 41.789,
   "tokens": [
    {
     "text": "The",
     "start": 36.849,
     "end": 37.073,
     "mono": false
    },
    {
     "text": "linker",
     "start": 37.055,
     "end": 37.395,
     "mono": false
    },
    {
     "text": "adds",
     "start": 37.378,
     "end": 37.614,
     "mono": false
    },
    {
     "text": "startup",
     "start": 37.597,
     "end": 38.052,
     "mono": false
    },
    {
     "text": "code",
     "start": 38.035,
     "end": 38.439,
     "mono": false
    },
    {
     "text": "and",
     "start": 38.421,
     "end": 38.58,
     "mono": false
    },
    {
     "text": "libc,",
     "start": 38.563,
     "end": 39.263,
     "mono": false
    },
    {
     "text": "resolves",
     "start": 39.568,
     "end": 39.998,
     "mono": false
    },
    {
     "text": "calls,",
     "start": 39.981,
     "end": 40.552,
     "mono": false
    },
    {
     "text": "and",
     "start": 40.754,
     "end": 40.913,
     "mono": false
    },
    {
     "text": "writes",
     "start": 40.896,
     "end": 41.158,
     "mono": false
    },
    {
     "text": "a.out",
     "start": 41.141,
     "end": 41.789,
     "mono": true
    }
   ],
   "words": [
    {
     "t0": 36.879,
     "t1": 37.073,
     "text": "The"
    },
    {
     "t0": 37.085,
     "t1": 37.395,
     "text": "linker"
    },
    {
     "t0": 37.408,
     "t1": 37.614,
     "text": "adds"
    },
    {
     "t0": 37.627,
     "t1": 38.052,
     "text": "startup"
    },
    {
     "t0": 38.065,
     "t1": 38.439,
     "text": "code"
    },
    {
     "t0": 38.451,
     "t1": 38.58,
     "text": "and"
    },
    {
     "t0": 38.593,
     "t1": 38.825,
     "text": "lib"
    },
    {
     "t0": 38.838,
     "t1": 39.263,
     "text": "C"
    },
    {
     "t0": 39.598,
     "t1": 39.998,
     "text": "resolves"
    },
    {
     "t0": 40.011,
     "t1": 40.552,
     "text": "calls"
    },
    {
     "t0": 40.784,
     "t1": 40.913,
     "text": "and"
    },
    {
     "t0": 40.926,
     "t1": 41.158,
     "text": "writes"
    },
    {
     "t0": 41.171,
     "t1": 41.248,
     "text": "a"
    },
    {
     "t0": 41.248,
     "t1": 41.493,
     "text": "dot"
    },
    {
     "t0": 41.506,
     "t1": 41.789,
     "text": "out"
    }
   ]
  },
  {
   "id": "L8",
   "speech": "At runtime, the kernel maps the E L F. The dynamic loader loads lib C, then jumps in.",
   "start": 42.443,
   "end": 48.422,
   "tokens": [
    {
     "text": "At",
     "start": 42.413,
     "end": 42.636,
     "mono": false
    },
    {
     "text": "runtime,",
     "start": 42.619,
     "end": 43.19,
     "mono": false
    },
    {
     "text": "the",
     "start": 43.379,
     "end": 43.525,
     "mono": false
    },
    {
     "text": "kernel",
     "start": 43.495,
     "end": 43.873,
     "mono": false
    },
    {
     "text": "maps",
     "start": 43.856,
     "end": 44.221,
     "mono": false
    },
    {
     "text": "the",
     "start": 44.204,
     "end": 44.354,
     "mono": false
    },
    {
     "text": "ELF",
     "start": 44.333,
     "end": 45.123,
     "mono": false
    },
    {
     "text": "The",
     "start": 45.467,
     "end": 45.69,
     "mono": false
    },
    {
     "text": "dynamic",
     "start": 45.673,
     "end": 46.206,
     "mono": false
    },
    {
     "text": "loader",
     "start": 46.189,
     "end": 46.515,
     "mono": false
    },
    {
     "text": "loads",
     "start": 46.498,
     "end": 46.824,
     "mono": false
    },
    {
     "text": "libc,",
     "start": 46.807,
     "end": 47.481,
     "mono": false
    },
    {
     "text": "then",
     "start": 47.735,
     "end": 47.894,
     "mono": false
    },
    {
     "text": "jumps",
     "start": 47.877,
     "end": 48.19,
     "mono": false
    },
    {
     "text": "in.",
     "start": 48.173,
     "end": 48.422,
     "mono": false
    }
   ],
   "words": [
    {
     "t0": 42.443,
     "t1": 42.636,
     "text": "At"
    },
    {
     "t0": 42.649,
     "t1": 43.19,
     "text": "runtime"
    },
    {
     "t0": 43.409,
     "t1": 43.525,
     "text": "the"
    },
    {
     "t0": 43.525,
     "t1": 43.873,
     "text": "kernel"
    },
    {
     "t0": 43.886,
     "t1": 44.221,
     "text": "maps"
    },
    {
     "t0": 44.234,
     "t1": 44.354,
     "text": "the"
    },
    {
     "t0": 44.363,
     "t1": 44.582,
     "text": "E"
    },
    {
     "t0": 44.595,
     "t1": 44.827,
     "text": "L"
    },
    {
     "t0": 44.84,
     "t1": 45.123,
     "text": "F"
    },
    {
     "t0": 45.497,
     "t1": 45.69,
     "text": "The"
    },
    {
     "t0": 45.703,
     "t1": 46.206,
     "text": "dynamic"
    },
    {
     "t0": 46.219,
     "t1": 46.515,
     "text": "loader"
    },
    {
     "t0": 46.528,
     "t1": 46.824,
     "text": "loads"
    },
    {
     "t0": 46.837,
     "t1": 47.043,
     "text": "lib"
    },
    {
     "t0": 47.056,
     "t1": 47.481,
     "text": "C"
    },
    {
     "t0": 47.765,
     "t1": 47.894,
     "text": "then"
    },
    {
     "t0": 47.907,
     "t1": 48.19,
     "text": "jumps"
    },
    {
     "t0": 48.203,
     "t1": 48.422,
     "text": "in"
    }
   ]
  },
  {
   "id": "L9",
   "speech": "Inside your CPU, instructions loop: fetch, decode, execute. Then write syscall prints fourteen bytes: Hello, World!",
   "start": 49.076,
   "end": 57.929,
   "tokens": [
    {
     "text": "Inside",
     "start": 49.046,
     "end": 49.566,
     "mono": false
    },
    {
     "text": "your",
     "start": 49.548,
     "end": 49.669,
     "mono": false
    },
    {
     "text": "CPU,",
     "start": 49.639,
     "end": 50.274,
     "mono": false
    },
    {
     "text": "instructions",
     "start": 50.528,
     "end": 51.176,
     "mono": false
    },
    {
     "text": "loop:",
     "start": 51.159,
     "end": 51.447,
     "mono": false
    },
    {
     "text": "fetch,",
     "start": 51.842,
     "end": 52.246,
     "mono": false
    },
    {
     "text": "decode,",
     "start": 52.538,
     "end": 53.045,
     "mono": false
    },
    {
     "text": "execute.",
     "start": 53.414,
     "end": 53.947,
     "mono": false
    },
    {
     "text": "Then",
     "start": 54.291,
     "end": 54.604,
     "mono": false
    },
    {
     "text": "write",
     "start": 54.587,
     "end": 54.81,
     "mono": false
    },
    {
     "text": "syscall",
     "start": 54.793,
     "end": 55.287,
     "mono": false
    },
    {
     "text": "prints",
     "start": 55.27,
     "end": 55.584,
     "mono": false
    },
    {
     "text": "fourteen",
     "start": 55.567,
     "end": 56.099,
     "mono": false
    },
    {
     "text": "bytes:",
     "start": 56.082,
     "end": 56.537,
     "mono": false
    },
    {
     "text": "Hello,",
     "start": 56.778,
     "end": 57.13,
     "mono": false
    },
    {
     "text": "World!",
     "start": 57.5,
     "end": 57.929,
     "mono": false
    }
   ],
   "words": [
    {
     "t0": 49.076,
     "t1": 49.566,
     "text": "Inside"
    },
    {
     "t0": 49.578,
     "t1": 49.669,
     "text": "your"
    },
    {
     "t0": 49.669,
     "t1": 50.274,
     "text": "CPU"
    },
    {
     "t0": 50.558,
     "t1": 51.176,
     "text": "instructions"
    },
    {
     "t0": 51.189,
     "t1": 51.447,
     "text": "loop"
    },
    {
     "t0": 51.872,
     "t1": 52.246,
     "text": "fetch"
    },
    {
     "t0": 52.568,
     "t1": 53.045,
     "text": "decode"
    },
    {
     "t0": 53.444,
     "t1": 53.947,
     "text": "execute"
    },
    {
     "t0": 54.321,
     "t1": 54.604,
     "text": "Then"
    },
    {
     "t0": 54.617,
     "t1": 54.81,
     "text": "write"
    },
    {
     "t0": 54.823,
     "t1": 55.287,
     "text": "syscall"
    },
    {
     "t0": 55.3,
     "t1": 55.584,
     "text": "prints"
    },
    {
     "t0": 55.597,
     "t1": 56.099,
     "text": "fourteen"
    },
    {
     "t0": 56.112,
     "t1": 56.537,
     "text": "bytes"
    },
    {
     "t0": 56.808,
     "t1": 57.13,
     "text": "Hello"
    },
    {
     "t0": 57.53,
     "t1": 57.929,
     "text": "World"
    }
   ]
  },
  {
   "id": "L10",
   "speech": "Dot hex? That's Intel HEX, for microcontrollers. Linux runs E L F.",
   "start": 58.583,
   "end": 63.905,
   "tokens": [
    {
     "text": ".hex?",
     "start": 58.553,
     "end": 59.227,
     "mono": true
    },
    {
     "text": "That's",
     "start": 59.571,
     "end": 59.871,
     "mono": false
    },
    {
     "text": "Intel",
     "start": 59.854,
     "end": 60.258,
     "mono": false
    },
    {
     "text": "HEX,",
     "start": 60.241,
     "end": 60.992,
     "mono": false
    },
    {
     "text": "for",
     "start": 61.014,
     "end": 61.164,
     "mono": false
    },
    {
     "text": "microcontrollers.",
     "start": 61.143,
     "end": 62.178,
     "mono": false
    },
    {
     "text": "Linux",
     "start": 62.522,
     "end": 62.977,
     "mono": false
    },
    {
     "text": "runs",
     "start": 62.96,
     "end": 63.235,
     "mono": false
    },
    {
     "text": "ELF",
     "start": 63.218,
     "end": 63.905,
     "mono": false
    }
   ],
   "words": [
    {
     "t0": 58.583,
     "t1": 58.802,
     "text": "Dot"
    },
    {
     "t0": 58.815,
     "t1": 59.227,
     "text": "hex"
    },
    {
     "t0": 59.601,
     "t1": 59.871,
     "text": "That's"
    },
    {
     "t0": 59.884,
     "t1": 60.258,
     "text": "Intel"
    },
    {
     "t0": 60.271,
     "t1": 60.992,
     "text": "HEX"
    },
    {
     "t0": 61.044,
     "t1": 61.164,
     "text": "for"
    },
    {
     "t0": 61.173,
     "t1": 62.178,
     "text": "microcontrollers"
    },
    {
     "t0": 62.552,
     "t1": 62.977,
     "text": "Linux"
    },
    {
     "t0": 62.99,
     "t1": 63.235,
     "text": "runs"
    },
    {
     "t0": 63.248,
     "t1": 63.364,
     "text": "E"
    },
    {
     "t0": 63.364,
     "t1": 63.621,
     "text": "L"
    },
    {
     "t0": 63.634,
     "t1": 63.905,
     "text": "F"
    }
   ]
  },
  {
   "id": "L11",
   "speech": "Comment bytes, and follow at thelinux dot dev.",
   "start": 64.24,
   "end": 67.036,
   "tokens": [
    {
     "text": "Comment",
     "start": 64.21,
     "end": 64.652,
     "mono": false
    },
    {
     "text": "BYTES,",
     "start": 64.635,
     "end": 65.026,
     "mono": false
    },
    {
     "text": "and",
     "start": 65.164,
     "end": 65.314,
     "mono": false
    },
    {
     "text": "follow",
     "start": 65.292,
     "end": 65.825,
     "mono": false
    },
    {
     "text": "@thelinux.dev",
     "start": 65.808,
     "end": 67.036,
     "mono": true
    }
   ],
   "words": [
    {
     "t0": 64.24,
     "t1": 64.652,
     "text": "Comment"
    },
    {
     "t0": 64.665,
     "t1": 65.026,
     "text": "bytes"
    },
    {
     "t0": 65.194,
     "t1": 65.314,
     "text": "and"
    },
    {
     "t0": 65.322,
     "t1": 65.825,
     "text": "follow"
    },
    {
     "t0": 65.838,
     "t1": 65.941,
     "text": "at"
    },
    {
     "t0": 65.941,
     "t1": 66.405,
     "text": "thelinux"
    },
    {
     "t0": 66.418,
     "t1": 66.65,
     "text": "dot"
    },
    {
     "t0": 66.663,
     "t1": 67.036,
     "text": "dev"
    }
   ]
  }
 ]
};
