window.TIMELINE = {
 "title": "A Program Is Not a Process (OS Internals 01)",
 "width": 1080,
 "height": 1920,
 "fps": 30,
 "duration": 58.3,
 "voice": "en-US-AndrewNeural",
 "rate": "-14%",
 "scenes": [
  {
   "id": "hook",
   "start": 0.0,
   "end": 6.237,
   "lines": [
    "L1"
   ]
  },
  {
   "id": "program",
   "start": 6.237,
   "end": 17.839,
   "lines": [
    "L2"
   ]
  },
  {
   "id": "memory",
   "start": 17.839,
   "end": 28.628,
   "lines": [
    "L3"
   ]
  },
  {
   "id": "two_windows",
   "start": 28.628,
   "end": 37.731,
   "lines": [
    "L4"
   ]
  },
  {
   "id": "python",
   "start": 37.731,
   "end": 48.025,
   "lines": [
    "L5"
   ]
  },
  {
   "id": "end",
   "start": 48.025,
   "end": 58.3,
   "lines": [
    "L6"
   ]
  }
 ],
 "lines": [
  {
   "id": "L1",
   "speech": "People say your computer runs programs. Actually, Linux turns them into processes.",
   "start": 0.18,
   "end": 5.755,
   "tokens": [
    {
     "text": "People",
     "start": 0.15,
     "end": 0.616,
     "mono": false
    },
    {
     "text": "say",
     "start": 0.601,
     "end": 0.851,
     "mono": false
    },
    {
     "text": "your",
     "start": 0.804,
     "end": 1.054,
     "mono": false
    },
    {
     "text": "computer",
     "start": 0.964,
     "end": 1.488,
     "mono": false
    },
    {
     "text": "runs",
     "start": 1.473,
     "end": 1.723,
     "mono": false
    },
    {
     "text": "programs.",
     "start": 1.705,
     "end": 2.578,
     "mono": false
    },
    {
     "text": "Actually,",
     "start": 2.978,
     "end": 3.662,
     "mono": false
    },
    {
     "text": "Linux",
     "start": 3.69,
     "end": 4.098,
     "mono": false
    },
    {
     "text": "turns",
     "start": 4.083,
     "end": 4.505,
     "mono": false
    },
    {
     "text": "them",
     "start": 4.49,
     "end": 4.74,
     "mono": false
    },
    {
     "text": "into",
     "start": 4.649,
     "end": 4.899,
     "mono": false
    },
    {
     "text": "processes.",
     "start": 4.853,
     "end": 5.755,
     "mono": false
    }
   ],
   "words": [
    {
     "t0": 0.18,
     "t1": 0.616,
     "text": "People"
    },
    {
     "t0": 0.631,
     "t1": 0.82,
     "text": "say"
    },
    {
     "t0": 0.834,
     "t1": 0.979,
     "text": "your"
    },
    {
     "t0": 0.994,
     "t1": 1.488,
     "text": "computer"
    },
    {
     "t0": 1.503,
     "t1": 1.721,
     "text": "runs"
    },
    {
     "t0": 1.735,
     "t1": 2.578,
     "text": "programs"
    },
    {
     "t0": 3.008,
     "t1": 3.662,
     "text": "Actually"
    },
    {
     "t0": 3.72,
     "t1": 4.098,
     "text": "Linux"
    },
    {
     "t0": 4.113,
     "t1": 4.505,
     "text": "turns"
    },
    {
     "t0": 4.52,
     "t1": 4.665,
     "text": "them"
    },
    {
     "t0": 4.679,
     "t1": 4.868,
     "text": "into"
    },
    {
     "t0": 4.883,
     "t1": 5.755,
     "text": "processes"
    }
   ]
  },
  {
   "id": "L2",
   "speech": "On your drive, a program is passive. Just stored instructions and starting data, sitting quietly like a closed book. Zero memory, zero C P U.",
   "start": 6.457,
   "end": 17.358,
   "tokens": [
    {
     "text": "On",
     "start": 6.427,
     "end": 6.689,
     "mono": false
    },
    {
     "text": "your",
     "start": 6.674,
     "end": 6.924,
     "mono": false
    },
    {
     "text": "drive,",
     "start": 6.79,
     "end": 7.227,
     "mono": false
    },
    {
     "text": "a",
     "start": 7.575,
     "end": 7.825,
     "mono": false
    },
    {
     "text": "program",
     "start": 7.633,
     "end": 8.259,
     "mono": false
    },
    {
     "text": "is",
     "start": 8.258,
     "end": 8.508,
     "mono": false
    },
    {
     "text": "passive.",
     "start": 8.403,
     "end": 9.116,
     "mono": false
    },
    {
     "text": "Just",
     "start": 9.508,
     "end": 9.858,
     "mono": false
    },
    {
     "text": "stored",
     "start": 9.842,
     "end": 10.134,
     "mono": false
    },
    {
     "text": "instructions",
     "start": 10.118,
     "end": 10.904,
     "mono": false
    },
    {
     "text": "and",
     "start": 10.889,
     "end": 11.139,
     "mono": false
    },
    {
     "text": "starting",
     "start": 11.005,
     "end": 11.486,
     "mono": false
    },
    {
     "text": "data,",
     "start": 11.47,
     "end": 11.863,
     "mono": false
    },
    {
     "text": "sitting",
     "start": 12.197,
     "end": 12.489,
     "mono": false
    },
    {
     "text": "quietly",
     "start": 12.473,
     "end": 13.099,
     "mono": false
    },
    {
     "text": "like",
     "start": 13.084,
     "end": 13.334,
     "mono": false
    },
    {
     "text": "a",
     "start": 13.316,
     "end": 13.566,
     "mono": false
    },
    {
     "text": "closed",
     "start": 13.389,
     "end": 13.884,
     "mono": false
    },
    {
     "text": "book.",
     "start": 13.868,
     "end": 14.247,
     "mono": false
    },
    {
     "text": "Zero",
     "start": 14.639,
     "end": 15.148,
     "mono": false
    },
    {
     "text": "memory,",
     "start": 15.133,
     "end": 15.715,
     "mono": false
    },
    {
     "text": "zero",
     "start": 16.194,
     "end": 16.587,
     "mono": false
    },
    {
     "text": "CPU.",
     "start": 16.572,
     "end": 17.358,
     "mono": true
    }
   ],
   "words": [
    {
     "t0": 6.457,
     "t1": 6.689,
     "text": "On"
    },
    {
     "t0": 6.704,
     "t1": 6.82,
     "text": "your"
    },
    {
     "t0": 6.82,
     "t1": 7.227,
     "text": "drive"
    },
    {
     "t0": 7.605,
     "t1": 7.665,
     "text": "a"
    },
    {
     "t0": 7.663,
     "t1": 8.259,
     "text": "program"
    },
    {
     "t0": 8.288,
     "t1": 8.419,
     "text": "is"
    },
    {
     "t0": 8.433,
     "t1": 9.116,
     "text": "passive"
    },
    {
     "t0": 9.538,
     "t1": 9.858,
     "text": "Just"
    },
    {
     "t0": 9.872,
     "t1": 10.134,
     "text": "stored"
    },
    {
     "t0": 10.148,
     "t1": 10.904,
     "text": "instructions"
    },
    {
     "t0": 10.919,
     "t1": 11.035,
     "text": "and"
    },
    {
     "t0": 11.035,
     "t1": 11.486,
     "text": "starting"
    },
    {
     "t0": 11.5,
     "t1": 11.863,
     "text": "data"
    },
    {
     "t0": 12.227,
     "t1": 12.489,
     "text": "sitting"
    },
    {
     "t0": 12.503,
     "t1": 13.099,
     "text": "quietly"
    },
    {
     "t0": 13.114,
     "t1": 13.332,
     "text": "like"
    },
    {
     "t0": 13.346,
     "t1": 13.419,
     "text": "a"
    },
    {
     "t0": 13.419,
     "t1": 13.884,
     "text": "closed"
    },
    {
     "t0": 13.898,
     "t1": 14.247,
     "text": "book"
    },
    {
     "t0": 14.669,
     "t1": 15.148,
     "text": "Zero"
    },
    {
     "t0": 15.163,
     "t1": 15.715,
     "text": "memory"
    },
    {
     "t0": 16.224,
     "t1": 16.587,
     "text": "zero"
    },
    {
     "t0": 16.602,
     "t1": 16.863,
     "text": "C"
    },
    {
     "t0": 16.878,
     "t1": 17.125,
     "text": "P"
    },
    {
     "t0": 17.14,
     "t1": 17.358,
     "text": "U"
    }
   ]
  },
  {
   "id": "L3",
   "speech": "When you open it, the O S loads it into memory and builds four zones. Locked text for code, fixed data, a growing heap, and a stack for calls.",
   "start": 18.059,
   "end": 28.146,
   "tokens": [
    {
     "text": "When",
     "start": 18.029,
     "end": 18.292,
     "mono": false
    },
    {
     "text": "you",
     "start": 18.276,
     "end": 18.526,
     "mono": false
    },
    {
     "text": "open",
     "start": 18.407,
     "end": 18.742,
     "mono": false
    },
    {
     "text": "it,",
     "start": 18.727,
     "end": 18.977,
     "mono": false
    },
    {
     "text": "the",
     "start": 19.177,
     "end": 19.427,
     "mono": false
    },
    {
     "text": "OS",
     "start": 19.337,
     "end": 19.803,
     "mono": true
    },
    {
     "text": "loads",
     "start": 19.788,
     "end": 20.123,
     "mono": false
    },
    {
     "text": "it",
     "start": 20.108,
     "end": 20.358,
     "mono": false
    },
    {
     "text": "into",
     "start": 20.209,
     "end": 20.459,
     "mono": false
    },
    {
     "text": "memory",
     "start": 20.413,
     "end": 21.039,
     "mono": false
    },
    {
     "text": "and",
     "start": 21.023,
     "end": 21.273,
     "mono": false
    },
    {
     "text": "builds",
     "start": 21.169,
     "end": 21.548,
     "mono": false
    },
    {
     "text": "four",
     "start": 21.532,
     "end": 21.867,
     "mono": false
    },
    {
     "text": "zones.",
     "start": 21.852,
     "end": 22.463,
     "mono": false
    },
    {
     "text": "Locked",
     "start": 22.855,
     "end": 23.292,
     "mono": false
    },
    {
     "text": "TEXT",
     "start": 23.276,
     "end": 23.568,
     "mono": true
    },
    {
     "text": "for",
     "start": 23.552,
     "end": 23.802,
     "mono": false
    },
    {
     "text": "code,",
     "start": 23.727,
     "end": 24.222,
     "mono": false
    },
    {
     "text": "fixed",
     "start": 24.628,
     "end": 24.963,
     "mono": false
    },
    {
     "text": "DATA,",
     "start": 24.948,
     "end": 25.327,
     "mono": true
    },
    {
     "text": "a",
     "start": 25.704,
     "end": 25.954,
     "mono": false
    },
    {
     "text": "growing",
     "start": 25.762,
     "end": 26.199,
     "mono": false
    },
    {
     "text": "HEAP,",
     "start": 26.183,
     "end": 26.548,
     "mono": true
    },
    {
     "text": "and",
     "start": 26.954,
     "end": 27.204,
     "mono": false
    },
    {
     "text": "a",
     "start": 27.055,
     "end": 27.305,
     "mono": false
    },
    {
     "text": "STACK",
     "start": 27.128,
     "end": 27.492,
     "mono": true
    },
    {
     "text": "for",
     "start": 27.477,
     "end": 27.727,
     "mono": false
    },
    {
     "text": "calls.",
     "start": 27.622,
     "end": 28.146,
     "mono": false
    }
   ],
   "words": [
    {
     "t0": 18.059,
     "t1": 18.292,
     "text": "When"
    },
    {
     "t0": 18.306,
     "t1": 18.426,
     "text": "you"
    },
    {
     "t0": 18.437,
     "t1": 18.742,
     "text": "open"
    },
    {
     "t0": 18.757,
     "t1": 18.888,
     "text": "it"
    },
    {
     "t0": 19.207,
     "t1": 19.338,
     "text": "the"
    },
    {
     "t0": 19.367,
     "t1": 19.6,
     "text": "O"
    },
    {
     "t0": 19.614,
     "t1": 19.803,
     "text": "S"
    },
    {
     "t0": 19.818,
     "t1": 20.123,
     "text": "loads"
    },
    {
     "t0": 20.138,
     "t1": 20.239,
     "text": "it"
    },
    {
     "t0": 20.239,
     "t1": 20.428,
     "text": "into"
    },
    {
     "t0": 20.443,
     "t1": 21.039,
     "text": "memory"
    },
    {
     "t0": 21.053,
     "t1": 21.184,
     "text": "and"
    },
    {
     "t0": 21.199,
     "t1": 21.548,
     "text": "builds"
    },
    {
     "t0": 21.562,
     "t1": 21.867,
     "text": "four"
    },
    {
     "t0": 21.882,
     "t1": 22.463,
     "text": "zones"
    },
    {
     "t0": 22.885,
     "t1": 23.292,
     "text": "Locked"
    },
    {
     "t0": 23.306,
     "t1": 23.568,
     "text": "text"
    },
    {
     "t0": 23.582,
     "t1": 23.742,
     "text": "for"
    },
    {
     "t0": 23.757,
     "t1": 24.222,
     "text": "code"
    },
    {
     "t0": 24.658,
     "t1": 24.963,
     "text": "fixed"
    },
    {
     "t0": 24.978,
     "t1": 25.327,
     "text": "data"
    },
    {
     "t0": 25.734,
     "t1": 25.794,
     "text": "a"
    },
    {
     "t0": 25.792,
     "t1": 26.199,
     "text": "growing"
    },
    {
     "t0": 26.213,
     "t1": 26.548,
     "text": "heap"
    },
    {
     "t0": 26.984,
     "t1": 27.085,
     "text": "and"
    },
    {
     "t0": 27.085,
     "t1": 27.158,
     "text": "a"
    },
    {
     "t0": 27.158,
     "t1": 27.492,
     "text": "stack"
    },
    {
     "t0": 27.507,
     "t1": 27.638,
     "text": "for"
    },
    {
     "t0": 27.652,
     "t1": 28.146,
     "text": "calls"
    }
   ]
  },
  {
   "id": "L4",
   "speech": "Now open two files in the same text editor. Both share the same code, yet a huge file grows its own private heap untouched.",
   "start": 28.848,
   "end": 37.249,
   "tokens": [
    {
     "text": "Now",
     "start": 28.818,
     "end": 29.255,
     "mono": false
    },
    {
     "text": "open",
     "start": 29.298,
     "end": 29.56,
     "mono": false
    },
    {
     "text": "two",
     "start": 29.545,
     "end": 29.795,
     "mono": false
    },
    {
     "text": "files",
     "start": 29.748,
     "end": 30.287,
     "mono": false
    },
    {
     "text": "in",
     "start": 30.271,
     "end": 30.521,
     "mono": false
    },
    {
     "text": "the",
     "start": 30.359,
     "end": 30.609,
     "mono": false
    },
    {
     "text": "same",
     "start": 30.446,
     "end": 30.839,
     "mono": false
    },
    {
     "text": "text",
     "start": 30.824,
     "end": 31.232,
     "mono": false
    },
    {
     "text": "editor.",
     "start": 31.216,
     "end": 31.639,
     "mono": false
    },
    {
     "text": "Both",
     "start": 32.03,
     "end": 32.409,
     "mono": false
    },
    {
     "text": "share",
     "start": 32.393,
     "end": 32.685,
     "mono": false
    },
    {
     "text": "the",
     "start": 32.67,
     "end": 32.92,
     "mono": false
    },
    {
     "text": "same",
     "start": 32.757,
     "end": 33.136,
     "mono": false
    },
    {
     "text": "code,",
     "start": 33.12,
     "end": 33.572,
     "mono": false
    },
    {
     "text": "yet",
     "start": 33.891,
     "end": 34.141,
     "mono": false
    },
    {
     "text": "a",
     "start": 34.007,
     "end": 34.257,
     "mono": false
    },
    {
     "text": "huge",
     "start": 34.05,
     "end": 34.662,
     "mono": false
    },
    {
     "text": "file",
     "start": 34.646,
     "end": 35.098,
     "mono": false
    },
    {
     "text": "grows",
     "start": 35.082,
     "end": 35.461,
     "mono": false
    },
    {
     "text": "its",
     "start": 35.446,
     "end": 35.696,
     "mono": false
    },
    {
     "text": "own",
     "start": 35.606,
     "end": 35.868,
     "mono": false
    },
    {
     "text": "private",
     "start": 35.853,
     "end": 36.29,
     "mono": false
    },
    {
     "text": "HEAP",
     "start": 36.274,
     "end": 36.595,
     "mono": true
    },
    {
     "text": "untouched.",
     "start": 36.58,
     "end": 37.249,
     "mono": false
    }
   ],
   "words": [
    {
     "t0": 28.848,
     "t1": 29.255,
     "text": "Now"
    },
    {
     "t0": 29.328,
     "t1": 29.56,
     "text": "open"
    },
    {
     "t0": 29.575,
     "t1": 29.764,
     "text": "two"
    },
    {
     "t0": 29.778,
     "t1": 30.287,
     "text": "files"
    },
    {
     "t0": 30.301,
     "t1": 30.389,
     "text": "in"
    },
    {
     "t0": 30.389,
     "t1": 30.476,
     "text": "the"
    },
    {
     "t0": 30.476,
     "t1": 30.839,
     "text": "same"
    },
    {
     "t0": 30.854,
     "t1": 31.232,
     "text": "text"
    },
    {
     "t0": 31.246,
     "t1": 31.639,
     "text": "editor"
    },
    {
     "t0": 32.06,
     "t1": 32.409,
     "text": "Both"
    },
    {
     "t0": 32.423,
     "t1": 32.685,
     "text": "share"
    },
    {
     "t0": 32.7,
     "t1": 32.787,
     "text": "the"
    },
    {
     "t0": 32.787,
     "t1": 33.136,
     "text": "same"
    },
    {
     "t0": 33.15,
     "t1": 33.572,
     "text": "code"
    },
    {
     "t0": 33.921,
     "t1": 34.037,
     "text": "yet"
    },
    {
     "t0": 34.037,
     "t1": 34.097,
     "text": "a"
    },
    {
     "t0": 34.08,
     "t1": 34.662,
     "text": "huge"
    },
    {
     "t0": 34.676,
     "t1": 35.098,
     "text": "file"
    },
    {
     "t0": 35.112,
     "t1": 35.461,
     "text": "grows"
    },
    {
     "t0": 35.476,
     "t1": 35.621,
     "text": "its"
    },
    {
     "t0": 35.636,
     "t1": 35.868,
     "text": "own"
    },
    {
     "t0": 35.883,
     "t1": 36.29,
     "text": "private"
    },
    {
     "t0": 36.304,
     "t1": 36.595,
     "text": "heap"
    },
    {
     "t0": 36.61,
     "t1": 37.249,
     "text": "untouched"
    }
   ]
  },
  {
   "id": "L5",
   "speech": "And notice Python: when running python three on app dot pie, python three sits in text as the program. Your script loads into heap as data.",
   "start": 37.951,
   "end": 47.544,
   "tokens": [
    {
     "text": "And",
     "start": 37.921,
     "end": 38.183,
     "mono": false
    },
    {
     "text": "notice",
     "start": 38.168,
     "end": 38.532,
     "mono": false
    },
    {
     "text": "Python:",
     "start": 38.517,
     "end": 39.186,
     "mono": false
    },
    {
     "text": "when",
     "start": 39.592,
     "end": 39.842,
     "mono": false
    },
    {
     "text": "running",
     "start": 39.767,
     "end": 40.073,
     "mono": false
    },
    {
     "text": "python3",
     "start": 40.057,
     "end": 41.003,
     "mono": true
    },
    {
     "text": "on",
     "start": 40.987,
     "end": 41.237,
     "mono": false
    },
    {
     "text": "app.py,",
     "start": 41.205,
     "end": 42.311,
     "mono": true
    },
    {
     "text": "python3",
     "start": 42.455,
     "end": 43.387,
     "mono": true
    },
    {
     "text": "sits",
     "start": 43.371,
     "end": 43.779,
     "mono": false
    },
    {
     "text": "in",
     "start": 43.764,
     "end": 44.014,
     "mono": false
    },
    {
     "text": "TEXT",
     "start": 43.88,
     "end": 44.273,
     "mono": true
    },
    {
     "text": "as",
     "start": 44.258,
     "end": 44.508,
     "mono": false
    },
    {
     "text": "the",
     "start": 44.36,
     "end": 44.61,
     "mono": false
    },
    {
     "text": "program.",
     "start": 44.461,
     "end": 45.102,
     "mono": false
    },
    {
     "text": "Your",
     "start": 45.493,
     "end": 45.756,
     "mono": false
    },
    {
     "text": "script",
     "start": 45.74,
     "end": 46.148,
     "mono": false
    },
    {
     "text": "loads",
     "start": 46.133,
     "end": 46.526,
     "mono": false
    },
    {
     "text": "into",
     "start": 46.511,
     "end": 46.761,
     "mono": false
    },
    {
     "text": "HEAP",
     "start": 46.685,
     "end": 46.935,
     "mono": true
    },
    {
     "text": "as",
     "start": 46.918,
     "end": 47.168,
     "mono": false
    },
    {
     "text": "data.",
     "start": 47.063,
     "end": 47.544,
     "mono": false
    }
   ],
   "words": [
    {
     "t0": 37.951,
     "t1": 38.183,
     "text": "And"
    },
    {
     "t0": 38.198,
     "t1": 38.532,
     "text": "notice"
    },
    {
     "t0": 38.547,
     "t1": 39.186,
     "text": "Python"
    },
    {
     "t0": 39.622,
     "t1": 39.782,
     "text": "when"
    },
    {
     "t0": 39.797,
     "t1": 40.073,
     "text": "running"
    },
    {
     "t0": 40.087,
     "t1": 40.61,
     "text": "python"
    },
    {
     "t0": 40.625,
     "t1": 41.003,
     "text": "three"
    },
    {
     "t0": 41.017,
     "t1": 41.221,
     "text": "on"
    },
    {
     "t0": 41.235,
     "t1": 41.497,
     "text": "app"
    },
    {
     "t0": 41.512,
     "t1": 41.759,
     "text": "dot"
    },
    {
     "t0": 41.773,
     "t1": 42.311,
     "text": "pie"
    },
    {
     "t0": 42.485,
     "t1": 43.038,
     "text": "python"
    },
    {
     "t0": 43.052,
     "t1": 43.387,
     "text": "three"
    },
    {
     "t0": 43.401,
     "t1": 43.779,
     "text": "sits"
    },
    {
     "t0": 43.794,
     "t1": 43.91,
     "text": "in"
    },
    {
     "t0": 43.91,
     "t1": 44.273,
     "text": "text"
    },
    {
     "t0": 44.288,
     "t1": 44.39,
     "text": "as"
    },
    {
     "t0": 44.39,
     "t1": 44.491,
     "text": "the"
    },
    {
     "t0": 44.491,
     "t1": 45.102,
     "text": "program"
    },
    {
     "t0": 45.523,
     "t1": 45.756,
     "text": "Your"
    },
    {
     "t0": 45.77,
     "t1": 46.148,
     "text": "script"
    },
    {
     "t0": 46.163,
     "t1": 46.526,
     "text": "loads"
    },
    {
     "t0": 46.541,
     "t1": 46.701,
     "text": "into"
    },
    {
     "t0": 46.715,
     "t1": 46.933,
     "text": "heap"
    },
    {
     "t0": 46.948,
     "t1": 47.078,
     "text": "as"
    },
    {
     "t0": 47.093,
     "t1": 47.544,
     "text": "data"
    }
   ]
  },
  {
   "id": "L6",
   "speech": "A program is passive on disk. A process is active in memory. Comment process for the notes, and follow at thelinux dot dev.",
   "start": 48.245,
   "end": 57.736,
   "tokens": [
    {
     "text": "A",
     "start": 48.215,
     "end": 48.465,
     "mono": false
    },
    {
     "text": "program",
     "start": 48.404,
     "end": 49.059,
     "mono": false
    },
    {
     "text": "is",
     "start": 49.102,
     "end": 49.352,
     "mono": false
    },
    {
     "text": "passive",
     "start": 49.262,
     "end": 49.917,
     "mono": false
    },
    {
     "text": "on",
     "start": 49.901,
     "end": 50.151,
     "mono": false
    },
    {
     "text": "disk.",
     "start": 50.09,
     "end": 50.629,
     "mono": false
    },
    {
     "text": "A",
     "start": 51.02,
     "end": 51.27,
     "mono": false
    },
    {
     "text": "process",
     "start": 51.238,
     "end": 51.893,
     "mono": false
    },
    {
     "text": "is",
     "start": 51.922,
     "end": 52.172,
     "mono": false
    },
    {
     "text": "active",
     "start": 52.14,
     "end": 52.591,
     "mono": false
    },
    {
     "text": "in",
     "start": 52.576,
     "end": 52.826,
     "mono": false
    },
    {
     "text": "memory.",
     "start": 52.677,
     "end": 53.26,
     "mono": false
    },
    {
     "text": "Comment",
     "start": 53.651,
     "end": 54.19,
     "mono": false
    },
    {
     "text": "PROCESS",
     "start": 54.174,
     "end": 54.771,
     "mono": true
    },
    {
     "text": "for",
     "start": 54.756,
     "end": 55.006,
     "mono": false
    },
    {
     "text": "the",
     "start": 54.887,
     "end": 55.137,
     "mono": false
    },
    {
     "text": "notes,",
     "start": 54.974,
     "end": 55.454,
     "mono": false
    },
    {
     "text": "and",
     "start": 55.657,
     "end": 55.907,
     "mono": false
    },
    {
     "text": "follow",
     "start": 55.802,
     "end": 56.399,
     "mono": false
    },
    {
     "text": "@thelinux.dev",
     "start": 56.384,
     "end": 57.736,
     "mono": true
    }
   ],
   "words": [
    {
     "t0": 48.245,
     "t1": 48.42,
     "text": "A"
    },
    {
     "t0": 48.434,
     "t1": 49.059,
     "text": "program"
    },
    {
     "t0": 49.132,
     "t1": 49.277,
     "text": "is"
    },
    {
     "t0": 49.292,
     "t1": 49.917,
     "text": "passive"
    },
    {
     "t0": 49.931,
     "t1": 50.106,
     "text": "on"
    },
    {
     "t0": 50.12,
     "t1": 50.629,
     "text": "disk"
    },
    {
     "t0": 51.05,
     "t1": 51.254,
     "text": "A"
    },
    {
     "t0": 51.268,
     "t1": 51.893,
     "text": "process"
    },
    {
     "t0": 51.952,
     "t1": 52.14,
     "text": "is"
    },
    {
     "t0": 52.17,
     "t1": 52.591,
     "text": "active"
    },
    {
     "t0": 52.606,
     "t1": 52.707,
     "text": "in"
    },
    {
     "t0": 52.707,
     "t1": 53.26,
     "text": "memory"
    },
    {
     "t0": 53.681,
     "t1": 54.19,
     "text": "Comment"
    },
    {
     "t0": 54.204,
     "t1": 54.771,
     "text": "process"
    },
    {
     "t0": 54.786,
     "t1": 54.906,
     "text": "for"
    },
    {
     "t0": 54.917,
     "t1": 55.004,
     "text": "the"
    },
    {
     "t0": 55.004,
     "t1": 55.454,
     "text": "notes"
    },
    {
     "t0": 55.687,
     "t1": 55.818,
     "text": "and"
    },
    {
     "t0": 55.832,
     "t1": 56.399,
     "text": "follow"
    },
    {
     "t0": 56.414,
     "t1": 56.53,
     "text": "at"
    },
    {
     "t0": 56.53,
     "t1": 57.039,
     "text": "thelinux"
    },
    {
     "t0": 57.053,
     "t1": 57.3,
     "text": "dot"
    },
    {
     "t0": 57.315,
     "t1": 57.736,
     "text": "dev"
    }
   ]
  }
 ]
};
