window.TIMELINE = {
 "title": "How C Becomes Bytes (Linux Compilation Pipeline)",
 "width": 1080,
 "height": 1920,
 "fps": 30,
 "duration": 49.467,
 "voice": "en-US-AndrewNeural",
 "rate": "+2%",
 "scenes": [
  {
   "id": "hook",
   "start": 0.0,
   "end": 8.725,
   "lines": [
    "L1",
    "L2"
   ]
  },
  {
   "id": "kernel",
   "start": 8.725,
   "end": 14.612,
   "lines": [
    "L3"
   ]
  },
  {
   "id": "loader",
   "start": 14.612,
   "end": 21.186,
   "lines": [
    "L4"
   ]
  },
  {
   "id": "start",
   "start": 21.186,
   "end": 25.615,
   "lines": [
    "L5"
   ]
  },
  {
   "id": "main",
   "start": 25.615,
   "end": 31.429,
   "lines": [
    "L6"
   ]
  },
  {
   "id": "exit",
   "start": 31.429,
   "end": 36.52,
   "lines": [
    "L7"
   ]
  },
  {
   "id": "recap",
   "start": 36.52,
   "end": 45.398,
   "lines": [
    "L8"
   ]
  },
  {
   "id": "end",
   "start": 45.398,
   "end": 49.467,
   "lines": [
    "L9"
   ]
  }
 ],
 "lines": [
  {
   "id": "L1",
   "speech": "Your C program starts at main? Wrong: three things run first.",
   "start": 0.2,
   "end": 4.292,
   "tokens": [
    {
     "text": "Your",
     "start": 0.17,
     "end": 0.421,
     "mono": false
    },
    {
     "text": "C",
     "start": 0.403,
     "end": 0.629,
     "mono": false
    },
    {
     "text": "program",
     "start": 0.611,
     "end": 1.082,
     "mono": false
    },
    {
     "text": "starts",
     "start": 1.065,
     "end": 1.377,
     "mono": false
    },
    {
     "text": "at",
     "start": 1.359,
     "end": 1.475,
     "mono": false
    },
    {
     "text": "main?",
     "start": 1.445,
     "end": 1.818,
     "mono": false
    },
    {
     "text": "Wrong:",
     "start": 2.142,
     "end": 2.662,
     "mono": false
    },
    {
     "text": "3",
     "start": 3.049,
     "end": 3.275,
     "mono": false
    },
    {
     "text": "things",
     "start": 3.257,
     "end": 3.594,
     "mono": false
    },
    {
     "text": "run",
     "start": 3.576,
     "end": 3.79,
     "mono": false
    },
    {
     "text": "first.",
     "start": 3.772,
     "end": 4.292,
     "mono": false
    }
   ],
   "words": [
    {
     "t0": 0.2,
     "t1": 0.421,
     "text": "Your"
    },
    {
     "t0": 0.433,
     "t1": 0.629,
     "text": "C"
    },
    {
     "t0": 0.641,
     "t1": 1.082,
     "text": "program"
    },
    {
     "t0": 1.095,
     "t1": 1.377,
     "text": "starts"
    },
    {
     "t0": 1.389,
     "t1": 1.475,
     "text": "at"
    },
    {
     "t0": 1.475,
     "t1": 1.818,
     "text": "main"
    },
    {
     "t0": 2.172,
     "t1": 2.662,
     "text": "Wrong"
    },
    {
     "t0": 3.079,
     "t1": 3.275,
     "text": "three"
    },
    {
     "t0": 3.287,
     "t1": 3.594,
     "text": "things"
    },
    {
     "t0": 3.606,
     "t1": 3.79,
     "text": "run"
    },
    {
     "t0": 3.802,
     "t1": 4.292,
     "text": "first"
    }
   ]
  },
  {
   "id": "L2",
   "speech": "Think of a restaurant. Your code is the recipe. Main is the head chef.",
   "start": 4.648,
   "end": 8.569,
   "tokens": [
    {
     "text": "Think",
     "start": 4.618,
     "end": 4.917,
     "mono": false
    },
    {
     "text": "of",
     "start": 4.899,
     "end": 5.003,
     "mono": false
    },
    {
     "text": "a",
     "start": 4.973,
     "end": 5.063,
     "mono": false
    },
    {
     "text": "restaurant.",
     "start": 5.01,
     "end": 5.554,
     "mono": false
    },
    {
     "text": "Your",
     "start": 5.88,
     "end": 6.13,
     "mono": false
    },
    {
     "text": "code",
     "start": 6.113,
     "end": 6.449,
     "mono": false
    },
    {
     "text": "is",
     "start": 6.431,
     "end": 6.535,
     "mono": false
    },
    {
     "text": "the",
     "start": 6.505,
     "end": 6.621,
     "mono": false
    },
    {
     "text": "recipe.",
     "start": 6.591,
     "end": 7.123,
     "mono": false
    },
    {
     "text": "main()",
     "start": 7.448,
     "end": 7.773,
     "mono": false
    },
    {
     "text": "is",
     "start": 7.755,
     "end": 7.871,
     "mono": false
    },
    {
     "text": "the",
     "start": 7.841,
     "end": 7.956,
     "mono": false
    },
    {
     "text": "head",
     "start": 7.926,
     "end": 8.165,
     "mono": false
    },
    {
     "text": "chef.",
     "start": 8.147,
     "end": 8.569,
     "mono": false
    }
   ],
   "words": [
    {
     "t0": 4.648,
     "t1": 4.917,
     "text": "Think"
    },
    {
     "t0": 4.929,
     "t1": 5.003,
     "text": "of"
    },
    {
     "t0": 5.003,
     "t1": 5.063,
     "text": "a"
    },
    {
     "t0": 5.04,
     "t1": 5.554,
     "text": "restaurant"
    },
    {
     "t0": 5.91,
     "t1": 6.13,
     "text": "Your"
    },
    {
     "t0": 6.143,
     "t1": 6.449,
     "text": "code"
    },
    {
     "t0": 6.461,
     "t1": 6.535,
     "text": "is"
    },
    {
     "t0": 6.535,
     "t1": 6.621,
     "text": "the"
    },
    {
     "t0": 6.621,
     "t1": 7.123,
     "text": "recipe"
    },
    {
     "t0": 7.478,
     "t1": 7.773,
     "text": "Main"
    },
    {
     "t0": 7.785,
     "t1": 7.871,
     "text": "is"
    },
    {
     "t0": 7.871,
     "t1": 7.956,
     "text": "the"
    },
    {
     "t0": 7.956,
     "t1": 8.165,
     "text": "head"
    },
    {
     "t0": 8.177,
     "t1": 8.569,
     "text": "chef"
    }
   ]
  },
  {
   "id": "L3",
   "speech": "First, the building manager, the kernel. It opens the restaurant and sets up the kitchen in memory.",
   "start": 9.065,
   "end": 14.457,
   "tokens": [
    {
     "text": "First,",
     "start": 9.035,
     "end": 9.591,
     "mono": false
    },
    {
     "text": "the",
     "start": 9.758,
     "end": 9.886,
     "mono": false
    },
    {
     "text": "building",
     "start": 9.856,
     "end": 10.204,
     "mono": false
    },
    {
     "text": "manager:",
     "start": 10.186,
     "end": 10.682,
     "mono": false
    },
    {
     "text": "the",
     "start": 10.91,
     "end": 11.025,
     "mono": false
    },
    {
     "text": "kernel.",
     "start": 10.995,
     "end": 11.454,
     "mono": false
    },
    {
     "text": "It",
     "start": 11.78,
     "end": 12.006,
     "mono": false
    },
    {
     "text": "opens",
     "start": 11.988,
     "end": 12.324,
     "mono": false
    },
    {
     "text": "the",
     "start": 12.307,
     "end": 12.435,
     "mono": false
    },
    {
     "text": "restaurant",
     "start": 12.405,
     "end": 12.913,
     "mono": false
    },
    {
     "text": "and",
     "start": 12.993,
     "end": 13.133,
     "mono": false
    },
    {
     "text": "sets",
     "start": 13.103,
     "end": 13.403,
     "mono": false
    },
    {
     "text": "up",
     "start": 13.385,
     "end": 13.525,
     "mono": false
    },
    {
     "text": "the",
     "start": 13.495,
     "end": 13.611,
     "mono": false
    },
    {
     "text": "kitchen",
     "start": 13.581,
     "end": 13.917,
     "mono": false
    },
    {
     "text": "in",
     "start": 13.9,
     "end": 14.015,
     "mono": false
    },
    {
     "text": "memory.",
     "start": 13.985,
     "end": 14.457,
     "mono": false
    }
   ],
   "words": [
    {
     "t0": 9.065,
     "t1": 9.591,
     "text": "First"
    },
    {
     "t0": 9.788,
     "t1": 9.886,
     "text": "the"
    },
    {
     "t0": 9.886,
     "t1": 10.204,
     "text": "building"
    },
    {
     "t0": 10.216,
     "t1": 10.682,
     "text": "manager"
    },
    {
     "t0": 10.94,
     "t1": 11.025,
     "text": "the"
    },
    {
     "t0": 11.025,
     "t1": 11.454,
     "text": "kernel"
    },
    {
     "t0": 11.81,
     "t1": 12.006,
     "text": "It"
    },
    {
     "t0": 12.018,
     "t1": 12.324,
     "text": "opens"
    },
    {
     "t0": 12.337,
     "t1": 12.435,
     "text": "the"
    },
    {
     "t0": 12.435,
     "t1": 12.913,
     "text": "restaurant"
    },
    {
     "t0": 13.023,
     "t1": 13.133,
     "text": "and"
    },
    {
     "t0": 13.133,
     "t1": 13.403,
     "text": "sets"
    },
    {
     "t0": 13.415,
     "t1": 13.525,
     "text": "up"
    },
    {
     "t0": 13.525,
     "t1": 13.611,
     "text": "the"
    },
    {
     "t0": 13.611,
     "t1": 13.917,
     "text": "kitchen"
    },
    {
     "t0": 13.93,
     "t1": 14.015,
     "text": "in"
    },
    {
     "t0": 14.015,
     "t1": 14.457,
     "text": "memory"
    }
   ]
  },
  {
   "id": "L4",
   "speech": "Next, the supplier, the loader. Your recipe says print, so it brings the C library toolbox.",
   "start": 14.952,
   "end": 21.03,
   "tokens": [
    {
     "text": "Next,",
     "start": 14.922,
     "end": 15.467,
     "mono": false
    },
    {
     "text": "the",
     "start": 15.633,
     "end": 15.761,
     "mono": false
    },
    {
     "text": "supplier:",
     "start": 15.731,
     "end": 16.3,
     "mono": false
    },
    {
     "text": "the",
     "start": 16.515,
     "end": 16.631,
     "mono": false
    },
    {
     "text": "loader.",
     "start": 16.601,
     "end": 17.023,
     "mono": false
    },
    {
     "text": "Your",
     "start": 17.349,
     "end": 17.611,
     "mono": false
    },
    {
     "text": "recipe",
     "start": 17.594,
     "end": 17.967,
     "mono": false
    },
    {
     "text": "says",
     "start": 17.949,
     "end": 18.212,
     "mono": false
    },
    {
     "text": "print,",
     "start": 18.194,
     "end": 18.567,
     "mono": false
    },
    {
     "text": "so",
     "start": 18.88,
     "end": 19.033,
     "mono": false
    },
    {
     "text": "it",
     "start": 19.015,
     "end": 19.143,
     "mono": false
    },
    {
     "text": "brings",
     "start": 19.113,
     "end": 19.437,
     "mono": false
    },
    {
     "text": "the",
     "start": 19.42,
     "end": 19.548,
     "mono": false
    },
    {
     "text": "C",
     "start": 19.518,
     "end": 19.793,
     "mono": false
    },
    {
     "text": "library",
     "start": 19.775,
     "end": 20.295,
     "mono": false
    },
    {
     "text": "toolbox.",
     "start": 20.277,
     "end": 21.03,
     "mono": false
    }
   ],
   "words": [
    {
     "t0": 14.952,
     "t1": 15.467,
     "text": "Next"
    },
    {
     "t0": 15.663,
     "t1": 15.761,
     "text": "the"
    },
    {
     "t0": 15.761,
     "t1": 16.3,
     "text": "supplier"
    },
    {
     "t0": 16.545,
     "t1": 16.631,
     "text": "the"
    },
    {
     "t0": 16.631,
     "t1": 17.023,
     "text": "loader"
    },
    {
     "t0": 17.379,
     "t1": 17.611,
     "text": "Your"
    },
    {
     "t0": 17.624,
     "t1": 17.967,
     "text": "recipe"
    },
    {
     "t0": 17.979,
     "t1": 18.212,
     "text": "says"
    },
    {
     "t0": 18.224,
     "t1": 18.567,
     "text": "print"
    },
    {
     "t0": 18.91,
     "t1": 19.033,
     "text": "so"
    },
    {
     "t0": 19.045,
     "t1": 19.143,
     "text": "it"
    },
    {
     "t0": 19.143,
     "t1": 19.437,
     "text": "brings"
    },
    {
     "t0": 19.45,
     "t1": 19.548,
     "text": "the"
    },
    {
     "t0": 19.548,
     "t1": 19.793,
     "text": "C"
    },
    {
     "t0": 19.805,
     "t1": 20.295,
     "text": "library"
    },
    {
     "t0": 20.307,
     "t1": 21.03,
     "text": "toolbox"
    }
   ]
  },
  {
   "id": "L5",
   "speech": "Then the shift manager, start. It calls the head chef into the kitchen.",
   "start": 21.526,
   "end": 25.46,
   "tokens": [
    {
     "text": "Then",
     "start": 21.496,
     "end": 21.734,
     "mono": false
    },
    {
     "text": "the",
     "start": 21.716,
     "end": 21.82,
     "mono": false
    },
    {
     "text": "shift",
     "start": 21.79,
     "end": 22.151,
     "mono": false
    },
    {
     "text": "manager:",
     "start": 22.133,
     "end": 22.666,
     "mono": false
    },
    {
     "text": "_start.",
     "start": 22.942,
     "end": 23.364,
     "mono": false
    },
    {
     "text": "It",
     "start": 23.69,
     "end": 23.891,
     "mono": false
    },
    {
     "text": "calls",
     "start": 23.873,
     "end": 24.197,
     "mono": false
    },
    {
     "text": "the",
     "start": 24.18,
     "end": 24.296,
     "mono": false
    },
    {
     "text": "head",
     "start": 24.266,
     "end": 24.528,
     "mono": false
    },
    {
     "text": "chef",
     "start": 24.511,
     "end": 24.859,
     "mono": false
    },
    {
     "text": "into",
     "start": 24.841,
     "end": 25.006,
     "mono": false
    },
    {
     "text": "the",
     "start": 24.989,
     "end": 25.104,
     "mono": false
    },
    {
     "text": "kitchen.",
     "start": 25.074,
     "end": 25.46,
     "mono": false
    }
   ],
   "words": [
    {
     "t0": 21.526,
     "t1": 21.734,
     "text": "Then"
    },
    {
     "t0": 21.746,
     "t1": 21.82,
     "text": "the"
    },
    {
     "t0": 21.82,
     "t1": 22.151,
     "text": "shift"
    },
    {
     "t0": 22.163,
     "t1": 22.666,
     "text": "manager"
    },
    {
     "t0": 22.972,
     "t1": 23.364,
     "text": "start"
    },
    {
     "t0": 23.72,
     "t1": 23.891,
     "text": "It"
    },
    {
     "t0": 23.903,
     "t1": 24.197,
     "text": "calls"
    },
    {
     "t0": 24.21,
     "t1": 24.296,
     "text": "the"
    },
    {
     "t0": 24.296,
     "t1": 24.528,
     "text": "head"
    },
    {
     "t0": 24.541,
     "t1": 24.859,
     "text": "chef"
    },
    {
     "t0": 24.871,
     "t1": 25.006,
     "text": "into"
    },
    {
     "t0": 25.019,
     "t1": 25.104,
     "text": "the"
    },
    {
     "t0": 25.104,
     "t1": 25.46,
     "text": "kitchen"
    }
   ]
  },
  {
   "id": "L6",
   "speech": "Now the chef cooks. Main asks the library, and the library asks the building to print Hello World.",
   "start": 25.955,
   "end": 31.274,
   "tokens": [
    {
     "text": "Now",
     "start": 25.925,
     "end": 26.163,
     "mono": false
    },
    {
     "text": "the",
     "start": 26.146,
     "end": 26.237,
     "mono": false
    },
    {
     "text": "chef",
     "start": 26.207,
     "end": 26.507,
     "mono": false
    },
    {
     "text": "cooks.",
     "start": 26.489,
     "end": 26.96,
     "mono": false
    },
    {
     "text": "main()",
     "start": 27.285,
     "end": 27.597,
     "mono": false
    },
    {
     "text": "asks",
     "start": 27.58,
     "end": 27.904,
     "mono": false
    },
    {
     "text": "the",
     "start": 27.886,
     "end": 28.014,
     "mono": false
    },
    {
     "text": "library,",
     "start": 27.984,
     "end": 28.578,
     "mono": false
    },
    {
     "text": "and",
     "start": 28.719,
     "end": 28.869,
     "mono": false
    },
    {
     "text": "the",
     "start": 28.842,
     "end": 28.982,
     "mono": false
    },
    {
     "text": "library",
     "start": 28.952,
     "end": 29.448,
     "mono": false
    },
    {
     "text": "asks",
     "start": 29.43,
     "end": 29.779,
     "mono": false
    },
    {
     "text": "the",
     "start": 29.761,
     "end": 29.901,
     "mono": false
    },
    {
     "text": "building",
     "start": 29.871,
     "end": 30.232,
     "mono": false
    },
    {
     "text": "to",
     "start": 30.214,
     "end": 30.33,
     "mono": false
    },
    {
     "text": "print",
     "start": 30.3,
     "end": 30.612,
     "mono": false
    },
    {
     "text": "Hello",
     "start": 30.594,
     "end": 30.918,
     "mono": false
    },
    {
     "text": "World.",
     "start": 30.901,
     "end": 31.274,
     "mono": false
    }
   ],
   "words": [
    {
     "t0": 25.955,
     "t1": 26.163,
     "text": "Now"
    },
    {
     "t0": 26.176,
     "t1": 26.237,
     "text": "the"
    },
    {
     "t0": 26.237,
     "t1": 26.507,
     "text": "chef"
    },
    {
     "t0": 26.519,
     "t1": 26.96,
     "text": "cooks"
    },
    {
     "t0": 27.315,
     "t1": 27.597,
     "text": "Main"
    },
    {
     "t0": 27.61,
     "t1": 27.904,
     "text": "asks"
    },
    {
     "t0": 27.916,
     "t1": 28.014,
     "text": "the"
    },
    {
     "t0": 28.014,
     "t1": 28.578,
     "text": "library"
    },
    {
     "t0": 28.749,
     "t1": 28.869,
     "text": "and"
    },
    {
     "t0": 28.872,
     "t1": 28.982,
     "text": "the"
    },
    {
     "t0": 28.982,
     "t1": 29.448,
     "text": "library"
    },
    {
     "t0": 29.46,
     "t1": 29.779,
     "text": "asks"
    },
    {
     "t0": 29.791,
     "t1": 29.901,
     "text": "the"
    },
    {
     "t0": 29.901,
     "t1": 30.232,
     "text": "building"
    },
    {
     "t0": 30.244,
     "t1": 30.33,
     "text": "to"
    },
    {
     "t0": 30.33,
     "t1": 30.612,
     "text": "print"
    },
    {
     "t0": 30.624,
     "t1": 30.918,
     "text": "Hello"
    },
    {
     "t0": 30.931,
     "t1": 31.274,
     "text": "World"
    }
   ]
  },
  {
   "id": "L7",
   "speech": "When main returns zero, the shift ends and the restaurant closes. That is exit.",
   "start": 31.769,
   "end": 36.365,
   "tokens": [
    {
     "text": "When",
     "start": 31.739,
     "end": 31.977,
     "mono": false
    },
    {
     "text": "main()",
     "start": 31.96,
     "end": 32.174,
     "mono": false
    },
    {
     "text": "returns",
     "start": 32.156,
     "end": 32.676,
     "mono": false
    },
    {
     "text": "0,",
     "start": 32.658,
     "end": 33.093,
     "mono": false
    },
    {
     "text": "the",
     "start": 33.259,
     "end": 33.375,
     "mono": false
    },
    {
     "text": "shift",
     "start": 33.345,
     "end": 33.742,
     "mono": false
    },
    {
     "text": "ends",
     "start": 33.724,
     "end": 34.098,
     "mono": false
    },
    {
     "text": "and",
     "start": 34.104,
     "end": 34.257,
     "mono": false
    },
    {
     "text": "the",
     "start": 34.239,
     "end": 34.355,
     "mono": false
    },
    {
     "text": "restaurant",
     "start": 34.325,
     "end": 34.772,
     "mono": false
    },
    {
     "text": "closes.",
     "start": 34.754,
     "end": 35.323,
     "mono": false
    },
    {
     "text": "That",
     "start": 35.648,
     "end": 35.874,
     "mono": false
    },
    {
     "text": "is",
     "start": 35.857,
     "end": 36.007,
     "mono": false
    },
    {
     "text": "exit.",
     "start": 35.979,
     "end": 36.365,
     "mono": false
    }
   ],
   "words": [
    {
     "t0": 31.769,
     "t1": 31.977,
     "text": "When"
    },
    {
     "t0": 31.99,
     "t1": 32.174,
     "text": "main"
    },
    {
     "t0": 32.186,
     "t1": 32.676,
     "text": "returns"
    },
    {
     "t0": 32.688,
     "t1": 33.093,
     "text": "zero"
    },
    {
     "t0": 33.289,
     "t1": 33.375,
     "text": "the"
    },
    {
     "t0": 33.375,
     "t1": 33.742,
     "text": "shift"
    },
    {
     "t0": 33.754,
     "t1": 34.098,
     "text": "ends"
    },
    {
     "t0": 34.134,
     "t1": 34.257,
     "text": "and"
    },
    {
     "t0": 34.269,
     "t1": 34.355,
     "text": "the"
    },
    {
     "t0": 34.355,
     "t1": 34.772,
     "text": "restaurant"
    },
    {
     "t0": 34.784,
     "t1": 35.323,
     "text": "closes"
    },
    {
     "t0": 35.678,
     "t1": 35.874,
     "text": "That"
    },
    {
     "t0": 35.887,
     "t1": 36.007,
     "text": "is"
    },
    {
     "t0": 36.009,
     "t1": 36.365,
     "text": "exit"
    }
   ]
  },
  {
   "id": "L8",
   "speech": "In an interview, drop the kitchen and say: Kernel opens. Loader brings tools. Start calls main. Main runs. Exit ends.",
   "start": 36.86,
   "end": 45.242,
   "tokens": [
    {
     "text": "In",
     "start": 36.83,
     "end": 37.019,
     "mono": false
    },
    {
     "text": "an",
     "start": 37.002,
     "end": 37.105,
     "mono": false
    },
    {
     "text": "interview,",
     "start": 37.075,
     "end": 37.571,
     "mono": false
    },
    {
     "text": "drop",
     "start": 37.847,
     "end": 38.098,
     "mono": false
    },
    {
     "text": "the",
     "start": 38.08,
     "end": 38.208,
     "mono": false
    },
    {
     "text": "kitchen",
     "start": 38.178,
     "end": 38.662,
     "mono": false
    },
    {
     "text": "and",
     "start": 38.717,
     "end": 38.845,
     "mono": false
    },
    {
     "text": "say:",
     "start": 38.815,
     "end": 39.262,
     "mono": false
    },
    {
     "text": "Kernel",
     "start": 39.33,
     "end": 39.679,
     "mono": false
    },
    {
     "text": "opens.",
     "start": 39.661,
     "end": 40.157,
     "mono": false
    },
    {
     "text": "Loader",
     "start": 40.482,
     "end": 40.904,
     "mono": false
    },
    {
     "text": "brings",
     "start": 40.886,
     "end": 41.198,
     "mono": false
    },
    {
     "text": "tools.",
     "start": 41.181,
     "end": 41.689,
     "mono": false
    },
    {
     "text": "Start",
     "start": 42.014,
     "end": 42.424,
     "mono": false
    },
    {
     "text": "calls",
     "start": 42.406,
     "end": 42.718,
     "mono": false
    },
    {
     "text": "main.",
     "start": 42.7,
     "end": 43.049,
     "mono": false
    },
    {
     "text": "Main",
     "start": 43.374,
     "end": 43.698,
     "mono": false
    },
    {
     "text": "runs.",
     "start": 43.681,
     "end": 44.09,
     "mono": false
    },
    {
     "text": "Exit",
     "start": 44.416,
     "end": 44.826,
     "mono": false
    },
    {
     "text": "ends.",
     "start": 44.808,
     "end": 45.242,
     "mono": false
    }
   ],
   "words": [
    {
     "t0": 36.86,
     "t1": 37.019,
     "text": "In"
    },
    {
     "t0": 37.032,
     "t1": 37.105,
     "text": "an"
    },
    {
     "t0": 37.105,
     "t1": 37.571,
     "text": "interview"
    },
    {
     "t0": 37.877,
     "t1": 38.098,
     "text": "drop"
    },
    {
     "t0": 38.11,
     "t1": 38.208,
     "text": "the"
    },
    {
     "t0": 38.208,
     "t1": 38.662,
     "text": "kitchen"
    },
    {
     "t0": 38.747,
     "t1": 38.845,
     "text": "and"
    },
    {
     "t0": 38.845,
     "t1": 39.262,
     "text": "say"
    },
    {
     "t0": 39.36,
     "t1": 39.679,
     "text": "Kernel"
    },
    {
     "t0": 39.691,
     "t1": 40.157,
     "text": "opens"
    },
    {
     "t0": 40.512,
     "t1": 40.904,
     "text": "Loader"
    },
    {
     "t0": 40.916,
     "t1": 41.198,
     "text": "brings"
    },
    {
     "t0": 41.211,
     "t1": 41.689,
     "text": "tools"
    },
    {
     "t0": 42.044,
     "t1": 42.424,
     "text": "Start"
    },
    {
     "t0": 42.436,
     "t1": 42.718,
     "text": "calls"
    },
    {
     "t0": 42.73,
     "t1": 43.049,
     "text": "main"
    },
    {
     "t0": 43.404,
     "t1": 43.698,
     "text": "Main"
    },
    {
     "t0": 43.711,
     "t1": 44.09,
     "text": "runs"
    },
    {
     "t0": 44.446,
     "t1": 44.826,
     "text": "Exit"
    },
    {
     "t0": 44.838,
     "t1": 45.242,
     "text": "ends"
    }
   ]
  },
  {
   "id": "L9",
   "speech": "Comment main for the interview notes, and follow the Linux dev.",
   "start": 45.738,
   "end": 48.789,
   "tokens": [
    {
     "text": "Comment",
     "start": 45.708,
     "end": 46.191,
     "mono": false
    },
    {
     "text": "MAIN",
     "start": 46.174,
     "end": 46.387,
     "mono": false
    },
    {
     "text": "for",
     "start": 46.37,
     "end": 46.51,
     "mono": false
    },
    {
     "text": "the",
     "start": 46.48,
     "end": 46.608,
     "mono": false
    },
    {
     "text": "interview",
     "start": 46.578,
     "end": 47.012,
     "mono": false
    },
    {
     "text": "notes,",
     "start": 46.995,
     "end": 47.356,
     "mono": false
    },
    {
     "text": "and",
     "start": 47.522,
     "end": 47.672,
     "mono": false
    },
    {
     "text": "follow",
     "start": 47.644,
     "end": 48.066,
     "mono": false
    },
    {
     "text": "@thelinuxdev",
     "start": 48.049,
     "end": 48.789,
     "mono": false
    }
   ],
   "words": [
    {
     "t0": 45.738,
     "t1": 46.191,
     "text": "Comment"
    },
    {
     "t0": 46.204,
     "t1": 46.387,
     "text": "main"
    },
    {
     "t0": 46.4,
     "t1": 46.51,
     "text": "for"
    },
    {
     "t0": 46.51,
     "t1": 46.608,
     "text": "the"
    },
    {
     "t0": 46.608,
     "t1": 47.012,
     "text": "interview"
    },
    {
     "t0": 47.025,
     "t1": 47.356,
     "text": "notes"
    },
    {
     "t0": 47.552,
     "t1": 47.672,
     "text": "and"
    },
    {
     "t0": 47.674,
     "t1": 48.066,
     "text": "follow"
    },
    {
     "t0": 48.079,
     "t1": 48.189,
     "text": "the"
    },
    {
     "t0": 48.189,
     "t1": 48.458,
     "text": "Linux"
    },
    {
     "t0": 48.471,
     "t1": 48.789,
     "text": "dev"
    }
   ]
  }
 ]
};
