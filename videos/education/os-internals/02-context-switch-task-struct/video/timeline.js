window.TIMELINE = {
 "title": "Context Switching & task_struct (OS Internals 02)",
 "width": 1080,
 "height": 1920,
 "fps": 30,
 "duration": 53.667,
 "voice": "en-US-AndrewNeural",
 "rate": "-14%",
 "scenes": [
  {
   "id": "hook",
   "start": 0.0,
   "end": 9.056,
   "lines": [
    "L1"
   ]
  },
  {
   "id": "desk",
   "start": 9.056,
   "end": 18.58,
   "lines": [
    "L2"
   ]
  },
  {
   "id": "collision",
   "start": 18.58,
   "end": 29.573,
   "lines": [
    "L3"
   ]
  },
  {
   "id": "switch",
   "start": 29.573,
   "end": 38.632,
   "lines": [
    "L4"
   ]
  },
  {
   "id": "queues",
   "start": 38.632,
   "end": 44.827,
   "lines": [
    "L5"
   ]
  },
  {
   "id": "end",
   "start": 44.827,
   "end": 53.667,
   "lines": [
    "L6"
   ]
  }
 ],
 "lines": [
  {
   "id": "L1",
   "speech": "In Part one, we saw how Linux turns programs into processes. Now, how does one C P U core run dozens of them at once?",
   "start": 0.18,
   "end": 8.575,
   "tokens": [
    {
     "text": "In",
     "start": 0.15,
     "end": 0.4,
     "mono": false
    },
    {
     "text": "Part",
     "start": 0.383,
     "end": 0.776,
     "mono": false
    },
    {
     "text": "1,",
     "start": 0.76,
     "end": 1.067,
     "mono": false
    },
    {
     "text": "we",
     "start": 1.269,
     "end": 1.519,
     "mono": false
    },
    {
     "text": "saw",
     "start": 1.385,
     "end": 1.692,
     "mono": false
    },
    {
     "text": "how",
     "start": 1.676,
     "end": 1.939,
     "mono": false
    },
    {
     "text": "Linux",
     "start": 1.923,
     "end": 2.418,
     "mono": false
    },
    {
     "text": "turns",
     "start": 2.403,
     "end": 2.825,
     "mono": false
    },
    {
     "text": "programs",
     "start": 2.81,
     "end": 3.523,
     "mono": false
    },
    {
     "text": "into",
     "start": 3.508,
     "end": 3.758,
     "mono": false
    },
    {
     "text": "processes.",
     "start": 3.667,
     "end": 4.642,
     "mono": false
    },
    {
     "text": "Now,",
     "start": 5.042,
     "end": 5.61,
     "mono": false
    },
    {
     "text": "how",
     "start": 5.769,
     "end": 6.019,
     "mono": false
    },
    {
     "text": "does",
     "start": 5.87,
     "end": 6.12,
     "mono": false
    },
    {
     "text": "one",
     "start": 6.074,
     "end": 6.324,
     "mono": false
    },
    {
     "text": "CPU",
     "start": 6.263,
     "end": 6.845,
     "mono": true
    },
    {
     "text": "core",
     "start": 6.83,
     "end": 7.136,
     "mono": false
    },
    {
     "text": "run",
     "start": 7.12,
     "end": 7.383,
     "mono": false
    },
    {
     "text": "dozens",
     "start": 7.367,
     "end": 7.79,
     "mono": false
    },
    {
     "text": "of",
     "start": 7.774,
     "end": 8.024,
     "mono": false
    },
    {
     "text": "them",
     "start": 7.862,
     "end": 8.112,
     "mono": false
    },
    {
     "text": "at",
     "start": 8.021,
     "end": 8.271,
     "mono": false
    },
    {
     "text": "once?",
     "start": 8.123,
     "end": 8.575,
     "mono": false
    }
   ],
   "words": [
    {
     "t0": 0.18,
     "t1": 0.398,
     "text": "In"
    },
    {
     "t0": 0.413,
     "t1": 0.776,
     "text": "Part"
    },
    {
     "t0": 0.79,
     "t1": 1.067,
     "text": "one"
    },
    {
     "t0": 1.299,
     "t1": 1.415,
     "text": "we"
    },
    {
     "t0": 1.415,
     "t1": 1.692,
     "text": "saw"
    },
    {
     "t0": 1.706,
     "t1": 1.939,
     "text": "how"
    },
    {
     "t0": 1.953,
     "t1": 2.418,
     "text": "Linux"
    },
    {
     "t0": 2.433,
     "t1": 2.825,
     "text": "turns"
    },
    {
     "t0": 2.84,
     "t1": 3.523,
     "text": "programs"
    },
    {
     "t0": 3.538,
     "t1": 3.683,
     "text": "into"
    },
    {
     "t0": 3.697,
     "t1": 4.642,
     "text": "processes"
    },
    {
     "t0": 5.072,
     "t1": 5.61,
     "text": "Now"
    },
    {
     "t0": 5.799,
     "t1": 5.9,
     "text": "how"
    },
    {
     "t0": 5.9,
     "t1": 6.089,
     "text": "does"
    },
    {
     "t0": 6.104,
     "t1": 6.278,
     "text": "one"
    },
    {
     "t0": 6.293,
     "t1": 6.482,
     "text": "C"
    },
    {
     "t0": 6.496,
     "t1": 6.671,
     "text": "P"
    },
    {
     "t0": 6.685,
     "t1": 6.845,
     "text": "U"
    },
    {
     "t0": 6.86,
     "t1": 7.136,
     "text": "core"
    },
    {
     "t0": 7.15,
     "t1": 7.383,
     "text": "run"
    },
    {
     "t0": 7.397,
     "t1": 7.79,
     "text": "dozens"
    },
    {
     "t0": 7.804,
     "t1": 7.892,
     "text": "of"
    },
    {
     "t0": 7.892,
     "t1": 8.037,
     "text": "them"
    },
    {
     "t0": 8.051,
     "t1": 8.153,
     "text": "at"
    },
    {
     "t0": 8.153,
     "t1": 8.575,
     "text": "once"
    }
   ]
  },
  {
   "id": "L2",
   "speech": "Think of your processor like one small desk. Inside sit fast registers holding live numbers, plus a bookmark showing your next instruction.",
   "start": 9.276,
   "end": 18.099,
   "tokens": [
    {
     "text": "Think",
     "start": 9.246,
     "end": 9.552,
     "mono": false
    },
    {
     "text": "of",
     "start": 9.537,
     "end": 9.787,
     "mono": false
    },
    {
     "text": "your",
     "start": 9.624,
     "end": 9.874,
     "mono": false
    },
    {
     "text": "processor",
     "start": 9.77,
     "end": 10.439,
     "mono": false
    },
    {
     "text": "like",
     "start": 10.424,
     "end": 10.674,
     "mono": false
    },
    {
     "text": "one",
     "start": 10.627,
     "end": 10.877,
     "mono": false
    },
    {
     "text": "small",
     "start": 10.845,
     "end": 11.224,
     "mono": false
    },
    {
     "text": "desk.",
     "start": 11.209,
     "end": 11.733,
     "mono": false
    },
    {
     "text": "Inside",
     "start": 12.124,
     "end": 12.75,
     "mono": false
    },
    {
     "text": "sit",
     "start": 12.735,
     "end": 13.012,
     "mono": false
    },
    {
     "text": "fast",
     "start": 12.996,
     "end": 13.462,
     "mono": false
    },
    {
     "text": "registers",
     "start": 13.447,
     "end": 14.087,
     "mono": false
    },
    {
     "text": "holding",
     "start": 14.072,
     "end": 14.48,
     "mono": false
    },
    {
     "text": "live",
     "start": 14.464,
     "end": 14.814,
     "mono": false
    },
    {
     "text": "numbers,",
     "start": 14.799,
     "end": 15.381,
     "mono": false
    },
    {
     "text": "plus",
     "start": 15.584,
     "end": 15.875,
     "mono": false
    },
    {
     "text": "a",
     "start": 15.86,
     "end": 16.11,
     "mono": false
    },
    {
     "text": "bookmark",
     "start": 15.947,
     "end": 16.457,
     "mono": false
    },
    {
     "text": "showing",
     "start": 16.441,
     "end": 16.893,
     "mono": false
    },
    {
     "text": "your",
     "start": 16.877,
     "end": 17.127,
     "mono": false
    },
    {
     "text": "next",
     "start": 17.022,
     "end": 17.401,
     "mono": false
    },
    {
     "text": "instruction.",
     "start": 17.386,
     "end": 18.099,
     "mono": false
    }
   ],
   "words": [
    {
     "t0": 9.276,
     "t1": 9.552,
     "text": "Think"
    },
    {
     "t0": 9.567,
     "t1": 9.654,
     "text": "of"
    },
    {
     "t0": 9.654,
     "t1": 9.785,
     "text": "your"
    },
    {
     "t0": 9.8,
     "t1": 10.439,
     "text": "processor"
    },
    {
     "t0": 10.454,
     "t1": 10.643,
     "text": "like"
    },
    {
     "t0": 10.657,
     "t1": 10.861,
     "text": "one"
    },
    {
     "t0": 10.875,
     "t1": 11.224,
     "text": "small"
    },
    {
     "t0": 11.239,
     "t1": 11.733,
     "text": "desk"
    },
    {
     "t0": 12.154,
     "t1": 12.75,
     "text": "Inside"
    },
    {
     "t0": 12.765,
     "t1": 13.012,
     "text": "sit"
    },
    {
     "t0": 13.026,
     "t1": 13.462,
     "text": "fast"
    },
    {
     "t0": 13.477,
     "t1": 14.087,
     "text": "registers"
    },
    {
     "t0": 14.102,
     "t1": 14.48,
     "text": "holding"
    },
    {
     "t0": 14.494,
     "t1": 14.814,
     "text": "live"
    },
    {
     "t0": 14.829,
     "t1": 15.381,
     "text": "numbers"
    },
    {
     "t0": 15.614,
     "t1": 15.875,
     "text": "plus"
    },
    {
     "t0": 15.89,
     "t1": 15.977,
     "text": "a"
    },
    {
     "t0": 15.977,
     "t1": 16.457,
     "text": "bookmark"
    },
    {
     "t0": 16.471,
     "t1": 16.893,
     "text": "showing"
    },
    {
     "t0": 16.907,
     "t1": 17.038,
     "text": "your"
    },
    {
     "t0": 17.052,
     "t1": 17.401,
     "text": "next"
    },
    {
     "t0": 17.416,
     "t1": 18.099,
     "text": "instruction"
    }
   ]
  },
  {
   "id": "L3",
   "speech": "Suppose App one computes twelve plus twenty, pauses, and App two writes one hundred plus thirty five on that same desk. App one resumes with broken math.",
   "start": 18.8,
   "end": 29.091,
   "tokens": [
    {
     "text": "Suppose",
     "start": 18.77,
     "end": 19.309,
     "mono": false
    },
    {
     "text": "App",
     "start": 19.294,
     "end": 19.544,
     "mono": false
    },
    {
     "text": "1",
     "start": 19.526,
     "end": 19.776,
     "mono": false
    },
    {
     "text": "computes",
     "start": 19.715,
     "end": 20.254,
     "mono": false
    },
    {
     "text": "12 + 20,",
     "start": 20.238,
     "end": 21.402,
     "mono": true
    },
    {
     "text": "pauses,",
     "start": 21.561,
     "end": 22.376,
     "mono": false
    },
    {
     "text": "and",
     "start": 22.622,
     "end": 22.872,
     "mono": false
    },
    {
     "text": "App",
     "start": 22.782,
     "end": 23.032,
     "mono": false
    },
    {
     "text": "2",
     "start": 23.0,
     "end": 23.306,
     "mono": false
    },
    {
     "text": "writes",
     "start": 23.291,
     "end": 23.626,
     "mono": false
    },
    {
     "text": "100 + 35",
     "start": 23.611,
     "end": 25.443,
     "mono": true
    },
    {
     "text": "on",
     "start": 25.427,
     "end": 25.677,
     "mono": false
    },
    {
     "text": "that",
     "start": 25.515,
     "end": 25.765,
     "mono": false
    },
    {
     "text": "same",
     "start": 25.675,
     "end": 26.024,
     "mono": false
    },
    {
     "text": "desk.",
     "start": 26.009,
     "end": 26.533,
     "mono": false
    },
    {
     "text": "App",
     "start": 26.925,
     "end": 27.318,
     "mono": false
    },
    {
     "text": "1",
     "start": 27.302,
     "end": 27.552,
     "mono": false
    },
    {
     "text": "resumes",
     "start": 27.491,
     "end": 28.059,
     "mono": false
    },
    {
     "text": "with",
     "start": 28.044,
     "end": 28.294,
     "mono": false
    },
    {
     "text": "broken",
     "start": 28.204,
     "end": 28.655,
     "mono": false
    },
    {
     "text": "math.",
     "start": 28.64,
     "end": 29.091,
     "mono": false
    }
   ],
   "words": [
    {
     "t0": 18.8,
     "t1": 19.309,
     "text": "Suppose"
    },
    {
     "t0": 19.324,
     "t1": 19.542,
     "text": "App"
    },
    {
     "t0": 19.556,
     "t1": 19.731,
     "text": "one"
    },
    {
     "t0": 19.745,
     "t1": 20.254,
     "text": "computes"
    },
    {
     "t0": 20.268,
     "t1": 20.632,
     "text": "twelve"
    },
    {
     "t0": 20.646,
     "t1": 20.937,
     "text": "plus"
    },
    {
     "t0": 20.952,
     "t1": 21.402,
     "text": "twenty"
    },
    {
     "t0": 21.591,
     "t1": 22.376,
     "text": "pauses"
    },
    {
     "t0": 22.652,
     "t1": 22.798,
     "text": "and"
    },
    {
     "t0": 22.812,
     "t1": 23.016,
     "text": "App"
    },
    {
     "t0": 23.03,
     "t1": 23.306,
     "text": "two"
    },
    {
     "t0": 23.321,
     "t1": 23.626,
     "text": "writes"
    },
    {
     "t0": 23.641,
     "t1": 23.815,
     "text": "one"
    },
    {
     "t0": 23.83,
     "t1": 24.266,
     "text": "hundred"
    },
    {
     "t0": 24.28,
     "t1": 24.658,
     "text": "plus"
    },
    {
     "t0": 24.673,
     "t1": 24.978,
     "text": "thirty"
    },
    {
     "t0": 24.992,
     "t1": 25.443,
     "text": "five"
    },
    {
     "t0": 25.457,
     "t1": 25.545,
     "text": "on"
    },
    {
     "t0": 25.545,
     "t1": 25.69,
     "text": "that"
    },
    {
     "t0": 25.705,
     "t1": 26.024,
     "text": "same"
    },
    {
     "t0": 26.039,
     "t1": 26.533,
     "text": "desk"
    },
    {
     "t0": 26.955,
     "t1": 27.318,
     "text": "App"
    },
    {
     "t0": 27.332,
     "t1": 27.507,
     "text": "one"
    },
    {
     "t0": 27.521,
     "t1": 28.059,
     "text": "resumes"
    },
    {
     "t0": 28.074,
     "t1": 28.219,
     "text": "with"
    },
    {
     "t0": 28.234,
     "t1": 28.655,
     "text": "broken"
    },
    {
     "t0": 28.67,
     "t1": 29.091,
     "text": "math"
    }
   ]
  },
  {
   "id": "L4",
   "speech": "So Linux performs a context switch. It saves every register and bookmark into task struct, then loads the next app cleanly.",
   "start": 29.793,
   "end": 38.15,
   "tokens": [
    {
     "text": "So",
     "start": 29.763,
     "end": 30.098,
     "mono": false
    },
    {
     "text": "Linux",
     "start": 30.082,
     "end": 30.49,
     "mono": false
    },
    {
     "text": "performs",
     "start": 30.475,
     "end": 31.072,
     "mono": false
    },
    {
     "text": "a",
     "start": 31.056,
     "end": 31.306,
     "mono": false
    },
    {
     "text": "context",
     "start": 31.144,
     "end": 31.813,
     "mono": false
    },
    {
     "text": "switch.",
     "start": 31.798,
     "end": 32.322,
     "mono": false
    },
    {
     "text": "It",
     "start": 32.713,
     "end": 32.963,
     "mono": false
    },
    {
     "text": "saves",
     "start": 32.946,
     "end": 33.368,
     "mono": false
    },
    {
     "text": "every",
     "start": 33.353,
     "end": 33.63,
     "mono": false
    },
    {
     "text": "register",
     "start": 33.614,
     "end": 34.255,
     "mono": false
    },
    {
     "text": "and",
     "start": 34.283,
     "end": 34.533,
     "mono": false
    },
    {
     "text": "bookmark",
     "start": 34.399,
     "end": 34.982,
     "mono": false
    },
    {
     "text": "into",
     "start": 34.981,
     "end": 35.231,
     "mono": false
    },
    {
     "text": "task_struct,",
     "start": 35.17,
     "end": 36.057,
     "mono": true
    },
    {
     "text": "then",
     "start": 36.434,
     "end": 36.684,
     "mono": false
    },
    {
     "text": "loads",
     "start": 36.623,
     "end": 36.987,
     "mono": false
    },
    {
     "text": "the",
     "start": 36.972,
     "end": 37.222,
     "mono": false
    },
    {
     "text": "next",
     "start": 37.059,
     "end": 37.438,
     "mono": false
    },
    {
     "text": "app",
     "start": 37.423,
     "end": 37.673,
     "mono": false
    },
    {
     "text": "cleanly.",
     "start": 37.582,
     "end": 38.15,
     "mono": false
    }
   ],
   "words": [
    {
     "t0": 29.793,
     "t1": 30.098,
     "text": "So"
    },
    {
     "t0": 30.112,
     "t1": 30.49,
     "text": "Linux"
    },
    {
     "t0": 30.505,
     "t1": 31.072,
     "text": "performs"
    },
    {
     "t0": 31.086,
     "t1": 31.174,
     "text": "a"
    },
    {
     "t0": 31.174,
     "t1": 31.813,
     "text": "context"
    },
    {
     "t0": 31.828,
     "t1": 32.322,
     "text": "switch"
    },
    {
     "t0": 32.743,
     "t1": 32.961,
     "text": "It"
    },
    {
     "t0": 32.976,
     "t1": 33.368,
     "text": "saves"
    },
    {
     "t0": 33.383,
     "t1": 33.63,
     "text": "every"
    },
    {
     "t0": 33.644,
     "t1": 34.255,
     "text": "register"
    },
    {
     "t0": 34.313,
     "t1": 34.429,
     "text": "and"
    },
    {
     "t0": 34.429,
     "t1": 34.982,
     "text": "bookmark"
    },
    {
     "t0": 35.011,
     "t1": 35.185,
     "text": "into"
    },
    {
     "t0": 35.2,
     "t1": 35.578,
     "text": "task"
    },
    {
     "t0": 35.592,
     "t1": 36.057,
     "text": "struct"
    },
    {
     "t0": 36.464,
     "t1": 36.639,
     "text": "then"
    },
    {
     "t0": 36.653,
     "t1": 36.987,
     "text": "loads"
    },
    {
     "t0": 37.002,
     "t1": 37.089,
     "text": "the"
    },
    {
     "t0": 37.089,
     "t1": 37.438,
     "text": "next"
    },
    {
     "t0": 37.453,
     "t1": 37.598,
     "text": "app"
    },
    {
     "t0": 37.612,
     "t1": 38.15,
     "text": "cleanly"
    }
   ]
  },
  {
   "id": "L5",
   "speech": "Each task struct waits in a ready queue, keeping every running app isolated and exact.",
   "start": 38.852,
   "end": 44.346,
   "tokens": [
    {
     "text": "Each",
     "start": 38.822,
     "end": 39.186,
     "mono": false
    },
    {
     "text": "task_struct",
     "start": 39.171,
     "end": 39.956,
     "mono": true
    },
    {
     "text": "waits",
     "start": 39.941,
     "end": 40.276,
     "mono": false
    },
    {
     "text": "in",
     "start": 40.261,
     "end": 40.511,
     "mono": false
    },
    {
     "text": "a",
     "start": 40.377,
     "end": 40.627,
     "mono": false
    },
    {
     "text": "ready",
     "start": 40.45,
     "end": 40.799,
     "mono": false
    },
    {
     "text": "queue,",
     "start": 40.784,
     "end": 41.148,
     "mono": false
    },
    {
     "text": "keeping",
     "start": 41.554,
     "end": 41.991,
     "mono": false
    },
    {
     "text": "every",
     "start": 41.976,
     "end": 42.297,
     "mono": false
    },
    {
     "text": "running",
     "start": 42.281,
     "end": 42.631,
     "mono": false
    },
    {
     "text": "app",
     "start": 42.615,
     "end": 42.878,
     "mono": false
    },
    {
     "text": "isolated",
     "start": 42.862,
     "end": 43.532,
     "mono": false
    },
    {
     "text": "and",
     "start": 43.517,
     "end": 43.767,
     "mono": false
    },
    {
     "text": "exact.",
     "start": 43.647,
     "end": 44.346,
     "mono": false
    }
   ],
   "words": [
    {
     "t0": 38.852,
     "t1": 39.186,
     "text": "Each"
    },
    {
     "t0": 39.201,
     "t1": 39.535,
     "text": "task"
    },
    {
     "t0": 39.549,
     "t1": 39.956,
     "text": "struct"
    },
    {
     "t0": 39.971,
     "t1": 40.276,
     "text": "waits"
    },
    {
     "t0": 40.291,
     "t1": 40.407,
     "text": "in"
    },
    {
     "t0": 40.407,
     "t1": 40.48,
     "text": "a"
    },
    {
     "t0": 40.48,
     "t1": 40.799,
     "text": "ready"
    },
    {
     "t0": 40.814,
     "t1": 41.148,
     "text": "queue"
    },
    {
     "t0": 41.584,
     "t1": 41.991,
     "text": "keeping"
    },
    {
     "t0": 42.006,
     "t1": 42.297,
     "text": "every"
    },
    {
     "t0": 42.311,
     "t1": 42.631,
     "text": "running"
    },
    {
     "t0": 42.645,
     "t1": 42.878,
     "text": "app"
    },
    {
     "t0": 42.892,
     "t1": 43.532,
     "text": "isolated"
    },
    {
     "t0": 43.547,
     "t1": 43.666,
     "text": "and"
    },
    {
     "t0": 43.677,
     "t1": 44.346,
     "text": "exact"
    }
   ]
  },
  {
   "id": "L6",
   "speech": "Save registers, load the next app, swap back. Comment C switch for the notes, and follow at thelinux dot dev.",
   "start": 45.047,
   "end": 53.1,
   "tokens": [
    {
     "text": "Save",
     "start": 45.017,
     "end": 45.454,
     "mono": false
    },
    {
     "text": "registers,",
     "start": 45.439,
     "end": 46.152,
     "mono": false
    },
    {
     "text": "load",
     "start": 46.413,
     "end": 46.69,
     "mono": false
    },
    {
     "text": "the",
     "start": 46.674,
     "end": 46.924,
     "mono": false
    },
    {
     "text": "next",
     "start": 46.762,
     "end": 47.155,
     "mono": false
    },
    {
     "text": "app,",
     "start": 47.14,
     "end": 47.417,
     "mono": false
    },
    {
     "text": "swap",
     "start": 47.75,
     "end": 48.143,
     "mono": false
    },
    {
     "text": "back.",
     "start": 48.128,
     "end": 48.55,
     "mono": false
    },
    {
     "text": "Comment",
     "start": 48.942,
     "end": 49.495,
     "mono": false
    },
    {
     "text": "\"CSWITCH\"",
     "start": 49.48,
     "end": 50.091,
     "mono": true
    },
    {
     "text": "for",
     "start": 50.076,
     "end": 50.326,
     "mono": false
    },
    {
     "text": "the",
     "start": 50.206,
     "end": 50.456,
     "mono": false
    },
    {
     "text": "notes,",
     "start": 50.294,
     "end": 50.803,
     "mono": false
    },
    {
     "text": "and",
     "start": 51.035,
     "end": 51.285,
     "mono": false
    },
    {
     "text": "follow",
     "start": 51.18,
     "end": 51.792,
     "mono": false
    },
    {
     "text": "@thelinux.dev",
     "start": 51.776,
     "end": 53.1,
     "mono": true
    }
   ],
   "words": [
    {
     "t0": 45.047,
     "t1": 45.454,
     "text": "Save"
    },
    {
     "t0": 45.469,
     "t1": 46.152,
     "text": "registers"
    },
    {
     "t0": 46.443,
     "t1": 46.69,
     "text": "load"
    },
    {
     "t0": 46.704,
     "t1": 46.792,
     "text": "the"
    },
    {
     "t0": 46.792,
     "t1": 47.155,
     "text": "next"
    },
    {
     "t0": 47.17,
     "t1": 47.417,
     "text": "app"
    },
    {
     "t0": 47.78,
     "t1": 48.143,
     "text": "swap"
    },
    {
     "t0": 48.158,
     "t1": 48.55,
     "text": "back"
    },
    {
     "t0": 48.972,
     "t1": 49.495,
     "text": "Comment"
    },
    {
     "t0": 49.51,
     "t1": 49.728,
     "text": "C"
    },
    {
     "t0": 49.742,
     "t1": 50.091,
     "text": "switch"
    },
    {
     "t0": 50.106,
     "t1": 50.226,
     "text": "for"
    },
    {
     "t0": 50.236,
     "t1": 50.324,
     "text": "the"
    },
    {
     "t0": 50.324,
     "t1": 50.803,
     "text": "notes"
    },
    {
     "t0": 51.065,
     "t1": 51.196,
     "text": "and"
    },
    {
     "t0": 51.21,
     "t1": 51.792,
     "text": "follow"
    },
    {
     "t0": 51.806,
     "t1": 51.908,
     "text": "at"
    },
    {
     "t0": 51.908,
     "t1": 52.417,
     "text": "thelinux"
    },
    {
     "t0": 52.431,
     "t1": 52.678,
     "text": "dot"
    },
    {
     "t0": 52.693,
     "t1": 53.1,
     "text": "dev"
    }
   ]
  }
 ]
};
