import type {
  BlackboardSolution,
  ChapterPack,
  ClassChapter,
  ClassLevel,
  ClassSubject,
  DailyQuestion,
} from '../types/app';

export interface ChapterVideo {
  id: string;
  title: string;
  channel: string;
  views: number;
  durationSec: number;
  oneShot: boolean;
}

export interface SampleChalkboardExample {
  id: string;
  level: ClassLevel;
  subject: string;
  prompt: string;
  solution: BlackboardSolution;
}

export const CLASS_LEVELS: readonly ClassLevel[] = [8, 9, 10, 11, 12];

export const CHAPTER_VIDEOS: Record<string, ChapterVideo[]> = {
  "c8-sci-01": [
    {
      "id": "rsc6e_JEDY0",
      "title": "Crop Production and Management Full Chapter Class 8 Science | NCERT Science Class 8 Chapter 1",
      "channel": "Magnet Brains",
      "views": 4975000.0,
      "durationSec": 3900,
      "oneShot": false
    }
  ],
  "c8-sci-02": [
    {
      "id": "k3Q9L798tAk",
      "title": "Microorganisms - Friend and Foe Full Chapter Class 8 Science | NCERT Science Class 8 Chapter 2",
      "channel": "Magnet Brains",
      "views": 3577000.0,
      "durationSec": 3180,
      "oneShot": false
    }
  ],
  "c8-sci-03": [
    {
      "id": "3WNOGPMIQdk",
      "title": "Coal and Petroleum Full Chapter Class 8 Science | NCERT Science Class 8 Chapter 5",
      "channel": "Magnet Brains",
      "views": 1909000.0,
      "durationSec": 1860,
      "oneShot": false
    }
  ],
  "c8-sci-04": [
    {
      "id": "t7aPtXw9dms",
      "title": "Combustion and Flames Full Chapter Class 8 Science | NCERT Science Class 8 Chapter 6",
      "channel": "Magnet Brains",
      "views": 1920000.0,
      "durationSec": 2700,
      "oneShot": false
    }
  ],
  "c8-sci-05": [
    {
      "id": "Cy8Dt6HeXIs",
      "title": "Conservation of Plants and Animals Full Chapter Class 8 Science | NCERT Science Class 8 Chapter 7",
      "channel": "Magnet Brains",
      "views": 1475000.0,
      "durationSec": 3060,
      "oneShot": false
    }
  ],
  "c8-sci-06": [
    {
      "id": "wfpXdKW117s",
      "title": "Reproduction in Animals Full Chapter Class 8 Science | NCERT Science Class 8 Chapter 9",
      "channel": "Magnet Brains",
      "views": 2538000.0,
      "durationSec": 1920,
      "oneShot": false
    }
  ],
  "c8-sci-07": [
    {
      "id": "8ly7CnSzKjk",
      "title": "Reaching the Age of Adolescence Full Chapter Class 8 Science | NCERT Science Class 8 Chapter 10",
      "channel": "Magnet Brains",
      "views": 2475000.0,
      "durationSec": 2640,
      "oneShot": false
    }
  ],
  "c8-sci-08": [
    {
      "id": "ViGNcJlE1OI",
      "title": "Class 8 Science Chapter 6 | Pressure, Winds, Storms, & Cyclones l One Shot | New NCERT l NextToppers",
      "channel": "Next Toppers Juniors",
      "views": 285000.0,
      "durationSec": 4920,
      "oneShot": true
    }
  ],
  "c8-sci-09": [
    {
      "id": "v80neRqgK3o",
      "title": "Friction Full Chapter Class 8 Science | NCERT Science Class 8 Chapter 12",
      "channel": "Magnet Brains",
      "views": 1811000.0,
      "durationSec": 1860,
      "oneShot": false
    }
  ],
  "c8-sci-10": [
    {
      "id": "eCTnAyc9m3k",
      "title": "Sound in One Shot | Physics - Class 8th | Umang | Physics Wallah",
      "channel": "Physics Wallah Foundation",
      "views": 2226000.0,
      "durationSec": 2940,
      "oneShot": true
    }
  ],
  "c8-sci-11": [
    {
      "id": "nZgtZ9qLWCw",
      "title": "Class 8 Science l Chapter 4 l Electricity, Magnetism & Heating Effect | One Shot | New NCERT",
      "channel": "Next Toppers Juniors",
      "views": 339000.0,
      "durationSec": 2880,
      "oneShot": true
    }
  ],
  "c8-sci-12": [
    {
      "id": "Yf4U0Nr8Ym4",
      "title": "Some Natural Phenomenon Full Chapter Class 8 Science | NCERT Science Class 8 Chapter 15",
      "channel": "Magnet Brains",
      "views": 1515000.0,
      "durationSec": 2400,
      "oneShot": false
    }
  ],
  "c8-sci-13": [
    {
      "id": "lv00PCHa_HE",
      "title": "Class 8 Science Chapter 10 | Light – Mirrors and Lenses | One Shot l  CBSE New NCERT",
      "channel": "Next Toppers Juniors",
      "views": 129000.0,
      "durationSec": 4080,
      "oneShot": true
    }
  ],
  "c8-math-01": [
    {
      "id": "HFvLt6EZb0o",
      "title": "Class 8 Maths Chapter 3 | A Story of Numbers | Full Chapter One Shot | New NCERT l NextToppers",
      "channel": "Next Toppers Juniors",
      "views": 204000.0,
      "durationSec": 5700,
      "oneShot": true
    }
  ],
  "c8-math-02": [
    {
      "id": "FdS7KIVfks0",
      "title": "Linear Equations in One Variable in One Shot | Maths - Class 8th | Umang | Physics Wallah",
      "channel": "Physics Wallah Foundation",
      "views": 4023000.0,
      "durationSec": 4680,
      "oneShot": true
    }
  ],
  "c8-math-03": [
    {
      "id": "BIjekKoY9qA",
      "title": "Class 8 Maths Chapter 4 – Quadrilaterals | One Shot | New NCERT l Next Toppers",
      "channel": "Next Toppers Juniors",
      "views": 539000.0,
      "durationSec": 6780,
      "oneShot": true
    }
  ],
  "c8-math-04": [
    {
      "id": "01nxKH9PNIs",
      "title": "Data Handling in One Shot  | Maths - Class 8th | Umang | Physics Wallah",
      "channel": "Physics Wallah Foundation",
      "views": 1489000.0,
      "durationSec": 6060,
      "oneShot": true
    }
  ],
  "c8-math-05": [
    {
      "id": "jsz4Sa_2C_g",
      "title": "Class 8 Maths Chapter 1 | A Square and a Cube | One Shot l New NCERTl Next Toppers",
      "channel": "Next Toppers Juniors",
      "views": 558000.0,
      "durationSec": 6360,
      "oneShot": true
    }
  ],
  "c8-math-06": [
    {
      "id": "jsz4Sa_2C_g",
      "title": "Class 8 Maths Chapter 1 | A Square and a Cube | One Shot l New NCERTl Next Toppers",
      "channel": "Next Toppers Juniors",
      "views": 558000.0,
      "durationSec": 6360,
      "oneShot": true
    }
  ],
  "c8-math-07": [
    {
      "id": "7I7Z_ddhUhE",
      "title": "Comparing Quantities in One Shot (Part 1) | Maths - Class 8th | Umang | Physics Wallah",
      "channel": "Physics Wallah Foundation",
      "views": 3440000.0,
      "durationSec": 6840,
      "oneShot": true
    }
  ],
  "c8-math-08": [
    {
      "id": "GQqQPY2wEQA",
      "title": "Algebraic Expression and Identities | Maths - Class 8th | Umang | Physics Wallah",
      "channel": "Physics Wallah Foundation",
      "views": 4077000.0,
      "durationSec": 6300,
      "oneShot": false
    }
  ],
  "c8-math-09": [
    {
      "id": "YpP6XEV0B34",
      "title": "Mensuration in One Shot (Part 1) | Maths - Class 8th | Umang | Physics Wallah",
      "channel": "Physics Wallah Foundation",
      "views": 4051000.0,
      "durationSec": 5760,
      "oneShot": true
    }
  ],
  "c8-math-10": [
    {
      "id": "nfC8ihzSG58",
      "title": "Exponents and Powers in One Shot | Maths - Class 8th | Umang | Physics Wallah",
      "channel": "Physics Wallah Foundation",
      "views": 3350000.0,
      "durationSec": 5340,
      "oneShot": true
    }
  ],
  "c8-math-11": [
    {
      "id": "oCx6f3wNP1w",
      "title": "Direct and Inverse Proportions in One Shot | Maths - Class 8th | Umang | Physics Wallah",
      "channel": "Physics Wallah Foundation",
      "views": 2298000.0,
      "durationSec": 4980,
      "oneShot": true
    }
  ],
  "c8-math-12": [
    {
      "id": "tX53XTvKheA",
      "title": "Factorisation Class 8 One Shot || Maths || Priyanshu Sir",
      "channel": "PW Class 8",
      "views": 492000.0,
      "durationSec": 3480,
      "oneShot": true
    }
  ],
  "c8-math-13": [
    {
      "id": "VdL-5VNDFpI",
      "title": "Introduction to Graphs Class 8 One Shot || Maths || Priyanshu Sir",
      "channel": "PW Class 8",
      "views": 325000.0,
      "durationSec": 2220,
      "oneShot": true
    }
  ],
  "c8-sst-01": [
    {
      "id": "DcNTEVNItAo",
      "title": "How, When and Where? in One Shot | History - Class 8th | Umang | Physics Wallah",
      "channel": "Physics Wallah Foundation",
      "views": 786000.0,
      "durationSec": 2520,
      "oneShot": true
    }
  ],
  "c8-sst-02": [
    {
      "id": "sXg02QhAMQQ",
      "title": "From Trade to Territory - Full Chapter Explanation & NCERT Solutions | Class 8 History Chapter 2",
      "channel": "Magnet Brains",
      "views": 3095000.0,
      "durationSec": 14760,
      "oneShot": false
    }
  ],
  "c8-sst-03": [
    {
      "id": "nBaIS8laQU4",
      "title": "Ruling the Countryside - Full Chapter Explanation Solutions | Class 8 History Chapter 3",
      "channel": "Magnet Brains",
      "views": 2869000.0,
      "durationSec": 10020,
      "oneShot": false
    }
  ],
  "c8-sst-04": [
    {
      "id": "_ZyW2jaKsX4",
      "title": "Tribals, Dikus and the Vision of a Golden Age - Full Chapter Explanation | Class 8 History Chapter 4",
      "channel": "Magnet Brains",
      "views": 1748000.0,
      "durationSec": 7500,
      "oneShot": false
    }
  ],
  "c8-sst-05": [
    {
      "id": "vsBdAjbs8bc",
      "title": "When People Rebel 1857 and After - Full Chapter Explanation Solutions | Class 8 History Chapter 5",
      "channel": "Magnet Brains",
      "views": 3265000.0,
      "durationSec": 6900,
      "oneShot": false
    }
  ],
  "c8-sst-06": [
    {
      "id": "dE08cCJ39nE",
      "title": "Civilising the Native Educating the Nation - Full Chapter Explanation | Class 8 History Chapter 7",
      "channel": "Magnet Brains",
      "views": 2668000.0,
      "durationSec": 6600,
      "oneShot": false
    }
  ],
  "c8-sst-07": [
    {
      "id": "BiDUCx4zraw",
      "title": "Women, Caste and Reform - Full Chapter Explanation Solutions | Class 8 History Chapter 8",
      "channel": "Magnet Brains",
      "views": 2564000.0,
      "durationSec": 10500,
      "oneShot": false
    }
  ],
  "c8-sst-08": [
    {
      "id": "49h0blQM0oE",
      "title": "The Making of the National Movement 1870s- 1947-  Full Chapter Explanation | Class 8 History Ch 9",
      "channel": "Magnet Brains",
      "views": 4140000.0,
      "durationSec": 18240,
      "oneShot": false
    }
  ],
  "c8-sst-09": [
    {
      "id": "SmxYv_aFkq0",
      "title": "Class 8 l SST Chapter 1 | Natural Resources and Their Use | One Shot l New NCERTl",
      "channel": "Next Toppers Juniors",
      "views": 439000.0,
      "durationSec": 3780,
      "oneShot": true
    }
  ],
  "c8-sst-10": [
    {
      "id": "SNsLP1rbBHk",
      "title": "Land, Soil, Water, Natural Vegetation and Wildlife Resources - Full Chapter | Class 8 Geography Ch 2",
      "channel": "Magnet Brains",
      "views": 1604000.0,
      "durationSec": 5580,
      "oneShot": false
    }
  ],
  "c8-sst-11": [
    {
      "id": "aug2O_P0fLs",
      "title": "Class 8 Geography Chapter 3 - Agriculture | Class 8 Geography | Agriculture",
      "channel": "MKG Social Studies",
      "views": 502000.0,
      "durationSec": 1440,
      "oneShot": false
    }
  ],
  "c8-sst-12": [
    {
      "id": "w8Qq36E_4NA",
      "title": "Industries -  Full Chapter Explanation and NCERT Solutions | CBSE Class 8 Geography Chapter 5",
      "channel": "Magnet Brains",
      "views": 2596000.0,
      "durationSec": 9720,
      "oneShot": false
    }
  ],
  "c8-sst-13": [
    {
      "id": "SmxYv_aFkq0",
      "title": "Class 8 l SST Chapter 1 | Natural Resources and Their Use | One Shot l New NCERTl",
      "channel": "Next Toppers Juniors",
      "views": 439000.0,
      "durationSec": 3780,
      "oneShot": true
    }
  ],
  "c8-sst-14": [
    {
      "id": "wgzUJJ4_YMQ",
      "title": "Class 8 The Indian Constitution Full Chapter 1 - in Hindi | Class 8 Civics Chapter 1",
      "channel": "Magnet Brains",
      "views": 2002000.0,
      "durationSec": 7020,
      "oneShot": false
    }
  ],
  "c8-sst-15": [
    {
      "id": "ko4h8NYhETU",
      "title": "Understanding Secularism Full Chapter Class 8 Civics | CBSE Class 8 Civics Chapter 2",
      "channel": "Magnet Brains",
      "views": 1366000.0,
      "durationSec": 4740,
      "oneShot": false
    }
  ],
  "c8-sst-16": [
    {
      "id": "VNbje_bQEsw",
      "title": "Class 8 Civics Chapter 3 - Parliament and the Making of Laws | Class 8 civics | class 8 parliament",
      "channel": "MKG Social Studies",
      "views": 457000.0,
      "durationSec": 1560,
      "oneShot": false
    }
  ],
  "c8-sst-17": [
    {
      "id": "_WeoSgJZhXI",
      "title": "Judiciary Full Chapter Class 8 Civics | CBSE Class 8 Civics Chapter 5",
      "channel": "Magnet Brains",
      "views": 2261000.0,
      "durationSec": 4020,
      "oneShot": false
    }
  ],
  "c8-sst-18": [
    {
      "id": "tVl2XyjnI0U",
      "title": "Understanding Marginalisation Full Chapter Class 8 Civics | CBSE Class 8 Civics Chapter 7",
      "channel": "Magnet Brains",
      "views": 1776000.0,
      "durationSec": 5520,
      "oneShot": false
    }
  ],
  "c8-sst-19": [
    {
      "id": "tVl2XyjnI0U",
      "title": "Understanding Marginalisation Full Chapter Class 8 Civics | CBSE Class 8 Civics Chapter 7",
      "channel": "Magnet Brains",
      "views": 1776000.0,
      "durationSec": 5520,
      "oneShot": false
    }
  ],
  "c8-sst-20": [
    {
      "id": "nfRwQlOAEEQ",
      "title": "Public Facilities Full Chapter Class 8 Civics | CBSE Class 8 Civics Chapter 9",
      "channel": "Magnet Brains",
      "views": 935000.0,
      "durationSec": 5580,
      "oneShot": false
    }
  ],
  "c8-sst-21": [
    {
      "id": "g8crv8fpjqI",
      "title": "Law and Social Justice Full Chapter Class 8 Civics | CBSE Class 8 Civics Chapter 10",
      "channel": "Magnet Brains",
      "views": 824000.0,
      "durationSec": 4260,
      "oneShot": false
    }
  ],
  "c9-sci-01": [
    {
      "id": "bmzDsWMSCTk",
      "title": "Matter in Our Surroundings Complete Chapter🔥| CLASS 9th Science| NCERT covered| Prashant Kirad",
      "channel": "Exphub 9th &10th",
      "views": 12278000.0,
      "durationSec": 4560,
      "oneShot": false
    }
  ],
  "c9-sci-02": [
    {
      "id": "fDTLrhcIWx0",
      "title": "Is Matter Around us Pure 🔥| CLASS 9th Science| NCERT covered | Prashant Kirad",
      "channel": "Exphub 9th &10th",
      "views": 9491000.0,
      "durationSec": 4620,
      "oneShot": false
    }
  ],
  "c9-sci-03": [
    {
      "id": "Jy2bLuZU8ps",
      "title": "Atoms and Molecules Complete Chapter🔥| CLASS 9th Science | NCERT covered | Prashant Kirad",
      "channel": "Exphub 9th &10th",
      "views": 15053000.0,
      "durationSec": 5580,
      "oneShot": false
    }
  ],
  "c9-sci-04": [
    {
      "id": "Jy2bLuZU8ps",
      "title": "Atoms and Molecules Complete Chapter🔥| CLASS 9th Science | NCERT covered | Prashant Kirad",
      "channel": "Exphub 9th &10th",
      "views": 15053000.0,
      "durationSec": 5580,
      "oneShot": false
    }
  ],
  "c9-sci-05": [
    {
      "id": "GGNN3cl57DQ",
      "title": "THE FUNDAMENTAL UNIT OF LIFE in 1 Shot | FULL Chapter Coverage (THEORY+PYQs) | Class-9th Biology",
      "channel": "Physics Wallah Foundation",
      "views": 4107000.0,
      "durationSec": 7860,
      "oneShot": false
    }
  ],
  "c9-sci-06": [
    {
      "id": "RJsLw5cmbP8",
      "title": "Tissues Complete Chapter🔥| Class 9 Science | New NCERT Covered | Prashant Kirad",
      "channel": "Exphub 9th &10th",
      "views": 15819000.0,
      "durationSec": 5760,
      "oneShot": false
    }
  ],
  "c9-sci-07": [
    {
      "id": "MKycFW1uAzU",
      "title": "Describing Motion Around Us in 25 Minutes🔥| Class 9th | Rapid Revision | Prashant Kirad",
      "channel": "Exphub 9th &10th",
      "views": 4125000.0,
      "durationSec": 1500,
      "oneShot": false
    }
  ],
  "c9-sci-08": [
    {
      "id": "CfxfW64P04s",
      "title": "Forces and Laws of Motion Complete Chapter🔥| CLASS 9th Science| New NCERT covered | Prashant Kirad",
      "channel": "Exphub 9th &10th",
      "views": 9598000.0,
      "durationSec": 5400,
      "oneShot": false
    }
  ],
  "c9-sci-09": [
    {
      "id": "yeFQ2Ce_nKo",
      "title": "Gravitation Complete Chapter🔥| CLASS 9th Science| NCERT covered | Prashant Kirad",
      "channel": "Exphub 9th &10th",
      "views": 10492000.0,
      "durationSec": 5700,
      "oneShot": false
    }
  ],
  "c9-sci-10": [
    {
      "id": "bGFE2Z-VVM8",
      "title": "Work and Energy 🔥| CLASS 9th Science | NCERT covered | Prashant Kirad",
      "channel": "Exphub 9th &10th",
      "views": 9039000.0,
      "durationSec": 5520,
      "oneShot": false
    }
  ],
  "c9-sci-11": [
    {
      "id": "UpXKKEbCByA",
      "title": "Sound Waves: Characteristics and Applications Complete Chapter🔥| CLASS 9th Science | Prashant Kirad",
      "channel": "Exphub 9th &10th",
      "views": 8244000.0,
      "durationSec": 5040,
      "oneShot": false
    }
  ],
  "c9-sci-12": [
    {
      "id": "py7rvl_znRs",
      "title": "Improvement in Food Resources Complete Chapter🔥| CLASS 9th Science | NCERT covered | Prashant Kirad",
      "channel": "Exphub 9th &10th",
      "views": 8342000.0,
      "durationSec": 5400,
      "oneShot": false
    }
  ],
  "c9-math-01": [
    {
      "id": "IMnSIaPcqiE",
      "title": "Number System Class 9 in One Shot 🔥 | Class 9 Maths Chapter 1 Complete Lecture | Shobhit Nirwan",
      "channel": "Shobhit Nirwan - 9th",
      "views": 14338000.0,
      "durationSec": 7380,
      "oneShot": true
    }
  ],
  "c9-math-02": [
    {
      "id": "4VHrvMutJQw",
      "title": "Polynomials Class 9 in One Shot 🔥 | Class 9 Maths Chapter 2 Complete Lecture | Shobhit Nirwan",
      "channel": "Shobhit Nirwan - 9th",
      "views": 12413000.0,
      "durationSec": 9960,
      "oneShot": true
    }
  ],
  "c9-math-03": [
    {
      "id": "3MIZUl6bWxY",
      "title": "Coordinate Geometry Class 9 in 12 Minutes 🔥 | Class 9 Maths Chapter 3 Complete Lecture",
      "channel": "Shobhit Nirwan - 9th",
      "views": 4676000.0,
      "durationSec": 780,
      "oneShot": false
    }
  ],
  "c9-math-04": [
    {
      "id": "rnudiJxVXxM",
      "title": "Linear Equations In 2 Variables Class 9 in One Shot 🔥 | Class 9 Maths Chapter 4 Complete Lecture",
      "channel": "Shobhit Nirwan - 9th",
      "views": 4752000.0,
      "durationSec": 3720,
      "oneShot": true
    }
  ],
  "c9-math-05": [
    {
      "id": "mxeXcTjQiuM",
      "title": "Introduction to Euclid's Geometry Class 9 in One Shot 🔥 | Class 9 Maths Chapter 5 Complete Lecture",
      "channel": "Shobhit Nirwan - 9th",
      "views": 3983000.0,
      "durationSec": 4020,
      "oneShot": true
    }
  ],
  "c9-math-06": [
    {
      "id": "nEYldznpZmk",
      "title": "Lines and Angles Class 9 in One Shot 🔥 | Class 9 Maths Chapter 6 Complete Lecture | Shobhit Nirwan",
      "channel": "Shobhit Nirwan - 9th",
      "views": 9194000.0,
      "durationSec": 9420,
      "oneShot": true
    }
  ],
  "c9-math-07": [
    {
      "id": "wIeiqvdVCJI",
      "title": "Triangles Class 9 in One Shot 🔥 | Class 9 Maths Chapter 7 Complete Lecture | Shobhit Nirwan",
      "channel": "Shobhit Nirwan - 9th",
      "views": 9677000.0,
      "durationSec": 7920,
      "oneShot": true
    }
  ],
  "c9-math-08": [
    {
      "id": "STrfPXdTzUA",
      "title": "Quadrilaterals Class 9 in One Shot 🔥 | Class 9 Maths Chapter 8 Complete Lecture | Shobhit Nirwan",
      "channel": "Shobhit Nirwan - 9th",
      "views": 10078000.0,
      "durationSec": 10320,
      "oneShot": true
    }
  ],
  "c9-math-09": [
    {
      "id": "mCWjZ5q58u8",
      "title": "Circles Class 9 in One Shot 🔥 | Class 9 Maths Chapter 9 Complete Lecture | Shobhit Nirwan",
      "channel": "Shobhit Nirwan - 9th",
      "views": 11197000.0,
      "durationSec": 11400,
      "oneShot": true
    }
  ],
  "c9-math-10": [
    {
      "id": "xovtUr4TN6Y",
      "title": "Heron's Formula Class 9 in One Shot 🔥 | Class 9 Maths Chapter 10 Complete Lecture",
      "channel": "Shobhit Nirwan - 9th",
      "views": 3811000.0,
      "durationSec": 3120,
      "oneShot": true
    }
  ],
  "c9-math-11": [
    {
      "id": "uYlo5hB_5_s",
      "title": "Class 9th- Complete Maths Marathon 🔥 | Surface Area & Vol | Lines & Angles | Triangles | Coordinate",
      "channel": "Shobhit Nirwan - 9th",
      "views": 3127000.0,
      "durationSec": 19500,
      "oneShot": false
    }
  ],
  "c9-math-12": [
    {
      "id": "Chkn_wuXko0",
      "title": "Class 9th : Maths Antim Prahar 🔥 | Quadrilaterals | Circles | Statistics",
      "channel": "Next Toppers",
      "views": 1802000.0,
      "durationSec": 14220,
      "oneShot": false
    }
  ],
  "c9-sst-01": [
    {
      "id": "EDMXz3jVgZA",
      "title": "Aarambh Batch 9th Social Science - 1st FREE Class | French Revolution Lecture 1 | Check Desc.",
      "channel": "Next Toppers",
      "views": 1036000.0,
      "durationSec": 3900,
      "oneShot": false
    }
  ],
  "c9-sst-02": [
    {
      "id": "UPJUXkY0O8w",
      "title": "Socialism In Europe And The Russian Revolution | Class 9 History | Digraj Singh Rajput",
      "channel": "Social School by Unacademy",
      "views": 5918000.0,
      "durationSec": 10140,
      "oneShot": false
    }
  ],
  "c9-sst-03": [
    {
      "id": "AISKmBbGGjA",
      "title": "Nazism and the Rise of Hitler | 10 Minutes Rapid Revision | Class 9 SST",
      "channel": "Digraj Singh Rajput",
      "views": 4028000.0,
      "durationSec": 780,
      "oneShot": false
    }
  ],
  "c9-sst-04": [
    {
      "id": "fua0AGRybg8",
      "title": "CBSE Class 9 | Forest Society And Colonialism | Full Chapter Explanation  Digraj sir",
      "channel": "Social School by Unacademy",
      "views": 2161000.0,
      "durationSec": 8640,
      "oneShot": false
    }
  ],
  "c9-sst-05": [
    {
      "id": "-YFBcI-xPiM",
      "title": "CBSE Class 9 | Pastoralists in the Modern World | Full Chapter Explanation | Digraj sir",
      "channel": "Social School by Unacademy",
      "views": 2494000.0,
      "durationSec": 8700,
      "oneShot": false
    }
  ],
  "c9-sst-06": [
    {
      "id": "3sWbcqSubJI",
      "title": "India: Size & Location- NCERT Solutions | Class 9 Geography Chapter 1 by Digraj Sir",
      "channel": "Next Toppers",
      "views": 229000.0,
      "durationSec": 1500,
      "oneShot": false
    }
  ],
  "c9-sst-07": [
    {
      "id": "pi7CKZ5WKp4",
      "title": "Physical Features of India Full Chapter Class 9 | CBSE Class 9 Geography Chapter 2",
      "channel": "Magnet Brains",
      "views": 5084000.0,
      "durationSec": 16320,
      "oneShot": false
    }
  ],
  "c9-sst-08": [
    {
      "id": "emXN-cnwRwM",
      "title": "Drainage | 10 Minutes Rapid Revision | Class 9 SST",
      "channel": "Digraj Singh Rajput",
      "views": 2655000.0,
      "durationSec": 720,
      "oneShot": false
    }
  ],
  "c9-sst-09": [
    {
      "id": "JfT_ci-pi-k",
      "title": "Climate  | New One Shot | Class 9 Geography 2024-25",
      "channel": "Digraj Singh Rajput",
      "views": 3493000.0,
      "durationSec": 4920,
      "oneShot": true
    }
  ],
  "c9-sst-10": [
    {
      "id": "tsHu4sB4cKE",
      "title": "Natural Vegetation and Wildlife Full Chapter Class 9 | CBSE Class 9 Geography Chapter 5",
      "channel": "Magnet Brains",
      "views": 2274000.0,
      "durationSec": 8580,
      "oneShot": false
    }
  ],
  "c9-sst-11": [
    {
      "id": "L26wKCUwo5o",
      "title": "Population | New One Shot Revision Series  | Class 9 Geography 2023-24 | Digraj Sir",
      "channel": "Digraj Singh Rajput",
      "views": 1319000.0,
      "durationSec": 3240,
      "oneShot": true
    }
  ],
  "c9-sst-12": [
    {
      "id": "k_OoOzQSmQI",
      "title": "What is Democracy? Why Democracy | 10 Minutes Rapid Revision | Class 9 SST",
      "channel": "Digraj Singh Rajput",
      "views": 4173000.0,
      "durationSec": 600,
      "oneShot": false
    }
  ],
  "c9-sst-13": [
    {
      "id": "gIYwH2o4-HI",
      "title": "Constitutional Design | 10 Minutes Rapid Revision | Class 9 SST",
      "channel": "Digraj Singh Rajput",
      "views": 2917000.0,
      "durationSec": 600,
      "oneShot": false
    }
  ],
  "c9-sst-14": [
    {
      "id": "py9OGrgUVXo",
      "title": "Electoral Politics | 10 Minutes Rapid Revision | Class 9 SST",
      "channel": "Digraj Singh Rajput",
      "views": 2747000.0,
      "durationSec": 720,
      "oneShot": false
    }
  ],
  "c9-sst-15": [
    {
      "id": "OlEiVCZO7dE",
      "title": "Working of Institutions | 10 Minutes Rapid Revision| Class 9 SST",
      "channel": "Digraj Singh Rajput",
      "views": 2166000.0,
      "durationSec": 720,
      "oneShot": false
    }
  ],
  "c9-sst-16": [
    {
      "id": "gjIlCuiryfs",
      "title": "Democratic Rights | Full Chapter Explanation | Civics | CBSE Class 9",
      "channel": "Social School by Unacademy",
      "views": 2244000.0,
      "durationSec": 6360,
      "oneShot": false
    }
  ],
  "c9-sst-17": [
    {
      "id": "Sr-IZFy2ERI",
      "title": "Class 9 Economics Chapter 1 | The Story of Village Palampur Full Chapter Class 9 | CBSE",
      "channel": "Magnet Brains",
      "views": 5426000.0,
      "durationSec": 5100,
      "oneShot": false
    }
  ],
  "c9-sst-18": [
    {
      "id": "hpV7_IsWEr8",
      "title": "Abhay Batch 9th Social Science - 1st FREE Class | People as Resource - Lecture 1 | Check Description",
      "channel": "Next Toppers",
      "views": 448000.0,
      "durationSec": 5280,
      "oneShot": false
    }
  ],
  "c9-sst-19": [
    {
      "id": "dLLHzYZTGjE",
      "title": "Class 9 Economics Chapter 3 | Poverty as a Challenge Full Chapter Class 9 | CBSE",
      "channel": "Magnet Brains",
      "views": 3061000.0,
      "durationSec": 7200,
      "oneShot": false
    }
  ],
  "c9-sst-20": [
    {
      "id": "JpKo_WNRtfQ",
      "title": "Food Security In India | 10 Minutes Rapid Revision | Class 9 SST",
      "channel": "Digraj Singh Rajput",
      "views": 2035000.0,
      "durationSec": 660,
      "oneShot": false
    }
  ],
  "c10-sci-01": [
    {
      "id": "gQ-X9wV8TXQ",
      "title": "Chemical Reactions and Equations🔥| CLASS 10 Science | Complete Chapter | Prashant Kirad",
      "channel": "Exphub 9th &10th",
      "views": 21390000.0,
      "durationSec": 5760,
      "oneShot": false
    }
  ],
  "c10-sci-02": [
    {
      "id": "qKl4mieovu0",
      "title": "Acids Bases and Salts 🔥| CLASS 10 Science | Complete Chapter | NCERT Covered | Prashant Kirad",
      "channel": "Exphub 9th &10th",
      "views": 12542000.0,
      "durationSec": 5280,
      "oneShot": false
    }
  ],
  "c10-sci-03": [
    {
      "id": "YV1BFWi-AWY",
      "title": "Metals and Non Metals 🔥| CLASS 10 Science | NCERT Covered| Prashant Kirad",
      "channel": "Exphub 9th &10th",
      "views": 9849000.0,
      "durationSec": 6240,
      "oneShot": false
    }
  ],
  "c10-sci-04": [
    {
      "id": "7pGHWkSRFU4",
      "title": "Carbon and it's Compounds🔥| Class 10th Science| NCERT covered| Prashant Kirad",
      "channel": "Exphub 9th &10th",
      "views": 9637000.0,
      "durationSec": 7140,
      "oneShot": false
    }
  ],
  "c10-sci-05": [
    {
      "id": "2anxgj0TUgQ",
      "title": "Life Processes Complete Chapter🔥| CLASS 10 Science | NCERT Covered| Prashant Kirad",
      "channel": "Exphub 9th &10th",
      "views": 17782000.0,
      "durationSec": 6900,
      "oneShot": false
    }
  ],
  "c10-sci-06": [
    {
      "id": "jz4fzgC20Gg",
      "title": "Control and Coordination in 25 Minutes🔥| Class 10th | Rapid Revision | Prashant Kirad",
      "channel": "Exphub 9th &10th",
      "views": 9794000.0,
      "durationSec": 1440,
      "oneShot": false
    }
  ],
  "c10-sci-07": [
    {
      "id": "aR3Fe1ZDkqU",
      "title": "How Do Organisms Reproduce Complete Chapter🔥|Class 10th Science| NCERT covered| Prashant Kirad",
      "channel": "Exphub 9th &10th",
      "views": 7387000.0,
      "durationSec": 6840,
      "oneShot": false
    }
  ],
  "c10-sci-08": [
    {
      "id": "m1vfHJaaf4E",
      "title": "Heredity and Evolution in 20 Minutes🔥| Class 10th | Rapid Revision | Prashant Kirad",
      "channel": "Exphub 9th &10th",
      "views": 6155000.0,
      "durationSec": 1320,
      "oneShot": false
    }
  ],
  "c10-sci-09": [
    {
      "id": "8Rwv2hvdZFo",
      "title": "Light - Reflection & Refraction 🔥| CLASS 10 Science | Complete Chapter | Prashant Kirad",
      "channel": "Exphub 9th &10th",
      "views": 16607000.0,
      "durationSec": 7140,
      "oneShot": false
    }
  ],
  "c10-sci-10": [
    {
      "id": "VWNxgkOr55Y",
      "title": "Human Eye and the Colourful World 🔥| CLASS 10 Science | NCERT Covered| Prashant Kirad",
      "channel": "Exphub 9th &10th",
      "views": 7522000.0,
      "durationSec": 4920,
      "oneShot": false
    }
  ],
  "c10-sci-11": [
    {
      "id": "J3DvsZfYEfs",
      "title": "Electricity 🔥| CLASS 10 Science | NCERT Covered| Prashant Kirad",
      "channel": "Exphub 9th &10th",
      "views": 12926000.0,
      "durationSec": 8580,
      "oneShot": false
    }
  ],
  "c10-sci-12": [
    {
      "id": "D5rouymJ_UA",
      "title": "Magnetic Effects of Electric Current in 20 Minutes🔥| Class 10th | Rapid Revision | Prashant Kirad",
      "channel": "Exphub 9th &10th",
      "views": 5755000.0,
      "durationSec": 1320,
      "oneShot": false
    }
  ],
  "c10-sci-13": [
    {
      "id": "fKZDHRTbu8Q",
      "title": "Our Environment Complete Chapter🔥|Class 10 Science| NCERT covered| Prashant Kirad",
      "channel": "Exphub 9th &10th",
      "views": 7409000.0,
      "durationSec": 3600,
      "oneShot": false
    }
  ],
  "c10-math-02": [
    {
      "id": "Hnoe8hNPFr8",
      "title": "Hum Nahi Rukne Wale !! - Class 10th Polynomials One Shot 🔥| Shobhit Nirwan",
      "channel": "Maths By Shobhit Nirwan",
      "views": 7228000.0,
      "durationSec": 4920,
      "oneShot": true
    }
  ],
  "c10-math-04": [
    {
      "id": "t8fUmrKnvEM",
      "title": "Class 10th Quadratic Equations One Shot 🔥 | Class 10 Maths Chapter 4 | Shobhit Nirwan",
      "channel": "Maths By Shobhit Nirwan",
      "views": 7508000.0,
      "durationSec": 12420,
      "oneShot": true
    }
  ],
  "c10-math-05": [
    {
      "id": "zPKdZKBG4oQ",
      "title": "Arithmetic Progression Class 10 in One Shot 🔥 | Class 10 Maths Chapter 5 AP | Shobhit Nirwan",
      "channel": "Shobhit Nirwan",
      "views": 7037000.0,
      "durationSec": 5940,
      "oneShot": true
    }
  ],
  "c10-math-13": [
    {
      "id": "fFncQze5dBc",
      "title": "Class 10th Statistics One Shot 🔥 | Class 10 Maths Chapter 13 | Shobhit Nirwan",
      "channel": "Maths By Shobhit Nirwan",
      "views": 7258000.0,
      "durationSec": 8820,
      "oneShot": true
    }
  ],
  "c10-sst-01": [
    {
      "id": "kvVI_FgyPA8",
      "title": "Class 10th - The Rise of Nationalism In Europe 🔥 | SST | The French Revolution | Digraj Sir",
      "channel": "Next Toppers",
      "views": 528000.0,
      "durationSec": 1140,
      "oneShot": false
    }
  ],
  "c10-sst-02": [
    {
      "id": "X5kq2vDdwH4",
      "title": "The Rowlatt Act 🔥  | Nationalism In India | Class 10 History Chapter 3 | Digraj Singh Rajput",
      "channel": "Next Toppers",
      "views": 206000.0,
      "durationSec": 1800,
      "oneShot": false
    }
  ],
  "c10-sst-03": [
    {
      "id": "DMs_3ZnaN5M",
      "title": "The Making of Global World | Full Chapter | CBSE Class 10 | Digraj Singh Rajput",
      "channel": "Social School by Unacademy",
      "views": 3856000.0,
      "durationSec": 19680,
      "oneShot": false
    }
  ],
  "c10-sst-04": [
    {
      "id": "UWBwLodPMwg",
      "title": "Print Culture and The Modern World | New One Shot Revision Series | Class 10 History 2026-27",
      "channel": "Digraj Singh Rajput",
      "views": 6116000.0,
      "durationSec": 4860,
      "oneShot": true
    }
  ],
  "c10-sst-05": [
    {
      "id": "URGAO81IXXk",
      "title": "Aarambh Batch 10th Social Science - 1st FREE Class | Development Lecture 1 | Check Desc.",
      "channel": "Next Toppers",
      "views": 1171000.0,
      "durationSec": 3720,
      "oneShot": false
    }
  ],
  "c10-sst-06": [
    {
      "id": "AlVlV3BPy_Y",
      "title": "Forest and Wildlife Resources | 10 Minutes Rapid Revision | Class 10 SST",
      "channel": "Digraj Singh Rajput",
      "views": 4578000.0,
      "durationSec": 600,
      "oneShot": false
    }
  ],
  "c10-sst-07": [
    {
      "id": "r8-kbI5wAWY",
      "title": "Water Resources One Shot: FULL CHAPTER | Warrior 2026 | Class 10 Geography Chapter 3",
      "channel": "Physics Wallah Foundation",
      "views": 1103000.0,
      "durationSec": 4080,
      "oneShot": true
    }
  ],
  "c10-sst-08": [
    {
      "id": "ojMWfRRIF-E",
      "title": "Agriculture One Shot: FULL CHAPTER | Warrior 2026 | Class 10 Geography Chapter 4",
      "channel": "Physics Wallah Foundation",
      "views": 1056000.0,
      "durationSec": 5880,
      "oneShot": true
    }
  ],
  "c10-sst-09": [
    {
      "id": "zaiju4KFOPg",
      "title": "Minerals and Energy Resources | New One Shot  | Class 10 Geography 2026-27",
      "channel": "Digraj Singh Rajput",
      "views": 4631000.0,
      "durationSec": 4080,
      "oneShot": true
    }
  ],
  "c10-sst-10": [
    {
      "id": "NTcr_rYHiSE",
      "title": "Manufacturing Industries | New One Shot Revision Series | Class 10 Geography  2025-26",
      "channel": "Digraj Singh Rajput",
      "views": 3544000.0,
      "durationSec": 4200,
      "oneShot": true
    }
  ],
  "c10-sst-11": [
    {
      "id": "QWQUKfMIJP8",
      "title": "Lifelines of National Economy | Full Chapter Explanation | CBSE 2024 | CLASS 10",
      "channel": "Social School by Unacademy",
      "views": 1096000.0,
      "durationSec": 11100,
      "oneShot": false
    }
  ],
  "c10-sst-12": [
    {
      "id": "YyLWS_yIoms",
      "title": "AARAMBH BATCH Social Science - 1st Class FREE | Power Sharing- Lecture 1 | Class 10th",
      "channel": "Next Toppers",
      "views": 1288000.0,
      "durationSec": 4920,
      "oneShot": false
    }
  ],
  "c10-sst-13": [
    {
      "id": "K5lK3zq5cAc",
      "title": "Federalism | New One Shot | Class 10 Civics 2026-27",
      "channel": "Digraj Singh Rajput",
      "views": 3969000.0,
      "durationSec": 4680,
      "oneShot": true
    }
  ],
  "c10-sst-14": [
    {
      "id": "NSSWZNS6Jvg",
      "title": "Gender Religion and Caste | 10 Minutes Rapid Revision | Class 10 SST",
      "channel": "Digraj Singh Rajput",
      "views": 5005000.0,
      "durationSec": 660,
      "oneShot": false
    }
  ],
  "c10-sst-15": [
    {
      "id": "rCNNEZFLwtM",
      "title": "Political Parties | New One Shot | Class 10 Civics 2026-27",
      "channel": "Digraj Singh Rajput",
      "views": 4150000.0,
      "durationSec": 4500,
      "oneShot": true
    }
  ],
  "c10-sst-16": [
    {
      "id": "JVBWKBYsvH4",
      "title": "Outcomes of Democracy | New One Shot | Class 10 Civics 2026-27",
      "channel": "Digraj Singh Rajput",
      "views": 3066000.0,
      "durationSec": 3360,
      "oneShot": true
    }
  ],
  "c10-sst-17": [
    {
      "id": "jNCbxCAsL4k",
      "title": "Aarambh 2027 10th Social Science - 1st FREE Class | Development Lecture 1 | Check Desc.",
      "channel": "Next Toppers",
      "views": 1396000.0,
      "durationSec": 4260,
      "oneShot": false
    }
  ],
  "c10-sst-18": [
    {
      "id": "6avWRnhAvSU",
      "title": "Sectors of Indian Economy | 10 Minutes Rapid Revision | Class 10 SST",
      "channel": "Digraj Singh Rajput",
      "views": 5072000.0,
      "durationSec": 660,
      "oneShot": false
    }
  ],
  "c10-sst-19": [
    {
      "id": "yr--rGEyKac",
      "title": "Money and Credit | 10 Minutes Rapid Revision | Class 10 SST",
      "channel": "Digraj Singh Rajput",
      "views": 4178000.0,
      "durationSec": 660,
      "oneShot": false
    }
  ],
  "c10-sst-20": [
    {
      "id": "8kiUJ65f8iQ",
      "title": "Globalisation and the Indian Economy | New One Shot | Class 10 Economics 2026-27",
      "channel": "Digraj Singh Rajput",
      "views": 3316000.0,
      "durationSec": 2580,
      "oneShot": true
    }
  ],
  "c11-phy-01": [
    {
      "id": "iSQeNkkMCVk",
      "title": "Unit and Measurements One Shot Physics | Class 11th Physics NCERT Based Explanation By Ashu Sir",
      "channel": "Science and Fun Education",
      "views": 4945000.0,
      "durationSec": 6420,
      "oneShot": true
    }
  ],
  "c11-phy-02": [
    {
      "id": "MecHXgBPnpw",
      "title": "Motion in a straight line 2024-25 One Shot with Live Experiment | Class 11 Physics NCERT by Ashu Sir",
      "channel": "Science and Fun Education",
      "views": 2141000.0,
      "durationSec": 7860,
      "oneShot": true
    }
  ],
  "c11-phy-03": [
    {
      "id": "Ro_DbO-geRE",
      "title": "Motion in a Plane One Shot 2024-25 with Live Experiment | Class 11 Physics NCERT with Ashu Sir",
      "channel": "Science and Fun Education",
      "views": 1662000.0,
      "durationSec": 10500,
      "oneShot": true
    }
  ],
  "c11-phy-04": [
    {
      "id": "TVttS4KL7Vg",
      "title": "Laws of Motion One Shot Physics with Live Experiments | Class 11 Physics NCERT | By Ashu Sir",
      "channel": "Science and Fun Education",
      "views": 1602000.0,
      "durationSec": 9780,
      "oneShot": true
    }
  ],
  "c11-phy-05": [
    {
      "id": "PSLB-5yEQwc",
      "title": "Work Energy and Power One Shot Physics | Class 11 Physics NCERT Full Explanation with Ashu Sir",
      "channel": "Science and Fun Education",
      "views": 1320000.0,
      "durationSec": 9660,
      "oneShot": true
    }
  ],
  "c11-phy-06": [
    {
      "id": "yJjgVPwYceI",
      "title": "System of Particles & Rotational Motion One Shot | Class 11 Physics with Live Experiment by Ashu Sir",
      "channel": "Science and Fun Education",
      "views": 2896000.0,
      "durationSec": 8760,
      "oneShot": true
    }
  ],
  "c11-phy-07": [
    {
      "id": "tht94Y4VX4o",
      "title": "GRAVITATION ONE SHOT PHYISCS | Class 11 Physics NCERT Explanation with Ashu Sir Science and Fun",
      "channel": "Science and Fun Education",
      "views": 4332000.0,
      "durationSec": 4860,
      "oneShot": true
    }
  ],
  "c11-phy-08": [
    {
      "id": "YsyeNe2ybJw",
      "title": "Mechanical Properties of Fluid One Shot with Live Experiment | Class 11 Physics NCERT Ashu Sir",
      "channel": "Science and Fun Education",
      "views": 3751000.0,
      "durationSec": 11040,
      "oneShot": true
    }
  ],
  "c11-phy-09": [
    {
      "id": "YsyeNe2ybJw",
      "title": "Mechanical Properties of Fluid One Shot with Live Experiment | Class 11 Physics NCERT Ashu Sir",
      "channel": "Science and Fun Education",
      "views": 3751000.0,
      "durationSec": 11040,
      "oneShot": true
    }
  ],
  "c11-phy-10": [
    {
      "id": "5uLHL2LTaxc",
      "title": "THERMAL PROPERTIES OF MATTER ONE SHOT 2024-25 | Class 11 Physics with Experiment NCERT with Ashu Sir",
      "channel": "Science and Fun Education",
      "views": 1648000.0,
      "durationSec": 6180,
      "oneShot": true
    }
  ],
  "c11-phy-11": [
    {
      "id": "0dn9DPWsgmY",
      "title": "Thermodynamics: Super One Shot 🚀 | Class 11 Chemistry | Complete Chapter | Ashu Sir",
      "channel": "Ashu Ghai 11th & 12th",
      "views": 2000000.0,
      "durationSec": 13500,
      "oneShot": true
    }
  ],
  "c11-phy-12": [
    {
      "id": "FJ8ST6ac6Mg",
      "title": "KINETIC THEORY OF GASES In One Shot || NEET Physics Crash Course",
      "channel": "Competition Wallah",
      "views": 3222000.0,
      "durationSec": 11820,
      "oneShot": true
    }
  ],
  "c11-phy-13": [
    {
      "id": "x7Hzh-F24Qo",
      "title": "Oscillations One Shot Physics 2024-25 | Class 11th Physics NCERT with Experiment by Ashu Sir",
      "channel": "Science and Fun Education",
      "views": 1968000.0,
      "durationSec": 5880,
      "oneShot": true
    }
  ],
  "c11-phy-14": [
    {
      "id": "IWtaEtuOLzM",
      "title": "Class 11th Physics Waves One Shot NCERT Based on New syllabus with Ashu sir",
      "channel": "Science and Fun Education",
      "views": 1377000.0,
      "durationSec": 8580,
      "oneShot": true
    }
  ],
  "c11-chem-01": [
    {
      "id": "1AAdCJC4IzQ",
      "title": "Class 11th Chemistry | Some basic concepts of chemistry | Super One Shot with Questions by Ashu sir",
      "channel": "Ashu Ghai 11th & 12th",
      "views": 4784000.0,
      "durationSec": 10680,
      "oneShot": true
    }
  ],
  "c11-chem-02": [
    {
      "id": "ORZOEoWKH1A",
      "title": "Class 11th Chemistry | Structure of Atom Super one shot | with Ashu Sir",
      "channel": "Ashu Ghai 11th & 12th",
      "views": 4352000.0,
      "durationSec": 16260,
      "oneShot": true
    }
  ],
  "c11-chem-03": [
    {
      "id": "2qFfEuUzqmk",
      "title": "Class 11th Chemistry | Classification of Elements | Periodicity in Properties  One shot by Ashu Sir",
      "channel": "Ashu Ghai 11th & 12th",
      "views": 3234000.0,
      "durationSec": 13020,
      "oneShot": true
    }
  ],
  "c11-chem-04": [
    {
      "id": "CIze30XzTkA",
      "title": "Chemical Bonding - Super One Shot 🚀 | Class 11 Chemistry | Full Chapter by Ashu Sir",
      "channel": "Ashu Ghai 11th & 12th",
      "views": 3052000.0,
      "durationSec": 13620,
      "oneShot": true
    }
  ],
  "c11-chem-05": [
    {
      "id": "0dn9DPWsgmY",
      "title": "Thermodynamics: Super One Shot 🚀 | Class 11 Chemistry | Complete Chapter | Ashu Sir",
      "channel": "Ashu Ghai 11th & 12th",
      "views": 2000000.0,
      "durationSec": 13500,
      "oneShot": true
    }
  ],
  "c11-chem-06": [
    {
      "id": "ZlplKxa4ugg",
      "title": "Class 11th Chemistry Equilibrium and Redox in 1 Shot by Ashu Sir | Final Exam Revision",
      "channel": "Ashu Ghai 11th & 12th",
      "views": 1327000.0,
      "durationSec": 15720,
      "oneShot": false
    }
  ],
  "c11-chem-07": [
    {
      "id": "ZlplKxa4ugg",
      "title": "Class 11th Chemistry Equilibrium and Redox in 1 Shot by Ashu Sir | Final Exam Revision",
      "channel": "Ashu Ghai 11th & 12th",
      "views": 1327000.0,
      "durationSec": 15720,
      "oneShot": false
    }
  ],
  "c11-chem-08": [
    {
      "id": "1AAdCJC4IzQ",
      "title": "Class 11th Chemistry | Some basic concepts of chemistry | Super One Shot with Questions by Ashu sir",
      "channel": "Ashu Ghai 11th & 12th",
      "views": 4784000.0,
      "durationSec": 10680,
      "oneShot": true
    }
  ],
  "c11-chem-09": [
    {
      "id": "tjmkBxXGCWI",
      "title": "Class 11th Chemistry Hydrocarbons with All Reactions in 1 Shot by Ashu Sir | Final Exam Revision",
      "channel": "Ashu Ghai 11th & 12th",
      "views": 1741000.0,
      "durationSec": 6300,
      "oneShot": false
    }
  ],
  "c11-math-01": [
    {
      "id": "S2o6x32xFys",
      "title": "Class 11th Maths | Sets Super One Shot with Most important Competency Based Questions by Ushank Sir",
      "channel": "Science and Fun Education",
      "views": 526000.0,
      "durationSec": 10260,
      "oneShot": true
    }
  ],
  "c11-math-02": [
    {
      "id": "4VXUlNRlT3c",
      "title": "Relation And Functions | Full Chapter in ONE SHOT | Chapter 2 | Class 11 Maths 🔥",
      "channel": "PW Class 11 Science",
      "views": 5611000.0,
      "durationSec": 15780,
      "oneShot": true
    }
  ],
  "c11-math-03": [
    {
      "id": "_pNT2pCEEug",
      "title": "Trigonometric Functions One Shot | Class 11th Maths NCERT Solution By Ushank Sir Science and Fun",
      "channel": "Science and Fun Education",
      "views": 1029000.0,
      "durationSec": 11760,
      "oneShot": true
    }
  ],
  "c11-math-04": [
    {
      "id": "XoPTYrhGdew",
      "title": "Complex numbers Super One Shot 2024-25 | Class 11th Maths Full Explanation with Ushank Sir",
      "channel": "Science and Fun Education",
      "views": 708000.0,
      "durationSec": 6720,
      "oneShot": true
    }
  ],
  "c11-math-05": [
    {
      "id": "otz_2spIgq8",
      "title": "Linear Inequalities One Shot 2024-25 | Class 11th Maths NCERT Detailed Explanation with Ushank Sir",
      "channel": "Science and Fun Education",
      "views": 560000.0,
      "durationSec": 5700,
      "oneShot": true
    }
  ],
  "c11-math-06": [
    {
      "id": "Y1X_zLptX_E",
      "title": "Permutations And Combinations 🔥 | Full Chapter in ONE SHOT | Chapter 6 | Class 11 Maths",
      "channel": "PW Class 11 Science",
      "views": 4271000.0,
      "durationSec": 16920,
      "oneShot": true
    }
  ],
  "c11-math-07": [
    {
      "id": "WLez2q1-GvE",
      "title": "Binomial Theorem One Shot Maths | Class 11th Maths NCERT  Theorem Introduction/Exercise Ushank Sir",
      "channel": "Science and Fun Education",
      "views": 852000.0,
      "durationSec": 3420,
      "oneShot": true
    }
  ],
  "c11-math-08": [
    {
      "id": "TU0rHRQ2wqU",
      "title": "Sequences and Series One Shot Maths | Class 11 Maths Full NCERT Explanation by Ushank Sir",
      "channel": "Science and Fun Education",
      "views": 1239000.0,
      "durationSec": 6420,
      "oneShot": true
    }
  ],
  "c11-math-09": [
    {
      "id": "hhtTu5imzP4",
      "title": "Class 11 Maths | 30 Most Expected Questions of Straight Lines 🔥| Ushank Sir",
      "channel": "Science and Fun Education",
      "views": 97000.0,
      "durationSec": 6300,
      "oneShot": false
    }
  ],
  "c11-math-10": [
    {
      "id": "1VQXjxDN-Zs",
      "title": "CONIC SECTIONS ONE SHOT MATHS | CLASS 11th Maths NCERT Complete Chapter with Ushank Sir",
      "channel": "Science and Fun Education",
      "views": 1582000.0,
      "durationSec": 7080,
      "oneShot": true
    }
  ],
  "c11-math-11": [
    {
      "id": "6RQELNCZD1Q",
      "title": "Intro to Three dimensional geometry One shot Maths | Class 11th Maths NCERT with Ushank Sir",
      "channel": "Science and Fun Education",
      "views": 579000.0,
      "durationSec": 2820,
      "oneShot": true
    }
  ],
  "c11-math-12": [
    {
      "id": "7cCYGq8Hz74",
      "title": "Limits and Derivatives One Shot Maths | Class 11 Maths NCERT Explanation & Solution with Ushank Sir",
      "channel": "Science and Fun Education",
      "views": 1973000.0,
      "durationSec": 3480,
      "oneShot": true
    }
  ],
  "c11-math-13": [
    {
      "id": "4LxrzD-MRBk",
      "title": "Statistics | Full Chapter in ONE SHOT | Chapter 13 | Class 11 Maths 🔥",
      "channel": "PW Class 11 Science",
      "views": 3032000.0,
      "durationSec": 9600,
      "oneShot": true
    }
  ],
  "c11-math-14": [
    {
      "id": "o801dvs3FZw",
      "title": "Probability One Shot Maths Class 11th | NCERT Detail Revision Maths with Ushank Sir",
      "channel": "Science and Fun Education",
      "views": 1077000.0,
      "durationSec": 4680,
      "oneShot": true
    }
  ],
  "c11-bio-01": [
    {
      "id": "_OThWBqmwvg",
      "title": "The living World Detailed Explanation Class 11th Biology 2024-25 NCERT with Sonam Ma'am",
      "channel": "Science and Fun Education",
      "views": 413000.0,
      "durationSec": 4260,
      "oneShot": false
    }
  ],
  "c11-bio-02": [
    {
      "id": "Eg4JPk2APX8",
      "title": "Biological Classification One Shot with 3D Animation Biology | Class 11th Biology NCERT Sonam Maam",
      "channel": "Science and Fun Education",
      "views": 184000.0,
      "durationSec": 6240,
      "oneShot": true
    }
  ],
  "c11-bio-03": [
    {
      "id": "5dVLC_DRcao",
      "title": "PLANT KINGDOM One Shot Biology 2024-25 | Class 11th Biology NCERT Full Chapter with Sonam Maam",
      "channel": "Science and Fun Education",
      "views": 124000.0,
      "durationSec": 4680,
      "oneShot": true
    }
  ],
  "c11-bio-04": [
    {
      "id": "cv-NWHb2nxc",
      "title": "Animal Kingdom Biology One Shot 2024-25 | Class 11th Biology NCERT with Sonam maam",
      "channel": "Science and Fun Education",
      "views": 84000.0,
      "durationSec": 6660,
      "oneShot": true
    }
  ],
  "c11-bio-05": [
    {
      "id": "1KNwx2WkJdM",
      "title": "MORPHOLOGY OF FLOWERING PLANTS One Shot | Class 11th Biology NCERT Full Explanation with Sonam Maam",
      "channel": "Science and Fun Education",
      "views": 146000.0,
      "durationSec": 7140,
      "oneShot": true
    }
  ],
  "c11-bio-06": [
    {
      "id": "hc7n0hsdqAw",
      "title": "Anatomy of Flowering Plant One Shot Biology | Class 11th Biology NCERT Explanation with Sonam maam",
      "channel": "Science and Fun Education",
      "views": 86000.0,
      "durationSec": 5760,
      "oneShot": true
    }
  ],
  "c11-bio-07": [
    {
      "id": "OWVyOSE8paA",
      "title": "STRUCTURAL ORGANISATION IN ANIMALS One Shot Biology | Class 11 Biology NCERT Explanation",
      "channel": "Science and Fun Education",
      "views": 112000.0,
      "durationSec": 5520,
      "oneShot": true
    }
  ],
  "c11-bio-08": [
    {
      "id": "hJi3S1haN3Y",
      "title": "Cell : The Unit of Life  - Complete Chapter in One Video || Concepts+PYQs || Class 11th NEET",
      "channel": "Competition Wallah",
      "views": 7099000.0,
      "durationSec": 6480,
      "oneShot": false
    }
  ],
  "c11-bio-09": [
    {
      "id": "zTkerTABopw",
      "title": "BIOMOLECULES IN ONE SHOT | CLASS 11TH BIOLOGY | BIOMOLECULES NCERT EXPLANATION | BY SONAM MAAM",
      "channel": "Science and Fun Education",
      "views": 186000.0,
      "durationSec": 3900,
      "oneShot": true
    }
  ],
  "c11-bio-10": [
    {
      "id": "4DKWmOyPYrg",
      "title": "CELL CYCLE & CELL DIVISION in One Shot - All Theory, Tricks & PYQs Covered | Class 11 | NEET",
      "channel": "Competition Wallah",
      "views": 3368000.0,
      "durationSec": 13680,
      "oneShot": true
    }
  ],
  "c11-bio-11": [
    {
      "id": "QlwdDl0wuMQ",
      "title": "PHOTOSYNTHESIS IN HIGHER PLANTS ONE SHOT | CLASS 11 BIOLOGY NCERT EXPLANATION WITH SONAM MAAM",
      "channel": "Science and Fun Education",
      "views": 96000.0,
      "durationSec": 5580,
      "oneShot": true
    }
  ],
  "c11-bio-12": [
    {
      "id": "smsJWQ8cAbY",
      "title": "Respiration in Plants | Class 11th Biology  in One shot with Sonam Maam",
      "channel": "Science and Fun Education",
      "views": 31000.0,
      "durationSec": 5160,
      "oneShot": true
    }
  ],
  "c11-bio-13": [
    {
      "id": "0zGfhrb9EEI",
      "title": "Plant Growth and Development One Shot Biology | Class 11th Biology NCERT Explanation with Sonam Maam",
      "channel": "Science and Fun Education",
      "views": 41000.0,
      "durationSec": 4320,
      "oneShot": true
    }
  ],
  "c11-bio-14": [
    {
      "id": "7xVZTsqT_rQ",
      "title": "Breathing and Exchange of Gases One Shot | Class 11th Biology NCERT Explanation | By Sonam Maam",
      "channel": "Science and Fun Education",
      "views": 168000.0,
      "durationSec": 3660,
      "oneShot": true
    }
  ],
  "c11-bio-15": [
    {
      "id": "vkXan07PTMM",
      "title": "Body Fluids and Circulation One Shot Revision Biology | Class 11th Biology NCERT with Sonam Maam",
      "channel": "Science and Fun Education",
      "views": 98000.0,
      "durationSec": 3660,
      "oneShot": true
    }
  ],
  "c11-bio-16": [
    {
      "id": "Al0-Truybi0",
      "title": "Excretory Products and Their Elimination One Shot Revision Biology | Class 11 Biology By Sonam Maam",
      "channel": "Science and Fun Education",
      "views": 96000.0,
      "durationSec": 2940,
      "oneShot": true
    }
  ],
  "c11-bio-17": [
    {
      "id": "i49ynWpTpS0",
      "title": "Locomotion & Movement One SHOT REVISION🔥 | CLASS 11TH BIOLOGY NCERT WITH SONAM MAAM",
      "channel": "Science and Fun Education",
      "views": 56000.0,
      "durationSec": 3600,
      "oneShot": true
    }
  ],
  "c11-bio-18": [
    {
      "id": "rP9c2SuhSKo",
      "title": "Neural Control and Coordination One Shot 2024-25 | Class 11th Biology NCERT LINE BY LINE SONAM MAAM",
      "channel": "Science and Fun Education",
      "views": 12000.0,
      "durationSec": 4560,
      "oneShot": true
    }
  ],
  "c11-bio-19": [
    {
      "id": "lnsN-W6OVdo",
      "title": "CHEMICAL COORDINATION AND INTEGRATION  in 1 Shot: FULL CHAPTER (Concepts+PYQs) | Prachand NEET",
      "channel": "Yakeen",
      "views": 2403000.0,
      "durationSec": 16020,
      "oneShot": false
    }
  ],
  "c12-phy-01": [
    {
      "id": "iXHC9Qjl924",
      "title": "ELECTRIC CHARGES AND FIELDS in One Shot - All Concepts & PYQs || NEET Physics Crash Course",
      "channel": "Competition Wallah",
      "views": 16244000.0,
      "durationSec": 27300,
      "oneShot": true
    }
  ],
  "c12-phy-02": [
    {
      "id": "nNhivhwHSRo",
      "title": "Electrostatic Potential And Capacitance Class 12 One Shot🔥| NCERT + PYQs | Physics Chapter 2",
      "channel": "NCERT Wallah",
      "views": 2063000.0,
      "durationSec": 9420,
      "oneShot": true
    }
  ],
  "c12-phy-03": [
    {
      "id": "OPlHTsn7lsg",
      "title": "CURRENT ELECTRICITY in One Shot PART 1 - All Concepts, PYQs | NEET Physics Crash Course",
      "channel": "Competition Wallah",
      "views": 7728000.0,
      "durationSec": 23160,
      "oneShot": true
    }
  ],
  "c12-phy-04": [
    {
      "id": "5VLsi3Kql6A",
      "title": "MOVING CHARGES AND MAGNETISM in One Shot || All Concepts, PYQs | NEET Physics Crash Course",
      "channel": "Competition Wallah",
      "views": 7459000.0,
      "durationSec": 28800,
      "oneShot": true
    }
  ],
  "c12-phy-05": [
    {
      "id": "AN0Rd6ALfqw",
      "title": "MAGNETISM AND MATTER in One Shot - All Concepts & PYQs | NEET Physics Crash Course",
      "channel": "Competition Wallah",
      "views": 3949000.0,
      "durationSec": 14520,
      "oneShot": true
    }
  ],
  "c12-phy-06": [
    {
      "id": "NbMhzKhcaE0",
      "title": "ELECTROMAGNETIC INDUCTION - EMI in One Shot - All Concepts & PYQs | NEET Physics Crash Course",
      "channel": "Competition Wallah",
      "views": 5382000.0,
      "durationSec": 18720,
      "oneShot": true
    }
  ],
  "c12-phy-07": [
    {
      "id": "hLRk0t6m8a8",
      "title": "ALTERNATING CURRENT - AC in One Shot - All Concepts & PYQs | NEET Physics Crash Course",
      "channel": "Competition Wallah",
      "views": 5059000.0,
      "durationSec": 19740,
      "oneShot": true
    }
  ],
  "c12-phy-08": [
    {
      "id": "ozxCRMct-ko",
      "title": "ELECTROMAGNETIC WAVE - EMW in One Shot - All Concepts & PYQs | NEET Physics Crash Course",
      "channel": "Competition Wallah",
      "views": 3655000.0,
      "durationSec": 11400,
      "oneShot": true
    }
  ],
  "c12-phy-09": [
    {
      "id": "aWZrNhD2S3k",
      "title": "Ray Optics And Optical Instruments Class 12 One Shot 🔥 | NCERT + Derivations | Physics Chapter 9",
      "channel": "NCERT Wallah",
      "views": 2478000.0,
      "durationSec": 11520,
      "oneShot": true
    }
  ],
  "c12-phy-10": [
    {
      "id": "k8IyQgwDdUk",
      "title": "WAVE OPTICS in 1 Shot : All Concepts & PYQs Covered || JEE Main & Advanced",
      "channel": "JEE Wallah",
      "views": 2295000.0,
      "durationSec": 18480,
      "oneShot": false
    }
  ],
  "c12-phy-11": [
    {
      "id": "OH0syg0zlBU",
      "title": "Dual Nature Of Matter And Radiation Class 12 One Shot 🔥 | NCERT  + PYQ | Physics Chapter 11",
      "channel": "NCERT Wallah",
      "views": 1084000.0,
      "durationSec": 6120,
      "oneShot": true
    }
  ],
  "c12-phy-12": [
    {
      "id": "gLmA8UP1YPU",
      "title": "Atoms and Nuclei Class 12 Physics One Shot 🔥 | NCERT + Numericals | Chapters 12 and 13",
      "channel": "NCERT Wallah",
      "views": 1678000.0,
      "durationSec": 8160,
      "oneShot": true
    }
  ],
  "c12-phy-13": [
    {
      "id": "gLmA8UP1YPU",
      "title": "Atoms and Nuclei Class 12 Physics One Shot 🔥 | NCERT + Numericals | Chapters 12 and 13",
      "channel": "NCERT Wallah",
      "views": 1678000.0,
      "durationSec": 8160,
      "oneShot": true
    }
  ],
  "c12-phy-14": [
    {
      "id": "rdnWOyqZTy4",
      "title": "SEMICONDUCTOR in One Shot: All Concepts & PYQs Covered |JEE Main & Advanced",
      "channel": "JEE Wallah",
      "views": 2201000.0,
      "durationSec": 19080,
      "oneShot": true
    }
  ],
  "c12-chem-01": [
    {
      "id": "Vl5Rb7Agd7g",
      "title": "SOLUTIONS in 90 Minutes | BEST for Class 12 Boards",
      "channel": "NCERT Wallah",
      "views": 9271000.0,
      "durationSec": 5280,
      "oneShot": false
    }
  ],
  "c12-chem-02": [
    {
      "id": "u9Oxgid_aaU",
      "title": "ELECTROCHEMISTRY in One Shot - Full Chapter Revision | Class 12 | JEE Main",
      "channel": "JEE Wallah",
      "views": 5242000.0,
      "durationSec": 9540,
      "oneShot": true
    }
  ],
  "c12-chem-03": [
    {
      "id": "TJrnf7Woh9k",
      "title": "Chemical Kinetics Class 12 One Shot 🔥| All Concepts + NCERT + PYQs | Chemistry Chapter 3",
      "channel": "NCERT Wallah",
      "views": 1616000.0,
      "durationSec": 9420,
      "oneShot": true
    }
  ],
  "c12-chem-04": [
    {
      "id": "jkvPgY1GPIU",
      "title": "D & F Block Elements One Shot | Chemistry | Class 12th Boards",
      "channel": "NCERT Wallah",
      "views": 1835000.0,
      "durationSec": 28740,
      "oneShot": true
    }
  ],
  "c12-chem-05": [
    {
      "id": "REJPwUQDjxA",
      "title": "Coordination Compounds in One Shot (Part 1) : Class 12th NEET | All PYQs, Tips & Tricks",
      "channel": "Competition Wallah",
      "views": 3984000.0,
      "durationSec": 8040,
      "oneShot": true
    }
  ],
  "c12-chem-06": [
    {
      "id": "0_FOCIZiljw",
      "title": "Haloalkanes and Haloarenes One Shot | Chemistry | Class 12th Boards",
      "channel": "NCERT Wallah",
      "views": 3809000.0,
      "durationSec": 18960,
      "oneShot": true
    }
  ],
  "c12-chem-07": [
    {
      "id": "slkIdffX7dQ",
      "title": "Alcohols Phenols And Ethers | Chemistry | Class 12th Boards",
      "channel": "NCERT Wallah",
      "views": 2085000.0,
      "durationSec": 12780,
      "oneShot": false
    }
  ],
  "c12-chem-08": [
    {
      "id": "bIAwzxDGEgA",
      "title": "Aldehydes, Ketones And Carboxylic Acid One Shot | Chemistry | Class 12th Boards",
      "channel": "NCERT Wallah",
      "views": 1525000.0,
      "durationSec": 16500,
      "oneShot": true
    }
  ],
  "c12-chem-09": [
    {
      "id": "eBQ8J37A1Dw",
      "title": "AMINES in One Shot - All Concepts, Tricks & PYQs | Class 12 | NEET",
      "channel": "Competition Wallah",
      "views": 2598000.0,
      "durationSec": 6240,
      "oneShot": true
    }
  ],
  "c12-chem-10": [
    {
      "id": "gle54Yb1Q34",
      "title": "Biomolecules Class 12 Chemistry | NCERT Chapter 14 | One Shot |CBSE NEET JEE",
      "channel": "LearnoHub - Class 11, 12",
      "views": 4287000.0,
      "durationSec": 5760,
      "oneShot": true
    }
  ],
  "c12-math-01": [
    {
      "id": "NKth1h8pr7s",
      "title": "RELATIONS & FUNCTIONS in One Shot: All Concepts & PYQs Covered | JEE Main & Advanced",
      "channel": "JEE Wallah",
      "views": 4053000.0,
      "durationSec": 22500,
      "oneShot": true
    }
  ],
  "c12-math-02": [
    {
      "id": "rdWRwY2kEXI",
      "title": "INVERSE TRIGONOMETRIC FUNCTIONS in One Shot: All Concepts & PYQs Covered | JEE Main & Advanced",
      "channel": "JEE Wallah",
      "views": 909000.0,
      "durationSec": 18300,
      "oneShot": true
    }
  ],
  "c12-math-03": [
    {
      "id": "2YFQIFQmPmw",
      "title": "MATRICES in One Shot: All Concepts & PYQs Covered | JEE Main & Advanced",
      "channel": "JEE Wallah",
      "views": 1617000.0,
      "durationSec": 22980,
      "oneShot": true
    }
  ],
  "c12-math-04": [
    {
      "id": "uhq_WUNlvh8",
      "title": "Manzil 2026: DETERMINANTS in One Shot: All Concepts & PYQs Covered | JEE Main & Advanced",
      "channel": "JEE Wallah",
      "views": 1770000.0,
      "durationSec": 20220,
      "oneShot": true
    }
  ],
  "c12-math-05": [
    {
      "id": "PBg4P0XFtXo",
      "title": "Continuity And Differentiability Class 12 One Shot 🔥| NCERT Revision | Maths Chapter 5 | VIJETA 2026",
      "channel": "NCERT Wallah",
      "views": 1512000.0,
      "durationSec": 20640,
      "oneShot": true
    }
  ],
  "c12-math-06": [
    {
      "id": "m2TSPZOTw50",
      "title": "Application Of Derivatives Class 12 One Shot | NCERT Revision | Maths Chapter 6 | VIJETA 2026",
      "channel": "NCERT Wallah",
      "views": 836000.0,
      "durationSec": 20940,
      "oneShot": true
    }
  ],
  "c12-math-07": [
    {
      "id": "A66Yodj_DUM",
      "title": "Integrals One Shot | Maths | Class 12th Boards",
      "channel": "NCERT Wallah",
      "views": 700000.0,
      "durationSec": 32880,
      "oneShot": true
    }
  ],
  "c12-math-08": [
    {
      "id": "YAdRd9ErCz8",
      "title": "Application of Integration 12 One Shot 🔥 | NCERT Revision | Maths Chapter 8 | VIJETA 2026",
      "channel": "NCERT Wallah",
      "views": 323000.0,
      "durationSec": 8400,
      "oneShot": true
    }
  ],
  "c12-math-09": [
    {
      "id": "H1FKKjz8hsw",
      "title": "DIFFERENTIAL EQUATION in One Shot: All Concepts & PYQs Covered | JEE Main & Advanced",
      "channel": "JEE Wallah",
      "views": 484000.0,
      "durationSec": 14400,
      "oneShot": true
    }
  ],
  "c12-math-10": [
    {
      "id": "cS64-wAFDuI",
      "title": "VECTORS in One Shot: All Concepts & PYQs Covered | JEE Main & Advanced",
      "channel": "JEE Wallah",
      "views": 3013000.0,
      "durationSec": 24420,
      "oneShot": true
    }
  ],
  "c12-math-11": [
    {
      "id": "7v2vYv6Pl7g",
      "title": "THREE-DIMENSIONAL GEOMETRY in One Shot: All Concepts & PYQs Covered | JEE Main & Advanced",
      "channel": "JEE Wallah",
      "views": 1764000.0,
      "durationSec": 21780,
      "oneShot": true
    }
  ],
  "c12-math-12": [
    {
      "id": "ftSbCp2i1y4",
      "title": "Linear Programming Class 12 One Shot 🔥 | NCERT Revision | Maths Chapter 12 | VIJETA 2026",
      "channel": "NCERT Wallah",
      "views": 434000.0,
      "durationSec": 8160,
      "oneShot": true
    }
  ],
  "c12-math-13": [
    {
      "id": "oqQDUjpI4BU",
      "title": "Probability Class 12 One Shot 🔥 | NCERT Revision | Maths Chapter 13 | VIJETA 2026",
      "channel": "NCERT Wallah",
      "views": 762000.0,
      "durationSec": 17280,
      "oneShot": true
    }
  ],
  "c12-bio-01": [
    {
      "id": "KC6-_8jajc4",
      "title": "SEXUAL REPRODUCTION IN FLOWERING PLANTS in 50 Minutes | Full Chapter Revision | Class 12th NEET",
      "channel": "Competition Wallah",
      "views": 5126000.0,
      "durationSec": 3000.0,
      "oneShot": false
    }
  ],
  "c12-bio-02": [
    {
      "id": "Ckc0gS9Kvrg",
      "title": "HUMAN REPRODUCTION in ONE SHOT | All Concepts & PYQs | Basics to Advanced | Class 12 NEET",
      "channel": "PW NEET",
      "views": 4115000.0,
      "durationSec": 16380,
      "oneShot": true
    }
  ],
  "c12-bio-03": [
    {
      "id": "EsnYNvvAUTA",
      "title": "REPRODUCTIVE HEALTH in ONE SHOT | All Concept & PYQ | Basics to Advanced | Class 12 NEET",
      "channel": "PW NEET",
      "views": 1784000.0,
      "durationSec": 9060,
      "oneShot": true
    }
  ],
  "c12-bio-04": [
    {
      "id": "j2m4hkOJR2M",
      "title": "PRINCIPLES OF INHERITANCE AND VARIATION in 46 Minutes | Full Chapter Revision | Class 12th NEET",
      "channel": "Competition Wallah",
      "views": 5197000.0,
      "durationSec": 2820,
      "oneShot": false
    }
  ],
  "c12-bio-05": [
    {
      "id": "0S5jWfsPTQE",
      "title": "MOLECULAR BASIS OF INHERITANCE in 65 Minutes | Full Chapter Revision | Class 12th NEET",
      "channel": "Competition Wallah",
      "views": 5056000.0,
      "durationSec": 3900,
      "oneShot": false
    }
  ],
  "c12-bio-06": [
    {
      "id": "x3U83f9eFSo",
      "title": "Evolution in ONE SHOT | All Concept & PYQ | Basic to Advanced | Class 12 NEET",
      "channel": "PW NEET",
      "views": 2446000.0,
      "durationSec": 13500,
      "oneShot": true
    }
  ],
  "c12-bio-07": [
    {
      "id": "sNpUnG4R95Y",
      "title": "Human Health & Diseases in ONE SHOT | All Concept & PYQ | Basics to Advanced | Class 12 NEET",
      "channel": "PW NEET",
      "views": 2686000.0,
      "durationSec": 13980,
      "oneShot": true
    }
  ],
  "c12-bio-08": [
    {
      "id": "8FhTO63szck",
      "title": "MICROBES IN HUMAN WELFARE in 37 Minutes | Full Chapter Revision | Class 12th NEET",
      "channel": "Competition Wallah",
      "views": 1967000.0,
      "durationSec": 2220,
      "oneShot": false
    }
  ],
  "c12-bio-09": [
    {
      "id": "ePiPYMeakW0",
      "title": "BIOTECHNOLOGY : PRINCIPLES AND PROCESSES in One Shot - All Theory, Tricks & PYQs | Class 12 | NEET",
      "channel": "Competition Wallah",
      "views": 4194000.0,
      "durationSec": 13620,
      "oneShot": true
    }
  ],
  "c12-bio-10": [
    {
      "id": "C9MmxQ7AgwA",
      "title": "Biotechnology Principle & Process in ONE SHOT | All Concept & PYQ | Basic to Advance | Class 12 NEET",
      "channel": "PW NEET",
      "views": 2512000.0,
      "durationSec": 11460,
      "oneShot": true
    }
  ],
  "c12-bio-11": [
    {
      "id": "7qF6ezrNz1c",
      "title": "ORGANISMS AND POPULATION in 58 Minutes | Full Chapter Revision | Class 12th NEET",
      "channel": "Competition Wallah",
      "views": 1999000.0,
      "durationSec": 3480,
      "oneShot": false
    }
  ],
  "c12-bio-12": [
    {
      "id": "Ze4HTUo_wSs",
      "title": "Ecosystem in 38 Minutes | Full Chapter Revision | Class 12th NEET",
      "channel": "Competition Wallah",
      "views": 1736000.0,
      "durationSec": 2340,
      "oneShot": false
    }
  ],
  "c12-bio-13": [
    {
      "id": "d46krlK-pdU",
      "title": "BIODIVERSITY AND CONSERVATION in 48 Minutes | Full Chapter Revision | Class 12th NEET",
      "channel": "Competition Wallah",
      "views": 1763000.0,
      "durationSec": 2940,
      "oneShot": false
    }
  ],
  "c10-math-01": [
    {
      "id": "s7Y976auPwE",
      "title": "REAL NUMBERS in 1 Shot: FULL CHAPTER (Theory + PYQs) | Class 10 Board | WARRIOR 2025",
      "channel": "Physics Wallah Foundation",
      "views": 1792000.0,
      "durationSec": 8700,
      "oneShot": false
    }
  ],
  "c10-math-03": [
    {
      "id": "9VBe_-9cHso",
      "title": "PAIR OF LINEAR EQUATIONS IN TWO VARIABLES ONE SHOT || Class 10 Maths Board Exams with Ushank Sir",
      "channel": "Science and Fun Education",
      "views": 167000.0,
      "durationSec": 5040,
      "oneShot": true
    }
  ],
  "c10-math-06": [
    {
      "id": "1QomffH_B_w",
      "title": "Triangles One Shot Maths | Class 10 Maths NCERT CBSE 2023-24 | Ushank Sir Science and Fun",
      "channel": "Science and Fun Education",
      "views": 412000.0,
      "durationSec": 6060,
      "oneShot": true
    }
  ],
  "c10-math-07": [
    {
      "id": "9Us5-Q0V_C4",
      "title": "Complete Coordinate Geometry in One Video by Ritik Sir || Chapter - 7 || Class 10 Maths",
      "channel": "Physics Wallah Foundation",
      "views": 1767000.0,
      "durationSec": 6480,
      "oneShot": false
    }
  ],
  "c10-math-08": [
    {
      "id": "Oot7sRggai8",
      "title": "Introduction to trigonometry- One shot🔥| Class 10 boards| Most important questions| Full chapter",
      "channel": "Exphub 9th &10th",
      "views": 308000.0,
      "durationSec": 3840,
      "oneShot": true
    }
  ],
  "c10-math-09": [
    {
      "id": "MdshretKGDQ",
      "title": "Application of Trigonometry One Shot Maths | Class 10 Maths NCERT Solution with Basics by Ushank Sir",
      "channel": "Science and Fun Education",
      "views": 159000.0,
      "durationSec": 4500,
      "oneShot": true
    }
  ],
  "c10-math-10": [
    {
      "id": "pzvQQNs2qEk",
      "title": "Circles One Shot Maths 2024-25 | Class 10th Maths Full NCERT Concept With Ushank Sir",
      "channel": "Science and Fun Education",
      "views": 260000.0,
      "durationSec": 6420,
      "oneShot": true
    }
  ],
  "c10-math-11": [
    {
      "id": "qV-UkkusGWc",
      "title": "Area Related To Circle One Shot Under 15 Minutes | Class 10th Board Maths With Ushank Sir",
      "channel": "Science and Fun Education",
      "views": 402000.0,
      "durationSec": 840,
      "oneShot": true
    }
  ],
  "c10-math-12": [
    {
      "id": "Bat0RRWD2cM",
      "title": "SURFACE AREA AND VOLUMES in 1 Shot: FULL CHAPTER (Theory + PYQs) | Class 10 Board | WARRIOR 2025",
      "channel": "Physics Wallah Foundation",
      "views": 1228000.0,
      "durationSec": 11460,
      "oneShot": false
    }
  ],
  "c10-math-14": [
    {
      "id": "CFjBkPjn4jE",
      "title": "PROBABILITY  in 1 Shot: FULL CHAPTER (Theory + PYQs) | Class 10 Board | WARRIOR 2025",
      "channel": "Physics Wallah Foundation",
      "views": 1063000.0,
      "durationSec": 7680,
      "oneShot": false
    }
  ]
};

export const PREBUILT_CHAPTER_PACKS: Record<string, ChapterPack> = {
  "c10-sci-01": {
    "notes": [
      {
        "heading": "1. Chemical equations",
        "points": [
          "A chemical reaction changes substances. The reactants on the left turn into products on the right. A word equation names the substances; a chemical equation uses their formulas.",
          "Physical state can be written in brackets: (s) solid, (l) liquid, (g) gas, (aq) aqueous solution. Writing states makes an equation more informative."
        ]
      },
      {
        "heading": "2. Balancing chemical equations",
        "points": [
          "The law of conservation of mass says atoms are neither created nor destroyed in a reaction. So each element must have the same number of atoms on both sides.",
          "Balance by changing coefficients (the numbers in front of formulas), never by changing subscripts. Changing a subscript would change the substance itself.",
          "A common method: find an element that appears once on each side, balance it, then balance the rest. Leave hydrogen and oxygen for last."
        ]
      },
      {
        "heading": "3. Types of chemical reactions",
        "points": [
          "Combination: two or more substances join to make one product. Example: CaO + H₂O → Ca(OH)₂.",
          "Decomposition: one compound breaks into simpler substances, usually with heat, light or electricity. Example: 2FeSO₄ → Fe₂O₃ + SO₂ + SO₃ on strong heating.",
          "Displacement: a more reactive element pushes out a less reactive one from its compound. Example: Fe + CuSO₄ → FeSO₄ + Cu.",
          "Double displacement: two compounds swap ions, often forming a precipitate. Example: BaCl₂ + Na₂SO₄ → BaSO₄↓ + 2NaCl."
        ]
      },
      {
        "heading": "4. Oxidation and reduction",
        "points": [
          "Oxidation, in a basic sense, is gain of oxygen or loss of hydrogen. Reduction is loss of oxygen or gain of hydrogen.",
          "Oxidation and reduction always happen together, so the process is called a redox reaction. In CuO + H₂ → Cu + H₂O, copper oxide loses oxygen (it is reduced) while hydrogen gains oxygen (it is oxidised).",
          "Rancidity of oil and rusting of iron are everyday examples of oxidation. Adding antioxidants or keeping food in airtight packs slows rancidity."
        ]
      }
    ],
    "quiz": [
      {
        "question": "In the equation 2Mg + O₂ → 2MgO, what does the arrow mean?",
        "options": [
          "Is converted into or yields (products form)",
          "Is equal to",
          "Is added to",
          "Is heated to"
        ],
        "correctIndex": 0,
        "explanation": "The arrow reads 'is converted into' or 'yields'. It points from reactants to products."
      },
      {
        "question": "Which is the correctly balanced form of Al + O₂ → Al₂O₃?",
        "options": [
          "Al + O₂ → Al₂O₃",
          "2Al + O₂ → Al₂O₃",
          "4Al + 3O₂ → 2Al₂O₃",
          "Al + 3O₂ → Al₂O₃"
        ],
        "correctIndex": 2,
        "explanation": "Right side: 2 Al₂O₃ has 4 Al and 6 O. Left side: 4 Al and 3 O₂ (6 O). Both sides now match."
      },
      {
        "question": "Heating limestone (CaCO₃) to give quicklime (CaO) and carbon dioxide is an example of which reaction?",
        "options": [
          "Combination",
          "Displacement",
          "Decomposition",
          "Double displacement"
        ],
        "correctIndex": 2,
        "explanation": "One compound (CaCO₃) breaks into two simpler substances on heating. That is decomposition."
      },
      {
        "question": "In CuO + H₂ → Cu + H₂O, which substance is reduced?",
        "options": [
          "Hydrogen only",
          "Copper oxide (it loses oxygen)",
          "Water",
          "Neither substance"
        ],
        "correctIndex": 1,
        "explanation": "CuO loses its oxygen to form Cu, which is reduction. The hydrogen gains oxygen, so it is oxidised."
      },
      {
        "question": "In Fe + CuSO₄ → FeSO₄ + Cu, iron pushes copper out of its salt. What type of reaction is this?",
        "options": [
          "Combination",
          "Displacement",
          "Decomposition",
          "Neutralisation"
        ],
        "correctIndex": 1,
        "explanation": "A more reactive element (iron) displaces a less reactive one (copper) from its compound. That is a displacement reaction."
      }
    ]
  },
  "c10-sci-02": {
    "notes": [
      {
        "heading": "1. Indicators",
        "points": [
          "An indicator is a substance that changes colour depending on whether a solution is acidic or basic.",
          "Litmus is extracted from lichens. Blue litmus turns red in acid; red litmus turns blue in base. Phenolphthalein is colourless in acid and pink in base. Turmeric turns red in base."
        ]
      },
      {
        "heading": "2. The pH scale",
        "points": [
          "pH measures how acidic or basic a solution is. The scale runs from 0 to 14 at 25 °C.",
          "pH below 7 is acidic, exactly 7 is neutral (pure water), and above 7 is basic. Each whole-number drop in pH means ten times more H⁺ ions. So pH 3 is ten times more acidic than pH 4."
        ]
      },
      {
        "heading": "3. Neutralisation",
        "points": [
          "When an acid reacts with a base, they neutralise each other: the H⁺ from the acid and the OH⁻ from the base combine to form water, and a salt is left behind.",
          "Example: HCl + NaOH → NaCl + H₂O. Neutralisation is used in treating acidity in the stomach with antacids, and in treating soil that is too acidic by adding lime."
        ]
      },
      {
        "heading": "4. Salts and their uses",
        "points": [
          "Sodium chloride (common salt) is made by neutralising HCl with NaOH. Sodium hydrogencarbonate (baking soda) is used in baking and as an antacid.",
          "Plaster of Paris is calcium sulphate hemihydrate, made by heating gypsum carefully to about 373 K. Mixed with water it sets back into hard gypsum, which is why it is used for casts and moulds."
        ]
      }
    ],
    "quiz": [
      {
        "question": "Which change shows that a solution is acidic?",
        "options": [
          "Blue litmus turns red",
          "Red litmus turns blue",
          "Phenolphthalein turns pink",
          "Turmeric turns red"
        ],
        "correctIndex": 0,
        "explanation": "Acids turn blue litmus red. Red litmus turning blue, phenolphthalein turning pink and turmeric turning red all indicate a base."
      },
      {
        "question": "Which solution is the most basic?",
        "options": [
          "pH 1",
          "pH 5",
          "pH 7",
          "pH 11"
        ],
        "correctIndex": 3,
        "explanation": "Values above 7 are basic and the higher the value, the stronger the base. pH 11 is the most basic of these."
      },
      {
        "question": "In HCl + NaOH → ? + H₂O, what is the salt formed?",
        "options": [
          "NaCl",
          "NaOH",
          "HCl",
          "Na₂O"
        ],
        "correctIndex": 0,
        "explanation": "The acid's anion (Cl⁻) and the base's cation (Na⁺) combine to form sodium chloride, NaCl."
      },
      {
        "question": "Which of these is a natural indicator?",
        "options": [
          "Turmeric",
          "Hydrochloric acid",
          "Sodium chloride",
          "Sodium carbonate"
        ],
        "correctIndex": 0,
        "explanation": "Turmeric is a natural indicator that changes colour with acidity or basicity. The other three are not indicators."
      },
      {
        "question": "What is Plaster of Paris chemically?",
        "options": [
          "Calcium sulphate hemihydrate",
          "Sodium chloride",
          "Calcium carbonate",
          "Sodium hydroxide"
        ],
        "correctIndex": 0,
        "explanation": "Plaster of Paris is calcium sulphate hemihydrate, CaSO₄·½H₂O, made by heating gypsum."
      }
    ]
  },
  "c10-math-01": {
    "notes": [
      {
        "heading": "1. Euclid's division lemma",
        "points": [
          "For any two positive integers a and b, there exist unique whole numbers q and r such that a = bq + r, with 0 ≤ r < b.",
          "Here a is the dividend, b the divisor, q the quotient and r the remainder. The lemma is the basis of Euclid's algorithm for finding the HCF of two numbers: repeat the division with the divisor and the remainder until the remainder is 0. The last non-zero divisor is the HCF."
        ]
      },
      {
        "heading": "2. Fundamental theorem of arithmetic",
        "points": [
          "Every composite number can be written as a product of primes, and this factorisation is unique apart from the order of the factors.",
          "To find the HCF and LCM of two numbers, write both as products of primes. HCF takes the lowest power of each common prime; LCM takes the highest power of every prime that appears."
        ]
      },
      {
        "heading": "3. Irrational numbers",
        "points": [
          "A rational number can be written as p/q where p and q are integers and q ≠ 0. An irrational number cannot be written this way.",
          "The square root of a prime number is irrational. Proof idea: assume √p = a/b in lowest terms, square both sides and show that p would divide both a and b, a contradiction."
        ]
      },
      {
        "heading": "4. Decimal expansions of rational numbers",
        "points": [
          "Write a rational number p/q in lowest terms. Its decimal expansion terminates if and only if the prime factors of q are only 2 and 5 (or both). Otherwise the decimal repeats.",
          "Example check: 3/8 has denominator 2³, so it terminates (0.375). 1/6 has denominator 2 × 3, which includes 3, so it repeats (0.1666...)."
        ]
      }
    ],
    "quiz": [
      {
        "question": "Using Euclid's division lemma on a = 17 and b = 5, what are q and r?",
        "options": [
          "q = 2, r = 7",
          "q = 3, r = 2",
          "q = 5, r = 2",
          "q = 3, r = 0"
        ],
        "correctIndex": 1,
        "explanation": "17 = 5 × 3 + 2. The remainder 2 is less than the divisor 5, so the lemma holds with q = 3, r = 2."
      },
      {
        "question": "What is the prime factorisation of 140?",
        "options": [
          "2 × 5 × 7",
          "2² × 5 × 7",
          "2 × 5² × 7",
          "2³ × 3 × 5"
        ],
        "correctIndex": 1,
        "explanation": "140 = 2 × 70 = 2 × 2 × 35 = 2² × 5 × 7. Every factor is prime and the result is unique."
      },
      {
        "question": "Which of these numbers is irrational?",
        "options": [
          "√9",
          "0.75",
          "22/7",
          "√5"
        ],
        "correctIndex": 3,
        "explanation": "√9 = 3, 0.75 = 3/4 and 22/7 are all rational. √5 is the square root of a prime, so it is irrational."
      },
      {
        "question": "Without long division, which fraction has a terminating decimal expansion?",
        "options": [
          "1/6",
          "3/8",
          "5/12",
          "7/15"
        ],
        "correctIndex": 1,
        "explanation": "3/8 has denominator 8 = 2³, which has only the prime 2, so it terminates (0.375). The other three denominators include prime factors other than 2 and 5."
      },
      {
        "question": "Given 96 = 2⁵ × 3 and 404 = 2² × 101, what is HCF(96, 404)?",
        "options": [
          "2",
          "4",
          "12",
          "202"
        ],
        "correctIndex": 1,
        "explanation": "The only common prime is 2. Its lowest power in the two factorisations is 2², which equals 4. So HCF = 4."
      }
    ]
  },
  "c8-sci-01": {
    "notes": [
      {
        "heading": "1. Kharif and Rabi crops",
        "points": [
          "Plants of the same kind grown and cultivated at one place on a large scale are called crops.",
          "Kharif crops are sown in the rainy season (June to September) — examples: paddy, maize, soyabean, groundnut, cotton.",
          "Rabi crops are grown in the winter season (October to March) — examples: wheat, gram, pea, mustard, linseed."
        ]
      },
      {
        "heading": "2. Basic agricultural practices",
        "points": [
          "Preparation of soil: loosening and turning the soil (tilling/ploughing) lets roots breathe easily and brings nutrient-rich soil to the top.",
          "Sowing: selecting healthy seeds (healthy seeds sink in water while damaged hollow seeds float) and planting at proper depth and distance using a seed drill.",
          "Adding manure and fertilisers: manure is an organic substance from decomposed plant/animal waste that improves soil texture and humus; fertilisers like urea and NPK are factory-made salts rich in specific nutrients."
        ]
      },
      {
        "heading": "3. Irrigation, weeding, harvesting & storage",
        "points": [
          "Modern irrigation saves water: sprinkler system works well on uneven land; drip system delivers water drop by drop directly near the roots.",
          "Weeds are undesirable plants removed manually with a khurpi or with weedicides like 2,4-D.",
          "Harvested grains are dried thoroughly in sunlight before storage in jute bags, metallic bins, or silos to prevent fungal and insect attack."
        ]
      }
    ],
    "quiz": [
      {
        "question": "Which of these is a Kharif crop grown during the monsoon season?",
        "options": [
          "Wheat",
          "Paddy",
          "Mustard",
          "Gram"
        ],
        "correctIndex": 1,
        "explanation": "Paddy requires plenty of water and is sown in the rainy season (June–September), making it a Kharif crop."
      },
      {
        "question": "How can a farmer separate damaged, hollow seeds from healthy seeds using water?",
        "options": [
          "Damaged seeds float on water while healthy seeds sink",
          "Healthy seeds float while damaged seeds sink",
          "All seeds dissolve in warm water",
          "Damaged seeds turn green in water"
        ],
        "correctIndex": 0,
        "explanation": "Damaged seeds become hollow and lighter, so they float on water while heavier healthy seeds sink."
      },
      {
        "question": "Which irrigation method is best for watering fruit plants and gardens with minimal water waste?",
        "options": [
          "Moat (pulley system)",
          "Rahat",
          "Drip system",
          "Flood irrigation"
        ],
        "correctIndex": 2,
        "explanation": "A drip system supplies water drop by drop directly near the roots, avoiding evaporation and runoff waste."
      },
      {
        "question": "Why is crop rotation (e.g., growing legumes between wheat crops) helpful?",
        "options": [
          "Legumes have Rhizobium bacteria that replenish nitrogen in the soil",
          "Legumes remove all moisture from the field",
          "It stops sunlight from reaching weeds",
          "It eliminates the need for harvesting"
        ],
        "correctIndex": 0,
        "explanation": "Rhizobium bacteria in root nodules of leguminous plants fix atmospheric nitrogen into usable soil compounds."
      },
      {
        "question": "Why must freshly harvested grains be dried before storing them in silos?",
        "options": [
          "To increase their weight",
          "To prevent moisture-driven growth of fungi and bacteria",
          "To change their colour",
          "To make them sprout faster inside the silo"
        ],
        "correctIndex": 1,
        "explanation": "High moisture encourages microbes and insects that spoil stored grain and reduce germination."
      }
    ]
  },
  "c8-sci-08": {
    "notes": [
      {
        "heading": "1. Force: push or pull",
        "points": [
          "A force arises due to an interaction between at least two objects. It can change the state of motion (speed or direction) or the shape of an object.",
          "Forces applied in the same direction add up; forces in opposite directions subtract (net force = difference).",
          "Contact forces include muscular force and friction; non-contact forces include magnetic, electrostatic, and gravitational forces."
        ]
      },
      {
        "heading": "2. Pressure = Force / Area",
        "points": [
          "Pressure is the force acting perpendicularly on a unit area of a surface: Pressure = Force ÷ Area.",
          "SI unit of pressure is Pascal (Pa), where 1 Pa = 1 N/m².",
          "For the same force, a smaller contact area creates larger pressure (sharp knives cut easily; broad school-bag straps reduce pressure on shoulders)."
        ]
      },
      {
        "heading": "3. Fluid & atmospheric pressure",
        "points": [
          "Liquids and gases exert pressure on the walls and bottom of their containers. Liquid pressure increases with depth.",
          "Atmospheric pressure is the pressure exerted by the column of air above us. We are not crushed because internal pressure in our bodies balances it."
        ]
      }
    ],
    "quiz": [
      {
        "question": "A force of 100 N acts perpendicularly on an area of 2 m². What is the pressure?",
        "options": [
          "200 Pa",
          "50 Pa",
          "102 Pa",
          "0.02 Pa"
        ],
        "correctIndex": 1,
        "explanation": "Pressure = Force ÷ Area = 100 N ÷ 2 m² = 50 Pa."
      },
      {
        "question": "Why do porters place a round piece of cloth on their heads when carrying heavy loads?",
        "options": [
          "To increase the area of contact and reduce pressure on the head",
          "To decrease the area of contact",
          "To increase the weight of the load",
          "To create electrostatic force"
        ],
        "correctIndex": 0,
        "explanation": "Increasing the contact area spreads the same force over a larger surface, reducing pressure (P = F/A)."
      },
      {
        "question": "Which of these is a non-contact force?",
        "options": [
          "Muscular force",
          "Friction",
          "Gravitational force",
          "Tension in a rope"
        ],
        "correctIndex": 2,
        "explanation": "Gravity acts on objects even without physical contact between them."
      },
      {
        "question": "Two boys push a heavy box in opposite directions with forces of 40 N and 25 N. What is the net force?",
        "options": [
          "65 N",
          "15 N in the direction of the 40 N force",
          "15 N in the direction of the 25 N force",
          "0 N"
        ],
        "correctIndex": 1,
        "explanation": "Opposite forces subtract: 40 N − 25 N = 15 N, acting along the stronger (40 N) force."
      },
      {
        "question": "How does water pressure inside a tank change as you go deeper?",
        "options": [
          "It decreases",
          "It stays the same",
          "It increases with depth",
          "It becomes zero at the bottom"
        ],
        "correctIndex": 2,
        "explanation": "The weight of the water column above increases with depth, so liquid pressure increases with depth."
      }
    ]
  },
  "c8-sci-10": {
    "notes": [
      {
        "heading": "1. Sound is produced by vibrations",
        "points": [
          "Sound is produced whenever an object vibrates (to-and-fro motion). In humans, sound is produced by the voice box (larynx) when vocal cords vibrate.",
          "Sound needs a material medium (solid, liquid, or gas) to travel; it cannot travel through a vacuum."
        ]
      },
      {
        "heading": "2. Amplitude, frequency, loudness & pitch",
        "points": [
          "Frequency is the number of oscillations per second, measured in Hertz (Hz). Higher frequency gives a higher pitch (shrillness).",
          "Amplitude is the maximum displacement of a vibration. Loudness is proportional to the square of amplitude and is measured in decibels (dB).",
          "Human audible range is roughly 20 Hz to 20,000 Hz."
        ]
      }
    ],
    "quiz": [
      {
        "question": "Sound cannot travel through which of the following?",
        "options": [
          "Iron rod",
          "Water",
          "Air",
          "Vacuum"
        ],
        "correctIndex": 3,
        "explanation": "Sound requires particles of a medium to carry vibrations; a vacuum has no particles."
      },
      {
        "question": "If a pendulum completes 40 oscillations in 4 seconds, what is its frequency?",
        "options": [
          "160 Hz",
          "10 Hz",
          "0.1 Hz",
          "44 Hz"
        ],
        "correctIndex": 1,
        "explanation": "Frequency = oscillations ÷ time = 40 ÷ 4 = 10 Hz."
      },
      {
        "question": "Which property of a sound wave determines its pitch (shrillness)?",
        "options": [
          "Amplitude",
          "Frequency",
          "Speed",
          "Medium"
        ],
        "correctIndex": 1,
        "explanation": "Higher frequency produces a higher-pitched (shriller) sound; amplitude controls loudness."
      },
      {
        "question": "What is the approximate audible range of frequencies for human ears?",
        "options": [
          "0 Hz to 20 Hz",
          "20 Hz to 20,000 Hz",
          "2,000 Hz to 200,000 Hz",
          "Above 20,000 Hz only"
        ],
        "correctIndex": 1,
        "explanation": "Humans can normally hear sounds between 20 Hz and 20,000 Hz (20 kHz)."
      },
      {
        "question": "If the amplitude of vibration is doubled, how does the loudness change?",
        "options": [
          "Doubles",
          "Becomes 4 times",
          "Becomes half",
          "Stays unchanged"
        ],
        "correctIndex": 1,
        "explanation": "Loudness is proportional to the square of amplitude (2² = 4 times)."
      }
    ]
  },
  "c8-math-01": {
    "notes": [
      {
        "heading": "1. What are rational numbers?",
        "points": [
          "Any number that can be written in the form p/q where p and q are integers and q ≠ 0 is a rational number.",
          "Closure property: rational numbers are closed under addition, subtraction, and multiplication. Division by zero is not defined."
        ]
      },
      {
        "heading": "2. Properties & identities",
        "points": [
          "Commutativity: a + b = b + a and a × b = b × a (does NOT hold for subtraction or division).",
          "Additive identity is 0 (a + 0 = a). Additive inverse of a/b is −a/b.",
          "Multiplicative identity is 1 (a × 1 = a). Multiplicative inverse (reciprocal) of a/b (a ≠ 0) is b/a.",
          "Distributivity: a(b + c) = ab + ac."
        ]
      }
    ],
    "quiz": [
      {
        "question": "What is the additive inverse of −7/9?",
        "options": [
          "−9/7",
          "7/9",
          "9/7",
          "0"
        ],
        "correctIndex": 1,
        "explanation": "−7/9 + 7/9 = 0, so 7/9 is the additive inverse."
      },
      {
        "question": "What is the multiplicative inverse (reciprocal) of −5/8?",
        "options": [
          "5/8",
          "8/5",
          "−8/5",
          "1"
        ],
        "correctIndex": 2,
        "explanation": "(−5/8) × (−8/5) = 1, so the reciprocal keeps the negative sign: −8/5."
      },
      {
        "question": "Which rational number does NOT have a reciprocal?",
        "options": [
          "1",
          "−1",
          "0",
          "1/2"
        ],
        "correctIndex": 2,
        "explanation": "1/0 is undefined, so 0 has no reciprocal."
      },
      {
        "question": "Which operation is NOT commutative for rational numbers?",
        "options": [
          "Addition",
          "Multiplication",
          "Subtraction",
          "None of these"
        ],
        "correctIndex": 2,
        "explanation": "In general, a − b ≠ b − a (for example, 3/4 − 1/4 ≠ 1/4 − 3/4)."
      },
      {
        "question": "Using distributivity, simplify (2/5) × (−3/7) + (2/5) × (10/7):",
        "options": [
          "2/5",
          "−2/5",
          "14/35",
          "Both 2/5 and 14/35"
        ],
        "correctIndex": 3,
        "explanation": "(2/5) × (−3/7 + 10/7) = (2/5) × (7/7) = 2/5 = 14/35."
      }
    ]
  },
  "c8-math-02": {
    "notes": [
      {
        "heading": "1. Linear equations in one variable",
        "points": [
          "An equation with highest power of the variable equal to 1 and only one variable (e.g., 2x − 3 = 7) is a linear equation in one variable.",
          "The equality sign means the Left Hand Side (LHS) equals the Right Hand Side (RHS). Whatever operation we do on one side must be done on the other."
        ]
      },
      {
        "heading": "2. Solving by transposing",
        "points": [
          "Move all terms with the variable to one side and constant terms to the other side, changing + to − (and vice versa) when crossing the = sign.",
          "Always substitute your answer back into the original equation to verify LHS = RHS."
        ]
      }
    ],
    "quiz": [
      {
        "question": "Solve for x: 2x − 3 = x + 2",
        "options": [
          "x = 1",
          "x = 5",
          "x = −1",
          "x = 3"
        ],
        "correctIndex": 1,
        "explanation": "2x − x = 2 + 3 ⇒ x = 5. Check: 2(5) − 3 = 7 and 5 + 2 = 7."
      },
      {
        "question": "If (x/3) + 1 = 7/15, find x:",
        "options": [
          "−8/5",
          "8/5",
          "−16/5",
          "22/5"
        ],
        "correctIndex": 0,
        "explanation": "x/3 = 7/15 − 1 = −8/15 ⇒ x = 3 × (−8/15) = −8/5."
      },
      {
        "question": "Sum of two numbers is 95. If one exceeds the other by 15, find the smaller number:",
        "options": [
          "40",
          "55",
          "35",
          "45"
        ],
        "correctIndex": 0,
        "explanation": "Let smaller = x, larger = x + 15. Then 2x + 15 = 95 ⇒ 2x = 80 ⇒ x = 40."
      },
      {
        "question": "The perimeter of a rectangular swimming pool is 154 m. Its length is 2 m more than twice its breadth. What is its breadth?",
        "options": [
          "25 m",
          "52 m",
          "24 m",
          "30 m"
        ],
        "correctIndex": 0,
        "explanation": "2(b + 2b + 2) = 154 ⇒ 3b + 2 = 77 ⇒ 3b = 75 ⇒ b = 25 m."
      },
      {
        "question": "Solve: 5t − 3 = 3t − 5",
        "options": [
          "t = 1",
          "t = −1",
          "t = 4",
          "t = −4"
        ],
        "correctIndex": 1,
        "explanation": "5t − 3t = −5 + 3 ⇒ 2t = −2 ⇒ t = −1."
      }
    ]
  },
  "c8-math-07": {
    "notes": [
      {
        "heading": "1. Percentages, discount, profit & loss",
        "points": [
          "Discount = Marked Price (MP) − Sale Price (SP). Discount % = (Discount ÷ MP) × 100.",
          "Profit % = (Profit ÷ Cost Price) × 100; Loss % = (Loss ÷ Cost Price) × 100.",
          "Sales Tax / GST is always calculated on the selling price after discount and added to the bill."
        ]
      },
      {
        "heading": "2. Compound interest",
        "points": [
          "When interest is compounded annually: A = P(1 + R/100)ⁿ, where P is principal, R is annual rate %, n is years.",
          "Compound Interest (CI) = Amount (A) − Principal (P)."
        ]
      }
    ],
    "quiz": [
      {
        "question": "An item marked at ₹840 is sold for ₹714. What is the discount percentage?",
        "options": [
          "12%",
          "15%",
          "18%",
          "20%"
        ],
        "correctIndex": 1,
        "explanation": "Discount = 840 − 714 = ₹126. Discount % = (126 ÷ 840) × 100 = 15%."
      },
      {
        "question": "A fan is bought for ₹1,200 and sold at 10% profit. What is the selling price?",
        "options": [
          "₹1,210",
          "₹1,300",
          "₹1,320",
          "₹1,080"
        ],
        "correctIndex": 2,
        "explanation": "10% of 1,200 = ₹120. Selling price = 1,200 + 120 = ₹1,320."
      },
      {
        "question": "Find the amount on ₹10,000 for 2 years at 10% per annum compounded annually:",
        "options": [
          "₹12,000",
          "₹12,100",
          "₹11,000",
          "₹12,200"
        ],
        "correctIndex": 1,
        "explanation": "A = 10000 × (1 + 10/100)² = 10000 × 1.21 = ₹12,100."
      },
      {
        "question": "A bill before 18% GST is ₹500. What is the final bill amount?",
        "options": [
          "₹518",
          "₹590",
          "₹410",
          "₹580"
        ],
        "correctIndex": 1,
        "explanation": "GST = 18% of 500 = ₹90. Final bill = 500 + 90 = ₹590."
      },
      {
        "question": "72% of 25 students are interested in mathematics. How many students are NOT interested?",
        "options": [
          "18",
          "7",
          "9",
          "12"
        ],
        "correctIndex": 1,
        "explanation": "28% of 25 = (28 × 25) ÷ 100 = 7 students."
      }
    ]
  },
  "c8-sst-01": {
    "notes": [
      {
        "heading": "1. How important are dates?",
        "points": [
          "History is about changes that occur over time — how things were in the past and how they changed.",
          "Instead of reducing history only to dates of kings and battles, modern historians look at livelihoods, cities, ideas, and everyday life."
        ]
      },
      {
        "heading": "2. Periodisation & colonial records",
        "points": [
          "In 1817, James Mill divided Indian history into Hindu, Muslim, and British periods — a flawed division that ignored religious diversity and social life.",
          "Historians today commonly divide history into Ancient, Medieval, and Modern periods.",
          "Official British records (preserved in archives and museums) tell us what officials thought, whereas diaries, newspapers, and autobiographies reveal what ordinary Indians experienced."
        ]
      }
    ],
    "quiz": [
      {
        "question": "Who wrote \"A History of British India\" in 1817 and divided Indian history into Hindu, Muslim, and British periods?",
        "options": [
          "Warren Hastings",
          "James Mill",
          "Lord Mountbatten",
          "James Rennel"
        ],
        "correctIndex": 1,
        "explanation": "Scottish economist and political philosopher James Mill published this three-volume work in 1817."
      },
      {
        "question": "Why did the British carry out detailed surveys in India (mapping, revenue, botanical, census)?",
        "options": [
          "They believed a country had to be properly known before it could be effectively administered",
          "Only to draw tourist maps",
          "To replace all railways",
          "To teach school children geography only"
        ],
        "correctIndex": 0,
        "explanation": "The British used surveys to measure revenue, resources, flora, fauna, and population for administrative control."
      },
      {
        "question": "What limitation do official British administrative records have as historical sources?",
        "options": [
          "They do not exist anymore",
          "They reflect what officials thought and wanted preserved, often missing ordinary people’s voices",
          "They were written only in Sanskrit",
          "They never mention taxes or laws"
        ],
        "correctIndex": 1,
        "explanation": "Official records show the colonial state’s perspective; diaries, travellers’ accounts, and newspapers fill in people’s lived experiences."
      },
      {
        "question": "Where were important British administrative documents preserved for reference?",
        "options": [
          "Record rooms and archives",
          "Post offices only",
          "Railway stations",
          "Port docks"
        ],
        "correctIndex": 0,
        "explanation": "Every administrative office had record rooms, and specialised archives and museums were built to preserve documents."
      },
      {
        "question": "How do Indian historians usually divide history instead of Mill’s religious labels?",
        "options": [
          "Ancient, Medieval, and Modern",
          "Summer, Monsoon, and Winter",
          "North, South, and East",
          "Urban and Rural"
        ],
        "correctIndex": 0,
        "explanation": "Historians generally classify Indian history into Ancient, Medieval, and Modern periods."
      }
    ]
  },
  "c8-sst-14": {
    "notes": [
      {
        "heading": "1. Why does a country need a Constitution?",
        "points": [
          "A Constitution lays out the ideals that form the basis of the kind of country citizens aspire to live in.",
          "It defines the nature of a country’s political system, prevents misuse of power by leaders, and protects minorities from tyranny of the majority."
        ]
      },
      {
        "heading": "2. Key features of the Indian Constitution",
        "points": [
          "Federalism: more than one level of government (Union, State, and Panchayati Raj).",
          "Parliamentary Form of Government: people directly elect representatives who are accountable to them.",
          "Separation of Powers: three organs — Legislature, Executive, and Judiciary — check and balance each other.",
          "Fundamental Rights (Right to Equality, Freedom, Against Exploitation, Freedom of Religion, Cultural & Educational Rights, Constitutional Remedies) and Secularism."
        ]
      }
    ],
    "quiz": [
      {
        "question": "Who was the Chairman of the Drafting Committee of the Indian Constitution?",
        "options": [
          "Dr. Rajendra Prasad",
          "Dr. B.R. Ambedkar",
          "Jawaharlal Nehru",
          "Sardar Vallabhbhai Patel"
        ],
        "correctIndex": 1,
        "explanation": "Dr. B.R. Ambedkar chaired the Drafting Committee of the Constituent Assembly."
      },
      {
        "question": "What does \"Federalism\" mean in the Indian Constitution?",
        "options": [
          "Only one central government makes every local decision",
          "Existence of more than one level of government in the country",
          "Rule by a monarch",
          "Absence of courts"
        ],
        "correctIndex": 1,
        "explanation": "India has Union, State, and local (Panchayati Raj / municipal) levels of government."
      },
      {
        "question": "Which organ of the state settles disputes and interprets laws independently?",
        "options": [
          "Legislature",
          "Executive",
          "Judiciary",
          "Election Commission"
        ],
        "correctIndex": 2,
        "explanation": "The Judiciary is the system of courts independent of the Legislature and Executive."
      },
      {
        "question": "Which Fundamental Right allows citizens to move the court if any of their Fundamental Rights are violated?",
        "options": [
          "Right to Constitutional Remedies",
          "Right to Property",
          "Right to Vote",
          "Directive Principles"
        ],
        "correctIndex": 0,
        "explanation": "Article 32 (Right to Constitutional Remedies) empowers citizens to approach courts to enforce Fundamental Rights."
      },
      {
        "question": "What makes India a secular state?",
        "options": [
          "The state officially promotes one religion",
          "The state does not officially promote any one religion as the state religion",
          "Religious festivals are banned",
          "Citizens cannot practice any religion"
        ],
        "correctIndex": 1,
        "explanation": "A secular state respects all religions equally and does not adopt any official state religion."
      }
    ]
  },
  "c9-sci-07": {
    "notes": [
      {
        "heading": "1. Distance, displacement, speed & velocity",
        "points": [
          "Distance is the total path length travelled (scalar); displacement is the shortest straight-line distance from start to finish with direction (vector).",
          "Speed = Distance ÷ Time; Velocity = Displacement ÷ Time. SI unit for both is m/s.",
          "Acceleration a = (v − u) / t measures rate of change of velocity (SI unit: m/s²)."
        ]
      },
      {
        "heading": "2. Three equations of uniform acceleration",
        "points": [
          "1) v = u + at",
          "2) s = ut + ½at²",
          "3) v² − u² = 2as"
        ]
      }
    ],
    "quiz": [
      {
        "question": "An athlete completes one round of a circular track of diameter 200 m in 40 s. What is the displacement at the end of 40 s?",
        "options": [
          "628 m",
          "200 m",
          "0 m",
          "400 m"
        ],
        "correctIndex": 2,
        "explanation": "After one full round, the athlete returns to the starting point, so net displacement is 0 m."
      },
      {
        "question": "A bus accelerates uniformly from 5 m/s to 25 m/s in 10 s. Find its acceleration.",
        "options": [
          "2 m/s²",
          "3 m/s²",
          "20 m/s²",
          "0.5 m/s²"
        ],
        "correctIndex": 0,
        "explanation": "a = (v − u)/t = (25 − 5)/10 = 2 m/s²."
      },
      {
        "question": "What does the slope of a velocity–time graph represent?",
        "options": [
          "Distance",
          "Acceleration",
          "Momentum",
          "Mass"
        ],
        "correctIndex": 1,
        "explanation": "Slope of a v–t graph is Δv/Δt, which is acceleration; the area under it gives displacement."
      },
      {
        "question": "Convert 36 km/h into m/s:",
        "options": [
          "10 m/s",
          "18 m/s",
          "3.6 m/s",
          "20 m/s"
        ],
        "correctIndex": 0,
        "explanation": "36 × (5/18) = 10 m/s."
      }
    ]
  },
  "c11-phy-02": {
    "notes": [
      {
        "heading": "1. Instantaneous velocity & acceleration",
        "points": [
          "Average velocity = Δx / Δt; instantaneous velocity v = dx/dt.",
          "Average acceleration = Δv / Δt; instantaneous acceleration a = dv/dt."
        ]
      },
      {
        "heading": "2. Kinematic equations & free fall",
        "points": [
          "For constant acceleration: v = v₀ + at, x = v₀t + ½at², v² = v₀² + 2ax.",
          "Under free fall near Earth, a = −g ≈ −9.8 m/s² (taking upward as positive)."
        ]
      }
    ],
    "quiz": [
      {
        "question": "A ball is thrown vertically upward at 19.6 m/s. How long does it take to reach maximum height? (g = 9.8 m/s²)",
        "options": [
          "1 s",
          "2 s",
          "4 s",
          "9.8 s"
        ],
        "correctIndex": 1,
        "explanation": "At top, v = 0. Using v = u − gt ⇒ 0 = 19.6 − 9.8t ⇒ t = 2 s."
      },
      {
        "question": "The area under an acceleration–time graph gives:",
        "options": [
          "Displacement",
          "Change in velocity",
          "Force",
          "Jerk"
        ],
        "correctIndex": 1,
        "explanation": "∫ a dt = Δv, the change in velocity."
      },
      {
        "question": "If position x(t) = 3t² + 2t, what is velocity at t = 2 s?",
        "options": [
          "12 m/s",
          "14 m/s",
          "16 m/s",
          "8 m/s"
        ],
        "correctIndex": 1,
        "explanation": "v(t) = dx/dt = 6t + 2. At t = 2 s, v = 6(2) + 2 = 14 m/s."
      }
    ]
  },
  "c12-phy-03": {
    "notes": [
      {
        "heading": "1. Ohm’s law, drift velocity & resistivity",
        "points": [
          "Current I = neAv_d, where v_d is drift velocity and n is free electron density.",
          "Resistance R = ρL/A; resistivity ρ depends on material and temperature, not dimensions."
        ]
      },
      {
        "heading": "2. Kirchhoff’s rules & Wheatstone bridge",
        "points": [
          "Junction rule (conservation of charge): sum of currents entering = sum leaving.",
          "Loop rule (conservation of energy): algebraic sum of potential changes around any closed loop is zero.",
          "Balanced Wheatstone bridge condition: R₁/R₂ = R₃/R₄."
        ]
      }
    ],
    "quiz": [
      {
        "question": "A wire of resistance R is stretched to double its length (volume constant). Its new resistance is:",
        "options": [
          "2R",
          "4R",
          "R/2",
          "R/4"
        ],
        "correctIndex": 1,
        "explanation": "L doubles and cross-sectional area A halves, so R' = ρ(2L)/(A/2) = 4R."
      },
      {
        "question": "Kirchhoff’s junction rule is a direct consequence of conservation of:",
        "options": [
          "Energy",
          "Momentum",
          "Charge",
          "Mass"
        ],
        "correctIndex": 2,
        "explanation": "Charge cannot accumulate at a junction in steady current, so I_in = I_out."
      },
      {
        "question": "In a balanced Wheatstone bridge with R₁ = 10 Ω, R₂ = 20 Ω, R₃ = 15 Ω, what is R₄?",
        "options": [
          "7.5 Ω",
          "30 Ω",
          "25 Ω",
          "40 Ω"
        ],
        "correctIndex": 1,
        "explanation": "R₁/R₂ = R₃/R₄ ⇒ 10/20 = 15/R₄ ⇒ R₄ = 30 Ω."
      }
    ]
  }
};

export const CLASS_SUBJECTS_BY_LEVEL: Record<ClassLevel, ClassSubject[]> = {
  8: [
    {
      "id": "science",
      "code": "sci",
      "name": "Science",
      "chapters": [
        {
          "id": "c8-sci-01",
          "number": 1,
          "title": "Crop Production and Management",
          "level": 8,
          "subjectId": "science",
          "subject": "Science",
          "youtubeId": "rsc6e_JEDY0",
          "youtubeTitle": "Crop Production and Management Full Chapter Class 8 Science | NCERT Science Class 8 Chapter 1",
          "pack": {
            "notes": [
              {
                "heading": "1. Kharif and Rabi crops",
                "points": [
                  "Plants of the same kind grown and cultivated at one place on a large scale are called crops.",
                  "Kharif crops are sown in the rainy season (June to September) — examples: paddy, maize, soyabean, groundnut, cotton.",
                  "Rabi crops are grown in the winter season (October to March) — examples: wheat, gram, pea, mustard, linseed."
                ]
              },
              {
                "heading": "2. Basic agricultural practices",
                "points": [
                  "Preparation of soil: loosening and turning the soil (tilling/ploughing) lets roots breathe easily and brings nutrient-rich soil to the top.",
                  "Sowing: selecting healthy seeds (healthy seeds sink in water while damaged hollow seeds float) and planting at proper depth and distance using a seed drill.",
                  "Adding manure and fertilisers: manure is an organic substance from decomposed plant/animal waste that improves soil texture and humus; fertilisers like urea and NPK are factory-made salts rich in specific nutrients."
                ]
              },
              {
                "heading": "3. Irrigation, weeding, harvesting & storage",
                "points": [
                  "Modern irrigation saves water: sprinkler system works well on uneven land; drip system delivers water drop by drop directly near the roots.",
                  "Weeds are undesirable plants removed manually with a khurpi or with weedicides like 2,4-D.",
                  "Harvested grains are dried thoroughly in sunlight before storage in jute bags, metallic bins, or silos to prevent fungal and insect attack."
                ]
              }
            ],
            "quiz": [
              {
                "question": "Which of these is a Kharif crop grown during the monsoon season?",
                "options": [
                  "Wheat",
                  "Paddy",
                  "Mustard",
                  "Gram"
                ],
                "correctIndex": 1,
                "explanation": "Paddy requires plenty of water and is sown in the rainy season (June–September), making it a Kharif crop."
              },
              {
                "question": "How can a farmer separate damaged, hollow seeds from healthy seeds using water?",
                "options": [
                  "Damaged seeds float on water while healthy seeds sink",
                  "Healthy seeds float while damaged seeds sink",
                  "All seeds dissolve in warm water",
                  "Damaged seeds turn green in water"
                ],
                "correctIndex": 0,
                "explanation": "Damaged seeds become hollow and lighter, so they float on water while heavier healthy seeds sink."
              },
              {
                "question": "Which irrigation method is best for watering fruit plants and gardens with minimal water waste?",
                "options": [
                  "Moat (pulley system)",
                  "Rahat",
                  "Drip system",
                  "Flood irrigation"
                ],
                "correctIndex": 2,
                "explanation": "A drip system supplies water drop by drop directly near the roots, avoiding evaporation and runoff waste."
              },
              {
                "question": "Why is crop rotation (e.g., growing legumes between wheat crops) helpful?",
                "options": [
                  "Legumes have Rhizobium bacteria that replenish nitrogen in the soil",
                  "Legumes remove all moisture from the field",
                  "It stops sunlight from reaching weeds",
                  "It eliminates the need for harvesting"
                ],
                "correctIndex": 0,
                "explanation": "Rhizobium bacteria in root nodules of leguminous plants fix atmospheric nitrogen into usable soil compounds."
              },
              {
                "question": "Why must freshly harvested grains be dried before storing them in silos?",
                "options": [
                  "To increase their weight",
                  "To prevent moisture-driven growth of fungi and bacteria",
                  "To change their colour",
                  "To make them sprout faster inside the silo"
                ],
                "correctIndex": 1,
                "explanation": "High moisture encourages microbes and insects that spoil stored grain and reduce germination."
              }
            ]
          }
        },
        {
          "id": "c8-sci-02",
          "number": 2,
          "title": "Microorganisms: Friend and Foe",
          "level": 8,
          "subjectId": "science",
          "subject": "Science",
          "youtubeId": "k3Q9L798tAk",
          "youtubeTitle": "Microorganisms - Friend and Foe Full Chapter Class 8 Science | NCERT Science Class 8 Chapter 2"
        },
        {
          "id": "c8-sci-03",
          "number": 3,
          "title": "Coal and Petroleum",
          "level": 8,
          "subjectId": "science",
          "subject": "Science",
          "youtubeId": "3WNOGPMIQdk",
          "youtubeTitle": "Coal and Petroleum Full Chapter Class 8 Science | NCERT Science Class 8 Chapter 5"
        },
        {
          "id": "c8-sci-04",
          "number": 4,
          "title": "Combustion and Flame",
          "level": 8,
          "subjectId": "science",
          "subject": "Science",
          "youtubeId": "t7aPtXw9dms",
          "youtubeTitle": "Combustion and Flames Full Chapter Class 8 Science | NCERT Science Class 8 Chapter 6"
        },
        {
          "id": "c8-sci-05",
          "number": 5,
          "title": "Conservation of Plants and Animals",
          "level": 8,
          "subjectId": "science",
          "subject": "Science",
          "youtubeId": "Cy8Dt6HeXIs",
          "youtubeTitle": "Conservation of Plants and Animals Full Chapter Class 8 Science | NCERT Science Class 8 Chapter 7"
        },
        {
          "id": "c8-sci-06",
          "number": 6,
          "title": "Reproduction in Animals",
          "level": 8,
          "subjectId": "science",
          "subject": "Science",
          "youtubeId": "wfpXdKW117s",
          "youtubeTitle": "Reproduction in Animals Full Chapter Class 8 Science | NCERT Science Class 8 Chapter 9"
        },
        {
          "id": "c8-sci-07",
          "number": 7,
          "title": "Reaching the Age of Adolescence",
          "level": 8,
          "subjectId": "science",
          "subject": "Science",
          "youtubeId": "8ly7CnSzKjk",
          "youtubeTitle": "Reaching the Age of Adolescence Full Chapter Class 8 Science | NCERT Science Class 8 Chapter 10"
        },
        {
          "id": "c8-sci-08",
          "number": 8,
          "title": "Force and Pressure",
          "level": 8,
          "subjectId": "science",
          "subject": "Science",
          "youtubeId": "ViGNcJlE1OI",
          "youtubeTitle": "Class 8 Science Chapter 6 | Pressure, Winds, Storms, & Cyclones l One Shot | New NCERT l NextToppers",
          "pack": {
            "notes": [
              {
                "heading": "1. Force: push or pull",
                "points": [
                  "A force arises due to an interaction between at least two objects. It can change the state of motion (speed or direction) or the shape of an object.",
                  "Forces applied in the same direction add up; forces in opposite directions subtract (net force = difference).",
                  "Contact forces include muscular force and friction; non-contact forces include magnetic, electrostatic, and gravitational forces."
                ]
              },
              {
                "heading": "2. Pressure = Force / Area",
                "points": [
                  "Pressure is the force acting perpendicularly on a unit area of a surface: Pressure = Force ÷ Area.",
                  "SI unit of pressure is Pascal (Pa), where 1 Pa = 1 N/m².",
                  "For the same force, a smaller contact area creates larger pressure (sharp knives cut easily; broad school-bag straps reduce pressure on shoulders)."
                ]
              },
              {
                "heading": "3. Fluid & atmospheric pressure",
                "points": [
                  "Liquids and gases exert pressure on the walls and bottom of their containers. Liquid pressure increases with depth.",
                  "Atmospheric pressure is the pressure exerted by the column of air above us. We are not crushed because internal pressure in our bodies balances it."
                ]
              }
            ],
            "quiz": [
              {
                "question": "A force of 100 N acts perpendicularly on an area of 2 m². What is the pressure?",
                "options": [
                  "200 Pa",
                  "50 Pa",
                  "102 Pa",
                  "0.02 Pa"
                ],
                "correctIndex": 1,
                "explanation": "Pressure = Force ÷ Area = 100 N ÷ 2 m² = 50 Pa."
              },
              {
                "question": "Why do porters place a round piece of cloth on their heads when carrying heavy loads?",
                "options": [
                  "To increase the area of contact and reduce pressure on the head",
                  "To decrease the area of contact",
                  "To increase the weight of the load",
                  "To create electrostatic force"
                ],
                "correctIndex": 0,
                "explanation": "Increasing the contact area spreads the same force over a larger surface, reducing pressure (P = F/A)."
              },
              {
                "question": "Which of these is a non-contact force?",
                "options": [
                  "Muscular force",
                  "Friction",
                  "Gravitational force",
                  "Tension in a rope"
                ],
                "correctIndex": 2,
                "explanation": "Gravity acts on objects even without physical contact between them."
              },
              {
                "question": "Two boys push a heavy box in opposite directions with forces of 40 N and 25 N. What is the net force?",
                "options": [
                  "65 N",
                  "15 N in the direction of the 40 N force",
                  "15 N in the direction of the 25 N force",
                  "0 N"
                ],
                "correctIndex": 1,
                "explanation": "Opposite forces subtract: 40 N − 25 N = 15 N, acting along the stronger (40 N) force."
              },
              {
                "question": "How does water pressure inside a tank change as you go deeper?",
                "options": [
                  "It decreases",
                  "It stays the same",
                  "It increases with depth",
                  "It becomes zero at the bottom"
                ],
                "correctIndex": 2,
                "explanation": "The weight of the water column above increases with depth, so liquid pressure increases with depth."
              }
            ]
          }
        },
        {
          "id": "c8-sci-09",
          "number": 9,
          "title": "Friction",
          "level": 8,
          "subjectId": "science",
          "subject": "Science",
          "youtubeId": "v80neRqgK3o",
          "youtubeTitle": "Friction Full Chapter Class 8 Science | NCERT Science Class 8 Chapter 12"
        },
        {
          "id": "c8-sci-10",
          "number": 10,
          "title": "Sound",
          "level": 8,
          "subjectId": "science",
          "subject": "Science",
          "youtubeId": "eCTnAyc9m3k",
          "youtubeTitle": "Sound in One Shot | Physics - Class 8th | Umang | Physics Wallah",
          "pack": {
            "notes": [
              {
                "heading": "1. Sound is produced by vibrations",
                "points": [
                  "Sound is produced whenever an object vibrates (to-and-fro motion). In humans, sound is produced by the voice box (larynx) when vocal cords vibrate.",
                  "Sound needs a material medium (solid, liquid, or gas) to travel; it cannot travel through a vacuum."
                ]
              },
              {
                "heading": "2. Amplitude, frequency, loudness & pitch",
                "points": [
                  "Frequency is the number of oscillations per second, measured in Hertz (Hz). Higher frequency gives a higher pitch (shrillness).",
                  "Amplitude is the maximum displacement of a vibration. Loudness is proportional to the square of amplitude and is measured in decibels (dB).",
                  "Human audible range is roughly 20 Hz to 20,000 Hz."
                ]
              }
            ],
            "quiz": [
              {
                "question": "Sound cannot travel through which of the following?",
                "options": [
                  "Iron rod",
                  "Water",
                  "Air",
                  "Vacuum"
                ],
                "correctIndex": 3,
                "explanation": "Sound requires particles of a medium to carry vibrations; a vacuum has no particles."
              },
              {
                "question": "If a pendulum completes 40 oscillations in 4 seconds, what is its frequency?",
                "options": [
                  "160 Hz",
                  "10 Hz",
                  "0.1 Hz",
                  "44 Hz"
                ],
                "correctIndex": 1,
                "explanation": "Frequency = oscillations ÷ time = 40 ÷ 4 = 10 Hz."
              },
              {
                "question": "Which property of a sound wave determines its pitch (shrillness)?",
                "options": [
                  "Amplitude",
                  "Frequency",
                  "Speed",
                  "Medium"
                ],
                "correctIndex": 1,
                "explanation": "Higher frequency produces a higher-pitched (shriller) sound; amplitude controls loudness."
              },
              {
                "question": "What is the approximate audible range of frequencies for human ears?",
                "options": [
                  "0 Hz to 20 Hz",
                  "20 Hz to 20,000 Hz",
                  "2,000 Hz to 200,000 Hz",
                  "Above 20,000 Hz only"
                ],
                "correctIndex": 1,
                "explanation": "Humans can normally hear sounds between 20 Hz and 20,000 Hz (20 kHz)."
              },
              {
                "question": "If the amplitude of vibration is doubled, how does the loudness change?",
                "options": [
                  "Doubles",
                  "Becomes 4 times",
                  "Becomes half",
                  "Stays unchanged"
                ],
                "correctIndex": 1,
                "explanation": "Loudness is proportional to the square of amplitude (2² = 4 times)."
              }
            ]
          }
        },
        {
          "id": "c8-sci-11",
          "number": 11,
          "title": "Chemical Effects of Electric Current",
          "level": 8,
          "subjectId": "science",
          "subject": "Science",
          "youtubeId": "nZgtZ9qLWCw",
          "youtubeTitle": "Class 8 Science l Chapter 4 l Electricity, Magnetism & Heating Effect | One Shot | New NCERT"
        },
        {
          "id": "c8-sci-12",
          "number": 12,
          "title": "Some Natural Phenomena",
          "level": 8,
          "subjectId": "science",
          "subject": "Science",
          "youtubeId": "Yf4U0Nr8Ym4",
          "youtubeTitle": "Some Natural Phenomenon Full Chapter Class 8 Science | NCERT Science Class 8 Chapter 15"
        },
        {
          "id": "c8-sci-13",
          "number": 13,
          "title": "Light",
          "level": 8,
          "subjectId": "science",
          "subject": "Science",
          "youtubeId": "lv00PCHa_HE",
          "youtubeTitle": "Class 8 Science Chapter 10 | Light – Mirrors and Lenses | One Shot l  CBSE New NCERT"
        }
      ]
    },
    {
      "id": "mathematics",
      "code": "math",
      "name": "Mathematics",
      "chapters": [
        {
          "id": "c8-math-01",
          "number": 1,
          "title": "Rational Numbers",
          "level": 8,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "HFvLt6EZb0o",
          "youtubeTitle": "Class 8 Maths Chapter 3 | A Story of Numbers | Full Chapter One Shot | New NCERT l NextToppers",
          "pack": {
            "notes": [
              {
                "heading": "1. What are rational numbers?",
                "points": [
                  "Any number that can be written in the form p/q where p and q are integers and q ≠ 0 is a rational number.",
                  "Closure property: rational numbers are closed under addition, subtraction, and multiplication. Division by zero is not defined."
                ]
              },
              {
                "heading": "2. Properties & identities",
                "points": [
                  "Commutativity: a + b = b + a and a × b = b × a (does NOT hold for subtraction or division).",
                  "Additive identity is 0 (a + 0 = a). Additive inverse of a/b is −a/b.",
                  "Multiplicative identity is 1 (a × 1 = a). Multiplicative inverse (reciprocal) of a/b (a ≠ 0) is b/a.",
                  "Distributivity: a(b + c) = ab + ac."
                ]
              }
            ],
            "quiz": [
              {
                "question": "What is the additive inverse of −7/9?",
                "options": [
                  "−9/7",
                  "7/9",
                  "9/7",
                  "0"
                ],
                "correctIndex": 1,
                "explanation": "−7/9 + 7/9 = 0, so 7/9 is the additive inverse."
              },
              {
                "question": "What is the multiplicative inverse (reciprocal) of −5/8?",
                "options": [
                  "5/8",
                  "8/5",
                  "−8/5",
                  "1"
                ],
                "correctIndex": 2,
                "explanation": "(−5/8) × (−8/5) = 1, so the reciprocal keeps the negative sign: −8/5."
              },
              {
                "question": "Which rational number does NOT have a reciprocal?",
                "options": [
                  "1",
                  "−1",
                  "0",
                  "1/2"
                ],
                "correctIndex": 2,
                "explanation": "1/0 is undefined, so 0 has no reciprocal."
              },
              {
                "question": "Which operation is NOT commutative for rational numbers?",
                "options": [
                  "Addition",
                  "Multiplication",
                  "Subtraction",
                  "None of these"
                ],
                "correctIndex": 2,
                "explanation": "In general, a − b ≠ b − a (for example, 3/4 − 1/4 ≠ 1/4 − 3/4)."
              },
              {
                "question": "Using distributivity, simplify (2/5) × (−3/7) + (2/5) × (10/7):",
                "options": [
                  "2/5",
                  "−2/5",
                  "14/35",
                  "Both 2/5 and 14/35"
                ],
                "correctIndex": 3,
                "explanation": "(2/5) × (−3/7 + 10/7) = (2/5) × (7/7) = 2/5 = 14/35."
              }
            ]
          }
        },
        {
          "id": "c8-math-02",
          "number": 2,
          "title": "Linear Equations in One Variable",
          "level": 8,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "FdS7KIVfks0",
          "youtubeTitle": "Linear Equations in One Variable in One Shot | Maths - Class 8th | Umang | Physics Wallah",
          "pack": {
            "notes": [
              {
                "heading": "1. Linear equations in one variable",
                "points": [
                  "An equation with highest power of the variable equal to 1 and only one variable (e.g., 2x − 3 = 7) is a linear equation in one variable.",
                  "The equality sign means the Left Hand Side (LHS) equals the Right Hand Side (RHS). Whatever operation we do on one side must be done on the other."
                ]
              },
              {
                "heading": "2. Solving by transposing",
                "points": [
                  "Move all terms with the variable to one side and constant terms to the other side, changing + to − (and vice versa) when crossing the = sign.",
                  "Always substitute your answer back into the original equation to verify LHS = RHS."
                ]
              }
            ],
            "quiz": [
              {
                "question": "Solve for x: 2x − 3 = x + 2",
                "options": [
                  "x = 1",
                  "x = 5",
                  "x = −1",
                  "x = 3"
                ],
                "correctIndex": 1,
                "explanation": "2x − x = 2 + 3 ⇒ x = 5. Check: 2(5) − 3 = 7 and 5 + 2 = 7."
              },
              {
                "question": "If (x/3) + 1 = 7/15, find x:",
                "options": [
                  "−8/5",
                  "8/5",
                  "−16/5",
                  "22/5"
                ],
                "correctIndex": 0,
                "explanation": "x/3 = 7/15 − 1 = −8/15 ⇒ x = 3 × (−8/15) = −8/5."
              },
              {
                "question": "Sum of two numbers is 95. If one exceeds the other by 15, find the smaller number:",
                "options": [
                  "40",
                  "55",
                  "35",
                  "45"
                ],
                "correctIndex": 0,
                "explanation": "Let smaller = x, larger = x + 15. Then 2x + 15 = 95 ⇒ 2x = 80 ⇒ x = 40."
              },
              {
                "question": "The perimeter of a rectangular swimming pool is 154 m. Its length is 2 m more than twice its breadth. What is its breadth?",
                "options": [
                  "25 m",
                  "52 m",
                  "24 m",
                  "30 m"
                ],
                "correctIndex": 0,
                "explanation": "2(b + 2b + 2) = 154 ⇒ 3b + 2 = 77 ⇒ 3b = 75 ⇒ b = 25 m."
              },
              {
                "question": "Solve: 5t − 3 = 3t − 5",
                "options": [
                  "t = 1",
                  "t = −1",
                  "t = 4",
                  "t = −4"
                ],
                "correctIndex": 1,
                "explanation": "5t − 3t = −5 + 3 ⇒ 2t = −2 ⇒ t = −1."
              }
            ]
          }
        },
        {
          "id": "c8-math-03",
          "number": 3,
          "title": "Understanding Quadrilaterals",
          "level": 8,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "BIjekKoY9qA",
          "youtubeTitle": "Class 8 Maths Chapter 4 – Quadrilaterals | One Shot | New NCERT l Next Toppers"
        },
        {
          "id": "c8-math-04",
          "number": 4,
          "title": "Data Handling",
          "level": 8,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "01nxKH9PNIs",
          "youtubeTitle": "Data Handling in One Shot  | Maths - Class 8th | Umang | Physics Wallah"
        },
        {
          "id": "c8-math-05",
          "number": 5,
          "title": "Squares and Square Roots",
          "level": 8,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "jsz4Sa_2C_g",
          "youtubeTitle": "Class 8 Maths Chapter 1 | A Square and a Cube | One Shot l New NCERTl Next Toppers"
        },
        {
          "id": "c8-math-06",
          "number": 6,
          "title": "Cubes and Cube Roots",
          "level": 8,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "jsz4Sa_2C_g",
          "youtubeTitle": "Class 8 Maths Chapter 1 | A Square and a Cube | One Shot l New NCERTl Next Toppers"
        },
        {
          "id": "c8-math-07",
          "number": 7,
          "title": "Comparing Quantities",
          "level": 8,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "7I7Z_ddhUhE",
          "youtubeTitle": "Comparing Quantities in One Shot (Part 1) | Maths - Class 8th | Umang | Physics Wallah",
          "pack": {
            "notes": [
              {
                "heading": "1. Percentages, discount, profit & loss",
                "points": [
                  "Discount = Marked Price (MP) − Sale Price (SP). Discount % = (Discount ÷ MP) × 100.",
                  "Profit % = (Profit ÷ Cost Price) × 100; Loss % = (Loss ÷ Cost Price) × 100.",
                  "Sales Tax / GST is always calculated on the selling price after discount and added to the bill."
                ]
              },
              {
                "heading": "2. Compound interest",
                "points": [
                  "When interest is compounded annually: A = P(1 + R/100)ⁿ, where P is principal, R is annual rate %, n is years.",
                  "Compound Interest (CI) = Amount (A) − Principal (P)."
                ]
              }
            ],
            "quiz": [
              {
                "question": "An item marked at ₹840 is sold for ₹714. What is the discount percentage?",
                "options": [
                  "12%",
                  "15%",
                  "18%",
                  "20%"
                ],
                "correctIndex": 1,
                "explanation": "Discount = 840 − 714 = ₹126. Discount % = (126 ÷ 840) × 100 = 15%."
              },
              {
                "question": "A fan is bought for ₹1,200 and sold at 10% profit. What is the selling price?",
                "options": [
                  "₹1,210",
                  "₹1,300",
                  "₹1,320",
                  "₹1,080"
                ],
                "correctIndex": 2,
                "explanation": "10% of 1,200 = ₹120. Selling price = 1,200 + 120 = ₹1,320."
              },
              {
                "question": "Find the amount on ₹10,000 for 2 years at 10% per annum compounded annually:",
                "options": [
                  "₹12,000",
                  "₹12,100",
                  "₹11,000",
                  "₹12,200"
                ],
                "correctIndex": 1,
                "explanation": "A = 10000 × (1 + 10/100)² = 10000 × 1.21 = ₹12,100."
              },
              {
                "question": "A bill before 18% GST is ₹500. What is the final bill amount?",
                "options": [
                  "₹518",
                  "₹590",
                  "₹410",
                  "₹580"
                ],
                "correctIndex": 1,
                "explanation": "GST = 18% of 500 = ₹90. Final bill = 500 + 90 = ₹590."
              },
              {
                "question": "72% of 25 students are interested in mathematics. How many students are NOT interested?",
                "options": [
                  "18",
                  "7",
                  "9",
                  "12"
                ],
                "correctIndex": 1,
                "explanation": "28% of 25 = (28 × 25) ÷ 100 = 7 students."
              }
            ]
          }
        },
        {
          "id": "c8-math-08",
          "number": 8,
          "title": "Algebraic Expressions and Identities",
          "level": 8,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "GQqQPY2wEQA",
          "youtubeTitle": "Algebraic Expression and Identities | Maths - Class 8th | Umang | Physics Wallah"
        },
        {
          "id": "c8-math-09",
          "number": 9,
          "title": "Mensuration",
          "level": 8,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "YpP6XEV0B34",
          "youtubeTitle": "Mensuration in One Shot (Part 1) | Maths - Class 8th | Umang | Physics Wallah"
        },
        {
          "id": "c8-math-10",
          "number": 10,
          "title": "Exponents and Powers",
          "level": 8,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "nfC8ihzSG58",
          "youtubeTitle": "Exponents and Powers in One Shot | Maths - Class 8th | Umang | Physics Wallah"
        },
        {
          "id": "c8-math-11",
          "number": 11,
          "title": "Direct and Inverse Proportions",
          "level": 8,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "oCx6f3wNP1w",
          "youtubeTitle": "Direct and Inverse Proportions in One Shot | Maths - Class 8th | Umang | Physics Wallah"
        },
        {
          "id": "c8-math-12",
          "number": 12,
          "title": "Factorisation",
          "level": 8,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "tX53XTvKheA",
          "youtubeTitle": "Factorisation Class 8 One Shot || Maths || Priyanshu Sir"
        },
        {
          "id": "c8-math-13",
          "number": 13,
          "title": "Introduction to Graphs",
          "level": 8,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "VdL-5VNDFpI",
          "youtubeTitle": "Introduction to Graphs Class 8 One Shot || Maths || Priyanshu Sir"
        }
      ]
    },
    {
      "id": "social-science",
      "code": "sst",
      "name": "Social Science",
      "chapters": [
        {
          "id": "c8-sst-01",
          "number": 1,
          "title": "How, When and Where",
          "level": 8,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "DcNTEVNItAo",
          "youtubeTitle": "How, When and Where? in One Shot | History - Class 8th | Umang | Physics Wallah",
          "pack": {
            "notes": [
              {
                "heading": "1. How important are dates?",
                "points": [
                  "History is about changes that occur over time — how things were in the past and how they changed.",
                  "Instead of reducing history only to dates of kings and battles, modern historians look at livelihoods, cities, ideas, and everyday life."
                ]
              },
              {
                "heading": "2. Periodisation & colonial records",
                "points": [
                  "In 1817, James Mill divided Indian history into Hindu, Muslim, and British periods — a flawed division that ignored religious diversity and social life.",
                  "Historians today commonly divide history into Ancient, Medieval, and Modern periods.",
                  "Official British records (preserved in archives and museums) tell us what officials thought, whereas diaries, newspapers, and autobiographies reveal what ordinary Indians experienced."
                ]
              }
            ],
            "quiz": [
              {
                "question": "Who wrote \"A History of British India\" in 1817 and divided Indian history into Hindu, Muslim, and British periods?",
                "options": [
                  "Warren Hastings",
                  "James Mill",
                  "Lord Mountbatten",
                  "James Rennel"
                ],
                "correctIndex": 1,
                "explanation": "Scottish economist and political philosopher James Mill published this three-volume work in 1817."
              },
              {
                "question": "Why did the British carry out detailed surveys in India (mapping, revenue, botanical, census)?",
                "options": [
                  "They believed a country had to be properly known before it could be effectively administered",
                  "Only to draw tourist maps",
                  "To replace all railways",
                  "To teach school children geography only"
                ],
                "correctIndex": 0,
                "explanation": "The British used surveys to measure revenue, resources, flora, fauna, and population for administrative control."
              },
              {
                "question": "What limitation do official British administrative records have as historical sources?",
                "options": [
                  "They do not exist anymore",
                  "They reflect what officials thought and wanted preserved, often missing ordinary people’s voices",
                  "They were written only in Sanskrit",
                  "They never mention taxes or laws"
                ],
                "correctIndex": 1,
                "explanation": "Official records show the colonial state’s perspective; diaries, travellers’ accounts, and newspapers fill in people’s lived experiences."
              },
              {
                "question": "Where were important British administrative documents preserved for reference?",
                "options": [
                  "Record rooms and archives",
                  "Post offices only",
                  "Railway stations",
                  "Port docks"
                ],
                "correctIndex": 0,
                "explanation": "Every administrative office had record rooms, and specialised archives and museums were built to preserve documents."
              },
              {
                "question": "How do Indian historians usually divide history instead of Mill’s religious labels?",
                "options": [
                  "Ancient, Medieval, and Modern",
                  "Summer, Monsoon, and Winter",
                  "North, South, and East",
                  "Urban and Rural"
                ],
                "correctIndex": 0,
                "explanation": "Historians generally classify Indian history into Ancient, Medieval, and Modern periods."
              }
            ]
          }
        },
        {
          "id": "c8-sst-02",
          "number": 2,
          "title": "From Trade to Territory",
          "level": 8,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "sXg02QhAMQQ",
          "youtubeTitle": "From Trade to Territory - Full Chapter Explanation & NCERT Solutions | Class 8 History Chapter 2"
        },
        {
          "id": "c8-sst-03",
          "number": 3,
          "title": "Ruling the Countryside",
          "level": 8,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "nBaIS8laQU4",
          "youtubeTitle": "Ruling the Countryside - Full Chapter Explanation Solutions | Class 8 History Chapter 3"
        },
        {
          "id": "c8-sst-04",
          "number": 4,
          "title": "Tribals, Dikus and the Vision of a Golden Age",
          "level": 8,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "_ZyW2jaKsX4",
          "youtubeTitle": "Tribals, Dikus and the Vision of a Golden Age - Full Chapter Explanation | Class 8 History Chapter 4"
        },
        {
          "id": "c8-sst-05",
          "number": 5,
          "title": "When People Rebel",
          "level": 8,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "vsBdAjbs8bc",
          "youtubeTitle": "When People Rebel 1857 and After - Full Chapter Explanation Solutions | Class 8 History Chapter 5"
        },
        {
          "id": "c8-sst-06",
          "number": 6,
          "title": "Civilising the Native, Educating the Nation",
          "level": 8,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "dE08cCJ39nE",
          "youtubeTitle": "Civilising the Native Educating the Nation - Full Chapter Explanation | Class 8 History Chapter 7"
        },
        {
          "id": "c8-sst-07",
          "number": 7,
          "title": "Women, Caste and Reform",
          "level": 8,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "BiDUCx4zraw",
          "youtubeTitle": "Women, Caste and Reform - Full Chapter Explanation Solutions | Class 8 History Chapter 8"
        },
        {
          "id": "c8-sst-08",
          "number": 8,
          "title": "The Making of the National Movement: 1870s–1947",
          "level": 8,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "49h0blQM0oE",
          "youtubeTitle": "The Making of the National Movement 1870s- 1947-  Full Chapter Explanation | Class 8 History Ch 9"
        },
        {
          "id": "c8-sst-09",
          "number": 9,
          "title": "Resources",
          "level": 8,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "SmxYv_aFkq0",
          "youtubeTitle": "Class 8 l SST Chapter 1 | Natural Resources and Their Use | One Shot l New NCERTl"
        },
        {
          "id": "c8-sst-10",
          "number": 10,
          "title": "Land, Soil, Water, Natural Vegetation and Wildlife Resources",
          "level": 8,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "SNsLP1rbBHk",
          "youtubeTitle": "Land, Soil, Water, Natural Vegetation and Wildlife Resources - Full Chapter | Class 8 Geography Ch 2"
        },
        {
          "id": "c8-sst-11",
          "number": 11,
          "title": "Agriculture",
          "level": 8,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "aug2O_P0fLs",
          "youtubeTitle": "Class 8 Geography Chapter 3 - Agriculture | Class 8 Geography | Agriculture"
        },
        {
          "id": "c8-sst-12",
          "number": 12,
          "title": "Industries",
          "level": 8,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "w8Qq36E_4NA",
          "youtubeTitle": "Industries -  Full Chapter Explanation and NCERT Solutions | CBSE Class 8 Geography Chapter 5"
        },
        {
          "id": "c8-sst-13",
          "number": 13,
          "title": "Human Resources",
          "level": 8,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "SmxYv_aFkq0",
          "youtubeTitle": "Class 8 l SST Chapter 1 | Natural Resources and Their Use | One Shot l New NCERTl"
        },
        {
          "id": "c8-sst-14",
          "number": 14,
          "title": "The Indian Constitution",
          "level": 8,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "wgzUJJ4_YMQ",
          "youtubeTitle": "Class 8 The Indian Constitution Full Chapter 1 - in Hindi | Class 8 Civics Chapter 1",
          "pack": {
            "notes": [
              {
                "heading": "1. Why does a country need a Constitution?",
                "points": [
                  "A Constitution lays out the ideals that form the basis of the kind of country citizens aspire to live in.",
                  "It defines the nature of a country’s political system, prevents misuse of power by leaders, and protects minorities from tyranny of the majority."
                ]
              },
              {
                "heading": "2. Key features of the Indian Constitution",
                "points": [
                  "Federalism: more than one level of government (Union, State, and Panchayati Raj).",
                  "Parliamentary Form of Government: people directly elect representatives who are accountable to them.",
                  "Separation of Powers: three organs — Legislature, Executive, and Judiciary — check and balance each other.",
                  "Fundamental Rights (Right to Equality, Freedom, Against Exploitation, Freedom of Religion, Cultural & Educational Rights, Constitutional Remedies) and Secularism."
                ]
              }
            ],
            "quiz": [
              {
                "question": "Who was the Chairman of the Drafting Committee of the Indian Constitution?",
                "options": [
                  "Dr. Rajendra Prasad",
                  "Dr. B.R. Ambedkar",
                  "Jawaharlal Nehru",
                  "Sardar Vallabhbhai Patel"
                ],
                "correctIndex": 1,
                "explanation": "Dr. B.R. Ambedkar chaired the Drafting Committee of the Constituent Assembly."
              },
              {
                "question": "What does \"Federalism\" mean in the Indian Constitution?",
                "options": [
                  "Only one central government makes every local decision",
                  "Existence of more than one level of government in the country",
                  "Rule by a monarch",
                  "Absence of courts"
                ],
                "correctIndex": 1,
                "explanation": "India has Union, State, and local (Panchayati Raj / municipal) levels of government."
              },
              {
                "question": "Which organ of the state settles disputes and interprets laws independently?",
                "options": [
                  "Legislature",
                  "Executive",
                  "Judiciary",
                  "Election Commission"
                ],
                "correctIndex": 2,
                "explanation": "The Judiciary is the system of courts independent of the Legislature and Executive."
              },
              {
                "question": "Which Fundamental Right allows citizens to move the court if any of their Fundamental Rights are violated?",
                "options": [
                  "Right to Constitutional Remedies",
                  "Right to Property",
                  "Right to Vote",
                  "Directive Principles"
                ],
                "correctIndex": 0,
                "explanation": "Article 32 (Right to Constitutional Remedies) empowers citizens to approach courts to enforce Fundamental Rights."
              },
              {
                "question": "What makes India a secular state?",
                "options": [
                  "The state officially promotes one religion",
                  "The state does not officially promote any one religion as the state religion",
                  "Religious festivals are banned",
                  "Citizens cannot practice any religion"
                ],
                "correctIndex": 1,
                "explanation": "A secular state respects all religions equally and does not adopt any official state religion."
              }
            ]
          }
        },
        {
          "id": "c8-sst-15",
          "number": 15,
          "title": "Understanding Secularism",
          "level": 8,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "ko4h8NYhETU",
          "youtubeTitle": "Understanding Secularism Full Chapter Class 8 Civics | CBSE Class 8 Civics Chapter 2"
        },
        {
          "id": "c8-sst-16",
          "number": 16,
          "title": "Parliament and the Making of Laws",
          "level": 8,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "VNbje_bQEsw",
          "youtubeTitle": "Class 8 Civics Chapter 3 - Parliament and the Making of Laws | Class 8 civics | class 8 parliament"
        },
        {
          "id": "c8-sst-17",
          "number": 17,
          "title": "Judiciary",
          "level": 8,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "_WeoSgJZhXI",
          "youtubeTitle": "Judiciary Full Chapter Class 8 Civics | CBSE Class 8 Civics Chapter 5"
        },
        {
          "id": "c8-sst-18",
          "number": 18,
          "title": "Understanding Marginalisation",
          "level": 8,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "tVl2XyjnI0U",
          "youtubeTitle": "Understanding Marginalisation Full Chapter Class 8 Civics | CBSE Class 8 Civics Chapter 7"
        },
        {
          "id": "c8-sst-19",
          "number": 19,
          "title": "Confronting Marginalisation",
          "level": 8,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "tVl2XyjnI0U",
          "youtubeTitle": "Understanding Marginalisation Full Chapter Class 8 Civics | CBSE Class 8 Civics Chapter 7"
        },
        {
          "id": "c8-sst-20",
          "number": 20,
          "title": "Public Facilities",
          "level": 8,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "nfRwQlOAEEQ",
          "youtubeTitle": "Public Facilities Full Chapter Class 8 Civics | CBSE Class 8 Civics Chapter 9"
        },
        {
          "id": "c8-sst-21",
          "number": 21,
          "title": "Law and Social Justice",
          "level": 8,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "g8crv8fpjqI",
          "youtubeTitle": "Law and Social Justice Full Chapter Class 8 Civics | CBSE Class 8 Civics Chapter 10"
        }
      ]
    }
  ],
  9: [
    {
      "id": "science",
      "code": "sci",
      "name": "Science",
      "chapters": [
        {
          "id": "c9-sci-01",
          "number": 1,
          "title": "Matter in Our Surroundings",
          "level": 9,
          "subjectId": "science",
          "subject": "Science",
          "youtubeId": "bmzDsWMSCTk",
          "youtubeTitle": "Matter in Our Surroundings Complete Chapter🔥| CLASS 9th Science| NCERT covered| Prashant Kirad"
        },
        {
          "id": "c9-sci-02",
          "number": 2,
          "title": "Is Matter Around Us Pure?",
          "level": 9,
          "subjectId": "science",
          "subject": "Science",
          "youtubeId": "fDTLrhcIWx0",
          "youtubeTitle": "Is Matter Around us Pure 🔥| CLASS 9th Science| NCERT covered | Prashant Kirad"
        },
        {
          "id": "c9-sci-03",
          "number": 3,
          "title": "Atoms and Molecules",
          "level": 9,
          "subjectId": "science",
          "subject": "Science",
          "youtubeId": "Jy2bLuZU8ps",
          "youtubeTitle": "Atoms and Molecules Complete Chapter🔥| CLASS 9th Science | NCERT covered | Prashant Kirad"
        },
        {
          "id": "c9-sci-04",
          "number": 4,
          "title": "Structure of the Atom",
          "level": 9,
          "subjectId": "science",
          "subject": "Science",
          "youtubeId": "Jy2bLuZU8ps",
          "youtubeTitle": "Atoms and Molecules Complete Chapter🔥| CLASS 9th Science | NCERT covered | Prashant Kirad"
        },
        {
          "id": "c9-sci-05",
          "number": 5,
          "title": "The Fundamental Unit of Life",
          "level": 9,
          "subjectId": "science",
          "subject": "Science",
          "youtubeId": "GGNN3cl57DQ",
          "youtubeTitle": "THE FUNDAMENTAL UNIT OF LIFE in 1 Shot | FULL Chapter Coverage (THEORY+PYQs) | Class-9th Biology"
        },
        {
          "id": "c9-sci-06",
          "number": 6,
          "title": "Tissues",
          "level": 9,
          "subjectId": "science",
          "subject": "Science",
          "youtubeId": "RJsLw5cmbP8",
          "youtubeTitle": "Tissues Complete Chapter🔥| Class 9 Science | New NCERT Covered | Prashant Kirad"
        },
        {
          "id": "c9-sci-07",
          "number": 7,
          "title": "Motion",
          "level": 9,
          "subjectId": "science",
          "subject": "Science",
          "youtubeId": "MKycFW1uAzU",
          "youtubeTitle": "Describing Motion Around Us in 25 Minutes🔥| Class 9th | Rapid Revision | Prashant Kirad",
          "pack": {
            "notes": [
              {
                "heading": "1. Distance, displacement, speed & velocity",
                "points": [
                  "Distance is the total path length travelled (scalar); displacement is the shortest straight-line distance from start to finish with direction (vector).",
                  "Speed = Distance ÷ Time; Velocity = Displacement ÷ Time. SI unit for both is m/s.",
                  "Acceleration a = (v − u) / t measures rate of change of velocity (SI unit: m/s²)."
                ]
              },
              {
                "heading": "2. Three equations of uniform acceleration",
                "points": [
                  "1) v = u + at",
                  "2) s = ut + ½at²",
                  "3) v² − u² = 2as"
                ]
              }
            ],
            "quiz": [
              {
                "question": "An athlete completes one round of a circular track of diameter 200 m in 40 s. What is the displacement at the end of 40 s?",
                "options": [
                  "628 m",
                  "200 m",
                  "0 m",
                  "400 m"
                ],
                "correctIndex": 2,
                "explanation": "After one full round, the athlete returns to the starting point, so net displacement is 0 m."
              },
              {
                "question": "A bus accelerates uniformly from 5 m/s to 25 m/s in 10 s. Find its acceleration.",
                "options": [
                  "2 m/s²",
                  "3 m/s²",
                  "20 m/s²",
                  "0.5 m/s²"
                ],
                "correctIndex": 0,
                "explanation": "a = (v − u)/t = (25 − 5)/10 = 2 m/s²."
              },
              {
                "question": "What does the slope of a velocity–time graph represent?",
                "options": [
                  "Distance",
                  "Acceleration",
                  "Momentum",
                  "Mass"
                ],
                "correctIndex": 1,
                "explanation": "Slope of a v–t graph is Δv/Δt, which is acceleration; the area under it gives displacement."
              },
              {
                "question": "Convert 36 km/h into m/s:",
                "options": [
                  "10 m/s",
                  "18 m/s",
                  "3.6 m/s",
                  "20 m/s"
                ],
                "correctIndex": 0,
                "explanation": "36 × (5/18) = 10 m/s."
              }
            ]
          }
        },
        {
          "id": "c9-sci-08",
          "number": 8,
          "title": "Force and Laws of Motion",
          "level": 9,
          "subjectId": "science",
          "subject": "Science",
          "youtubeId": "CfxfW64P04s",
          "youtubeTitle": "Forces and Laws of Motion Complete Chapter🔥| CLASS 9th Science| New NCERT covered | Prashant Kirad"
        },
        {
          "id": "c9-sci-09",
          "number": 9,
          "title": "Gravitation",
          "level": 9,
          "subjectId": "science",
          "subject": "Science",
          "youtubeId": "yeFQ2Ce_nKo",
          "youtubeTitle": "Gravitation Complete Chapter🔥| CLASS 9th Science| NCERT covered | Prashant Kirad"
        },
        {
          "id": "c9-sci-10",
          "number": 10,
          "title": "Work and Energy",
          "level": 9,
          "subjectId": "science",
          "subject": "Science",
          "youtubeId": "bGFE2Z-VVM8",
          "youtubeTitle": "Work and Energy 🔥| CLASS 9th Science | NCERT covered | Prashant Kirad"
        },
        {
          "id": "c9-sci-11",
          "number": 11,
          "title": "Sound",
          "level": 9,
          "subjectId": "science",
          "subject": "Science",
          "youtubeId": "UpXKKEbCByA",
          "youtubeTitle": "Sound Waves: Characteristics and Applications Complete Chapter🔥| CLASS 9th Science | Prashant Kirad"
        },
        {
          "id": "c9-sci-12",
          "number": 12,
          "title": "Improvement in Food Resources",
          "level": 9,
          "subjectId": "science",
          "subject": "Science",
          "youtubeId": "py7rvl_znRs",
          "youtubeTitle": "Improvement in Food Resources Complete Chapter🔥| CLASS 9th Science | NCERT covered | Prashant Kirad"
        }
      ]
    },
    {
      "id": "mathematics",
      "code": "math",
      "name": "Mathematics",
      "chapters": [
        {
          "id": "c9-math-01",
          "number": 1,
          "title": "Number Systems",
          "level": 9,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "IMnSIaPcqiE",
          "youtubeTitle": "Number System Class 9 in One Shot 🔥 | Class 9 Maths Chapter 1 Complete Lecture | Shobhit Nirwan"
        },
        {
          "id": "c9-math-02",
          "number": 2,
          "title": "Polynomials",
          "level": 9,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "4VHrvMutJQw",
          "youtubeTitle": "Polynomials Class 9 in One Shot 🔥 | Class 9 Maths Chapter 2 Complete Lecture | Shobhit Nirwan"
        },
        {
          "id": "c9-math-03",
          "number": 3,
          "title": "Coordinate Geometry",
          "level": 9,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "3MIZUl6bWxY",
          "youtubeTitle": "Coordinate Geometry Class 9 in 12 Minutes 🔥 | Class 9 Maths Chapter 3 Complete Lecture"
        },
        {
          "id": "c9-math-04",
          "number": 4,
          "title": "Linear Equations in Two Variables",
          "level": 9,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "rnudiJxVXxM",
          "youtubeTitle": "Linear Equations In 2 Variables Class 9 in One Shot 🔥 | Class 9 Maths Chapter 4 Complete Lecture"
        },
        {
          "id": "c9-math-05",
          "number": 5,
          "title": "Introduction to Euclid's Geometry",
          "level": 9,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "mxeXcTjQiuM",
          "youtubeTitle": "Introduction to Euclid's Geometry Class 9 in One Shot 🔥 | Class 9 Maths Chapter 5 Complete Lecture"
        },
        {
          "id": "c9-math-06",
          "number": 6,
          "title": "Lines and Angles",
          "level": 9,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "nEYldznpZmk",
          "youtubeTitle": "Lines and Angles Class 9 in One Shot 🔥 | Class 9 Maths Chapter 6 Complete Lecture | Shobhit Nirwan"
        },
        {
          "id": "c9-math-07",
          "number": 7,
          "title": "Triangles",
          "level": 9,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "wIeiqvdVCJI",
          "youtubeTitle": "Triangles Class 9 in One Shot 🔥 | Class 9 Maths Chapter 7 Complete Lecture | Shobhit Nirwan"
        },
        {
          "id": "c9-math-08",
          "number": 8,
          "title": "Quadrilaterals",
          "level": 9,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "STrfPXdTzUA",
          "youtubeTitle": "Quadrilaterals Class 9 in One Shot 🔥 | Class 9 Maths Chapter 8 Complete Lecture | Shobhit Nirwan"
        },
        {
          "id": "c9-math-09",
          "number": 9,
          "title": "Circles",
          "level": 9,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "mCWjZ5q58u8",
          "youtubeTitle": "Circles Class 9 in One Shot 🔥 | Class 9 Maths Chapter 9 Complete Lecture | Shobhit Nirwan"
        },
        {
          "id": "c9-math-10",
          "number": 10,
          "title": "Heron's Formula",
          "level": 9,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "xovtUr4TN6Y",
          "youtubeTitle": "Heron's Formula Class 9 in One Shot 🔥 | Class 9 Maths Chapter 10 Complete Lecture"
        },
        {
          "id": "c9-math-11",
          "number": 11,
          "title": "Surface Areas and Volumes",
          "level": 9,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "uYlo5hB_5_s",
          "youtubeTitle": "Class 9th- Complete Maths Marathon 🔥 | Surface Area & Vol | Lines & Angles | Triangles | Coordinate"
        },
        {
          "id": "c9-math-12",
          "number": 12,
          "title": "Statistics",
          "level": 9,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "Chkn_wuXko0",
          "youtubeTitle": "Class 9th : Maths Antim Prahar 🔥 | Quadrilaterals | Circles | Statistics"
        }
      ]
    },
    {
      "id": "social-science",
      "code": "sst",
      "name": "Social Science",
      "chapters": [
        {
          "id": "c9-sst-01",
          "number": 1,
          "title": "The French Revolution",
          "level": 9,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "EDMXz3jVgZA",
          "youtubeTitle": "Aarambh Batch 9th Social Science - 1st FREE Class | French Revolution Lecture 1 | Check Desc."
        },
        {
          "id": "c9-sst-02",
          "number": 2,
          "title": "Socialism in Europe and the Russian Revolution",
          "level": 9,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "UPJUXkY0O8w",
          "youtubeTitle": "Socialism In Europe And The Russian Revolution | Class 9 History | Digraj Singh Rajput"
        },
        {
          "id": "c9-sst-03",
          "number": 3,
          "title": "Nazism and the Rise of Hitler",
          "level": 9,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "AISKmBbGGjA",
          "youtubeTitle": "Nazism and the Rise of Hitler | 10 Minutes Rapid Revision | Class 9 SST"
        },
        {
          "id": "c9-sst-04",
          "number": 4,
          "title": "Forest Society and Colonialism",
          "level": 9,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "fua0AGRybg8",
          "youtubeTitle": "CBSE Class 9 | Forest Society And Colonialism | Full Chapter Explanation  Digraj sir"
        },
        {
          "id": "c9-sst-05",
          "number": 5,
          "title": "Pastoralists in the Modern World",
          "level": 9,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "-YFBcI-xPiM",
          "youtubeTitle": "CBSE Class 9 | Pastoralists in the Modern World | Full Chapter Explanation | Digraj sir"
        },
        {
          "id": "c9-sst-06",
          "number": 6,
          "title": "India – Size and Location",
          "level": 9,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "3sWbcqSubJI",
          "youtubeTitle": "India: Size & Location- NCERT Solutions | Class 9 Geography Chapter 1 by Digraj Sir"
        },
        {
          "id": "c9-sst-07",
          "number": 7,
          "title": "Physical Features of India",
          "level": 9,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "pi7CKZ5WKp4",
          "youtubeTitle": "Physical Features of India Full Chapter Class 9 | CBSE Class 9 Geography Chapter 2"
        },
        {
          "id": "c9-sst-08",
          "number": 8,
          "title": "Drainage",
          "level": 9,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "emXN-cnwRwM",
          "youtubeTitle": "Drainage | 10 Minutes Rapid Revision | Class 9 SST"
        },
        {
          "id": "c9-sst-09",
          "number": 9,
          "title": "Climate",
          "level": 9,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "JfT_ci-pi-k",
          "youtubeTitle": "Climate  | New One Shot | Class 9 Geography 2024-25"
        },
        {
          "id": "c9-sst-10",
          "number": 10,
          "title": "Natural Vegetation and Wildlife",
          "level": 9,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "tsHu4sB4cKE",
          "youtubeTitle": "Natural Vegetation and Wildlife Full Chapter Class 9 | CBSE Class 9 Geography Chapter 5"
        },
        {
          "id": "c9-sst-11",
          "number": 11,
          "title": "Population",
          "level": 9,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "L26wKCUwo5o",
          "youtubeTitle": "Population | New One Shot Revision Series  | Class 9 Geography 2023-24 | Digraj Sir"
        },
        {
          "id": "c9-sst-12",
          "number": 12,
          "title": "What is Democracy? Why Democracy?",
          "level": 9,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "k_OoOzQSmQI",
          "youtubeTitle": "What is Democracy? Why Democracy | 10 Minutes Rapid Revision | Class 9 SST"
        },
        {
          "id": "c9-sst-13",
          "number": 13,
          "title": "Constitutional Design",
          "level": 9,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "gIYwH2o4-HI",
          "youtubeTitle": "Constitutional Design | 10 Minutes Rapid Revision | Class 9 SST"
        },
        {
          "id": "c9-sst-14",
          "number": 14,
          "title": "Electoral Politics",
          "level": 9,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "py9OGrgUVXo",
          "youtubeTitle": "Electoral Politics | 10 Minutes Rapid Revision | Class 9 SST"
        },
        {
          "id": "c9-sst-15",
          "number": 15,
          "title": "Working of Institutions",
          "level": 9,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "OlEiVCZO7dE",
          "youtubeTitle": "Working of Institutions | 10 Minutes Rapid Revision| Class 9 SST"
        },
        {
          "id": "c9-sst-16",
          "number": 16,
          "title": "Democratic Rights",
          "level": 9,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "gjIlCuiryfs",
          "youtubeTitle": "Democratic Rights | Full Chapter Explanation | Civics | CBSE Class 9"
        },
        {
          "id": "c9-sst-17",
          "number": 17,
          "title": "The Story of Village Palampur",
          "level": 9,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "Sr-IZFy2ERI",
          "youtubeTitle": "Class 9 Economics Chapter 1 | The Story of Village Palampur Full Chapter Class 9 | CBSE"
        },
        {
          "id": "c9-sst-18",
          "number": 18,
          "title": "People as Resource",
          "level": 9,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "hpV7_IsWEr8",
          "youtubeTitle": "Abhay Batch 9th Social Science - 1st FREE Class | People as Resource - Lecture 1 | Check Description"
        },
        {
          "id": "c9-sst-19",
          "number": 19,
          "title": "Poverty as a Challenge",
          "level": 9,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "dLLHzYZTGjE",
          "youtubeTitle": "Class 9 Economics Chapter 3 | Poverty as a Challenge Full Chapter Class 9 | CBSE"
        },
        {
          "id": "c9-sst-20",
          "number": 20,
          "title": "Food Security in India",
          "level": 9,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "JpKo_WNRtfQ",
          "youtubeTitle": "Food Security In India | 10 Minutes Rapid Revision | Class 9 SST"
        }
      ]
    }
  ],
  10: [
    {
      "id": "science",
      "code": "sci",
      "name": "Science",
      "chapters": [
        {
          "id": "c10-sci-01",
          "number": 1,
          "title": "Chemical Reactions and Equations",
          "level": 10,
          "subjectId": "science",
          "subject": "Science",
          "youtubeId": "gQ-X9wV8TXQ",
          "youtubeTitle": "Chemical Reactions and Equations🔥| CLASS 10 Science | Complete Chapter | Prashant Kirad",
          "pack": {
            "notes": [
              {
                "heading": "1. Chemical equations",
                "points": [
                  "A chemical reaction changes substances. The reactants on the left turn into products on the right. A word equation names the substances; a chemical equation uses their formulas.",
                  "Physical state can be written in brackets: (s) solid, (l) liquid, (g) gas, (aq) aqueous solution. Writing states makes an equation more informative."
                ]
              },
              {
                "heading": "2. Balancing chemical equations",
                "points": [
                  "The law of conservation of mass says atoms are neither created nor destroyed in a reaction. So each element must have the same number of atoms on both sides.",
                  "Balance by changing coefficients (the numbers in front of formulas), never by changing subscripts. Changing a subscript would change the substance itself.",
                  "A common method: find an element that appears once on each side, balance it, then balance the rest. Leave hydrogen and oxygen for last."
                ]
              },
              {
                "heading": "3. Types of chemical reactions",
                "points": [
                  "Combination: two or more substances join to make one product. Example: CaO + H₂O → Ca(OH)₂.",
                  "Decomposition: one compound breaks into simpler substances, usually with heat, light or electricity. Example: 2FeSO₄ → Fe₂O₃ + SO₂ + SO₃ on strong heating.",
                  "Displacement: a more reactive element pushes out a less reactive one from its compound. Example: Fe + CuSO₄ → FeSO₄ + Cu.",
                  "Double displacement: two compounds swap ions, often forming a precipitate. Example: BaCl₂ + Na₂SO₄ → BaSO₄↓ + 2NaCl."
                ]
              },
              {
                "heading": "4. Oxidation and reduction",
                "points": [
                  "Oxidation, in a basic sense, is gain of oxygen or loss of hydrogen. Reduction is loss of oxygen or gain of hydrogen.",
                  "Oxidation and reduction always happen together, so the process is called a redox reaction. In CuO + H₂ → Cu + H₂O, copper oxide loses oxygen (it is reduced) while hydrogen gains oxygen (it is oxidised).",
                  "Rancidity of oil and rusting of iron are everyday examples of oxidation. Adding antioxidants or keeping food in airtight packs slows rancidity."
                ]
              }
            ],
            "quiz": [
              {
                "question": "In the equation 2Mg + O₂ → 2MgO, what does the arrow mean?",
                "options": [
                  "Is converted into or yields (products form)",
                  "Is equal to",
                  "Is added to",
                  "Is heated to"
                ],
                "correctIndex": 0,
                "explanation": "The arrow reads 'is converted into' or 'yields'. It points from reactants to products."
              },
              {
                "question": "Which is the correctly balanced form of Al + O₂ → Al₂O₃?",
                "options": [
                  "Al + O₂ → Al₂O₃",
                  "2Al + O₂ → Al₂O₃",
                  "4Al + 3O₂ → 2Al₂O₃",
                  "Al + 3O₂ → Al₂O₃"
                ],
                "correctIndex": 2,
                "explanation": "Right side: 2 Al₂O₃ has 4 Al and 6 O. Left side: 4 Al and 3 O₂ (6 O). Both sides now match."
              },
              {
                "question": "Heating limestone (CaCO₃) to give quicklime (CaO) and carbon dioxide is an example of which reaction?",
                "options": [
                  "Combination",
                  "Displacement",
                  "Decomposition",
                  "Double displacement"
                ],
                "correctIndex": 2,
                "explanation": "One compound (CaCO₃) breaks into two simpler substances on heating. That is decomposition."
              },
              {
                "question": "In CuO + H₂ → Cu + H₂O, which substance is reduced?",
                "options": [
                  "Hydrogen only",
                  "Copper oxide (it loses oxygen)",
                  "Water",
                  "Neither substance"
                ],
                "correctIndex": 1,
                "explanation": "CuO loses its oxygen to form Cu, which is reduction. The hydrogen gains oxygen, so it is oxidised."
              },
              {
                "question": "In Fe + CuSO₄ → FeSO₄ + Cu, iron pushes copper out of its salt. What type of reaction is this?",
                "options": [
                  "Combination",
                  "Displacement",
                  "Decomposition",
                  "Neutralisation"
                ],
                "correctIndex": 1,
                "explanation": "A more reactive element (iron) displaces a less reactive one (copper) from its compound. That is a displacement reaction."
              }
            ]
          }
        },
        {
          "id": "c10-sci-02",
          "number": 2,
          "title": "Acids, Bases and Salts",
          "level": 10,
          "subjectId": "science",
          "subject": "Science",
          "youtubeId": "qKl4mieovu0",
          "youtubeTitle": "Acids Bases and Salts 🔥| CLASS 10 Science | Complete Chapter | NCERT Covered | Prashant Kirad",
          "pack": {
            "notes": [
              {
                "heading": "1. Indicators",
                "points": [
                  "An indicator is a substance that changes colour depending on whether a solution is acidic or basic.",
                  "Litmus is extracted from lichens. Blue litmus turns red in acid; red litmus turns blue in base. Phenolphthalein is colourless in acid and pink in base. Turmeric turns red in base."
                ]
              },
              {
                "heading": "2. The pH scale",
                "points": [
                  "pH measures how acidic or basic a solution is. The scale runs from 0 to 14 at 25 °C.",
                  "pH below 7 is acidic, exactly 7 is neutral (pure water), and above 7 is basic. Each whole-number drop in pH means ten times more H⁺ ions. So pH 3 is ten times more acidic than pH 4."
                ]
              },
              {
                "heading": "3. Neutralisation",
                "points": [
                  "When an acid reacts with a base, they neutralise each other: the H⁺ from the acid and the OH⁻ from the base combine to form water, and a salt is left behind.",
                  "Example: HCl + NaOH → NaCl + H₂O. Neutralisation is used in treating acidity in the stomach with antacids, and in treating soil that is too acidic by adding lime."
                ]
              },
              {
                "heading": "4. Salts and their uses",
                "points": [
                  "Sodium chloride (common salt) is made by neutralising HCl with NaOH. Sodium hydrogencarbonate (baking soda) is used in baking and as an antacid.",
                  "Plaster of Paris is calcium sulphate hemihydrate, made by heating gypsum carefully to about 373 K. Mixed with water it sets back into hard gypsum, which is why it is used for casts and moulds."
                ]
              }
            ],
            "quiz": [
              {
                "question": "Which change shows that a solution is acidic?",
                "options": [
                  "Blue litmus turns red",
                  "Red litmus turns blue",
                  "Phenolphthalein turns pink",
                  "Turmeric turns red"
                ],
                "correctIndex": 0,
                "explanation": "Acids turn blue litmus red. Red litmus turning blue, phenolphthalein turning pink and turmeric turning red all indicate a base."
              },
              {
                "question": "Which solution is the most basic?",
                "options": [
                  "pH 1",
                  "pH 5",
                  "pH 7",
                  "pH 11"
                ],
                "correctIndex": 3,
                "explanation": "Values above 7 are basic and the higher the value, the stronger the base. pH 11 is the most basic of these."
              },
              {
                "question": "In HCl + NaOH → ? + H₂O, what is the salt formed?",
                "options": [
                  "NaCl",
                  "NaOH",
                  "HCl",
                  "Na₂O"
                ],
                "correctIndex": 0,
                "explanation": "The acid's anion (Cl⁻) and the base's cation (Na⁺) combine to form sodium chloride, NaCl."
              },
              {
                "question": "Which of these is a natural indicator?",
                "options": [
                  "Turmeric",
                  "Hydrochloric acid",
                  "Sodium chloride",
                  "Sodium carbonate"
                ],
                "correctIndex": 0,
                "explanation": "Turmeric is a natural indicator that changes colour with acidity or basicity. The other three are not indicators."
              },
              {
                "question": "What is Plaster of Paris chemically?",
                "options": [
                  "Calcium sulphate hemihydrate",
                  "Sodium chloride",
                  "Calcium carbonate",
                  "Sodium hydroxide"
                ],
                "correctIndex": 0,
                "explanation": "Plaster of Paris is calcium sulphate hemihydrate, CaSO₄·½H₂O, made by heating gypsum."
              }
            ]
          }
        },
        {
          "id": "c10-sci-03",
          "number": 3,
          "title": "Metals and Non-metals",
          "level": 10,
          "subjectId": "science",
          "subject": "Science",
          "youtubeId": "YV1BFWi-AWY",
          "youtubeTitle": "Metals and Non Metals 🔥| CLASS 10 Science | NCERT Covered| Prashant Kirad"
        },
        {
          "id": "c10-sci-04",
          "number": 4,
          "title": "Carbon and its Compounds",
          "level": 10,
          "subjectId": "science",
          "subject": "Science",
          "youtubeId": "7pGHWkSRFU4",
          "youtubeTitle": "Carbon and it's Compounds🔥| Class 10th Science| NCERT covered| Prashant Kirad"
        },
        {
          "id": "c10-sci-05",
          "number": 5,
          "title": "Life Processes",
          "level": 10,
          "subjectId": "science",
          "subject": "Science",
          "youtubeId": "2anxgj0TUgQ",
          "youtubeTitle": "Life Processes Complete Chapter🔥| CLASS 10 Science | NCERT Covered| Prashant Kirad"
        },
        {
          "id": "c10-sci-06",
          "number": 6,
          "title": "Control and Coordination",
          "level": 10,
          "subjectId": "science",
          "subject": "Science",
          "youtubeId": "jz4fzgC20Gg",
          "youtubeTitle": "Control and Coordination in 25 Minutes🔥| Class 10th | Rapid Revision | Prashant Kirad"
        },
        {
          "id": "c10-sci-07",
          "number": 7,
          "title": "How do Organisms Reproduce?",
          "level": 10,
          "subjectId": "science",
          "subject": "Science",
          "youtubeId": "aR3Fe1ZDkqU",
          "youtubeTitle": "How Do Organisms Reproduce Complete Chapter🔥|Class 10th Science| NCERT covered| Prashant Kirad"
        },
        {
          "id": "c10-sci-08",
          "number": 8,
          "title": "Heredity",
          "level": 10,
          "subjectId": "science",
          "subject": "Science",
          "youtubeId": "m1vfHJaaf4E",
          "youtubeTitle": "Heredity and Evolution in 20 Minutes🔥| Class 10th | Rapid Revision | Prashant Kirad"
        },
        {
          "id": "c10-sci-09",
          "number": 9,
          "title": "Light – Reflection and Refraction",
          "level": 10,
          "subjectId": "science",
          "subject": "Science",
          "youtubeId": "8Rwv2hvdZFo",
          "youtubeTitle": "Light - Reflection & Refraction 🔥| CLASS 10 Science | Complete Chapter | Prashant Kirad"
        },
        {
          "id": "c10-sci-10",
          "number": 10,
          "title": "The Human Eye and the Colourful World",
          "level": 10,
          "subjectId": "science",
          "subject": "Science",
          "youtubeId": "VWNxgkOr55Y",
          "youtubeTitle": "Human Eye and the Colourful World 🔥| CLASS 10 Science | NCERT Covered| Prashant Kirad"
        },
        {
          "id": "c10-sci-11",
          "number": 11,
          "title": "Electricity",
          "level": 10,
          "subjectId": "science",
          "subject": "Science",
          "youtubeId": "J3DvsZfYEfs",
          "youtubeTitle": "Electricity 🔥| CLASS 10 Science | NCERT Covered| Prashant Kirad"
        },
        {
          "id": "c10-sci-12",
          "number": 12,
          "title": "Magnetic Effects of Electric Current",
          "level": 10,
          "subjectId": "science",
          "subject": "Science",
          "youtubeId": "D5rouymJ_UA",
          "youtubeTitle": "Magnetic Effects of Electric Current in 20 Minutes🔥| Class 10th | Rapid Revision | Prashant Kirad"
        },
        {
          "id": "c10-sci-13",
          "number": 13,
          "title": "Our Environment",
          "level": 10,
          "subjectId": "science",
          "subject": "Science",
          "youtubeId": "fKZDHRTbu8Q",
          "youtubeTitle": "Our Environment Complete Chapter🔥|Class 10 Science| NCERT covered| Prashant Kirad"
        }
      ]
    },
    {
      "id": "mathematics",
      "code": "math",
      "name": "Mathematics",
      "chapters": [
        {
          "id": "c10-math-01",
          "number": 1,
          "title": "Real Numbers",
          "level": 10,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "s7Y976auPwE",
          "youtubeTitle": "REAL NUMBERS in 1 Shot: FULL CHAPTER (Theory + PYQs) | Class 10 Board | WARRIOR 2025",
          "pack": {
            "notes": [
              {
                "heading": "1. Euclid's division lemma",
                "points": [
                  "For any two positive integers a and b, there exist unique whole numbers q and r such that a = bq + r, with 0 ≤ r < b.",
                  "Here a is the dividend, b the divisor, q the quotient and r the remainder. The lemma is the basis of Euclid's algorithm for finding the HCF of two numbers: repeat the division with the divisor and the remainder until the remainder is 0. The last non-zero divisor is the HCF."
                ]
              },
              {
                "heading": "2. Fundamental theorem of arithmetic",
                "points": [
                  "Every composite number can be written as a product of primes, and this factorisation is unique apart from the order of the factors.",
                  "To find the HCF and LCM of two numbers, write both as products of primes. HCF takes the lowest power of each common prime; LCM takes the highest power of every prime that appears."
                ]
              },
              {
                "heading": "3. Irrational numbers",
                "points": [
                  "A rational number can be written as p/q where p and q are integers and q ≠ 0. An irrational number cannot be written this way.",
                  "The square root of a prime number is irrational. Proof idea: assume √p = a/b in lowest terms, square both sides and show that p would divide both a and b, a contradiction."
                ]
              },
              {
                "heading": "4. Decimal expansions of rational numbers",
                "points": [
                  "Write a rational number p/q in lowest terms. Its decimal expansion terminates if and only if the prime factors of q are only 2 and 5 (or both). Otherwise the decimal repeats.",
                  "Example check: 3/8 has denominator 2³, so it terminates (0.375). 1/6 has denominator 2 × 3, which includes 3, so it repeats (0.1666...)."
                ]
              }
            ],
            "quiz": [
              {
                "question": "Using Euclid's division lemma on a = 17 and b = 5, what are q and r?",
                "options": [
                  "q = 2, r = 7",
                  "q = 3, r = 2",
                  "q = 5, r = 2",
                  "q = 3, r = 0"
                ],
                "correctIndex": 1,
                "explanation": "17 = 5 × 3 + 2. The remainder 2 is less than the divisor 5, so the lemma holds with q = 3, r = 2."
              },
              {
                "question": "What is the prime factorisation of 140?",
                "options": [
                  "2 × 5 × 7",
                  "2² × 5 × 7",
                  "2 × 5² × 7",
                  "2³ × 3 × 5"
                ],
                "correctIndex": 1,
                "explanation": "140 = 2 × 70 = 2 × 2 × 35 = 2² × 5 × 7. Every factor is prime and the result is unique."
              },
              {
                "question": "Which of these numbers is irrational?",
                "options": [
                  "√9",
                  "0.75",
                  "22/7",
                  "√5"
                ],
                "correctIndex": 3,
                "explanation": "√9 = 3, 0.75 = 3/4 and 22/7 are all rational. √5 is the square root of a prime, so it is irrational."
              },
              {
                "question": "Without long division, which fraction has a terminating decimal expansion?",
                "options": [
                  "1/6",
                  "3/8",
                  "5/12",
                  "7/15"
                ],
                "correctIndex": 1,
                "explanation": "3/8 has denominator 8 = 2³, which has only the prime 2, so it terminates (0.375). The other three denominators include prime factors other than 2 and 5."
              },
              {
                "question": "Given 96 = 2⁵ × 3 and 404 = 2² × 101, what is HCF(96, 404)?",
                "options": [
                  "2",
                  "4",
                  "12",
                  "202"
                ],
                "correctIndex": 1,
                "explanation": "The only common prime is 2. Its lowest power in the two factorisations is 2², which equals 4. So HCF = 4."
              }
            ]
          }
        },
        {
          "id": "c10-math-02",
          "number": 2,
          "title": "Polynomials",
          "level": 10,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "Hnoe8hNPFr8",
          "youtubeTitle": "Hum Nahi Rukne Wale !! - Class 10th Polynomials One Shot 🔥| Shobhit Nirwan"
        },
        {
          "id": "c10-math-03",
          "number": 3,
          "title": "Pair of Linear Equations in Two Variables",
          "level": 10,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "9VBe_-9cHso",
          "youtubeTitle": "PAIR OF LINEAR EQUATIONS IN TWO VARIABLES ONE SHOT || Class 10 Maths Board Exams with Ushank Sir"
        },
        {
          "id": "c10-math-04",
          "number": 4,
          "title": "Quadratic Equations",
          "level": 10,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "t8fUmrKnvEM",
          "youtubeTitle": "Class 10th Quadratic Equations One Shot 🔥 | Class 10 Maths Chapter 4 | Shobhit Nirwan"
        },
        {
          "id": "c10-math-05",
          "number": 5,
          "title": "Arithmetic Progressions",
          "level": 10,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "zPKdZKBG4oQ",
          "youtubeTitle": "Arithmetic Progression Class 10 in One Shot 🔥 | Class 10 Maths Chapter 5 AP | Shobhit Nirwan"
        },
        {
          "id": "c10-math-06",
          "number": 6,
          "title": "Triangles",
          "level": 10,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "1QomffH_B_w",
          "youtubeTitle": "Triangles One Shot Maths | Class 10 Maths NCERT CBSE 2023-24 | Ushank Sir Science and Fun"
        },
        {
          "id": "c10-math-07",
          "number": 7,
          "title": "Coordinate Geometry",
          "level": 10,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "9Us5-Q0V_C4",
          "youtubeTitle": "Complete Coordinate Geometry in One Video by Ritik Sir || Chapter - 7 || Class 10 Maths"
        },
        {
          "id": "c10-math-08",
          "number": 8,
          "title": "Introduction to Trigonometry",
          "level": 10,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "Oot7sRggai8",
          "youtubeTitle": "Introduction to trigonometry- One shot🔥| Class 10 boards| Most important questions| Full chapter"
        },
        {
          "id": "c10-math-09",
          "number": 9,
          "title": "Some Applications of Trigonometry",
          "level": 10,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "MdshretKGDQ",
          "youtubeTitle": "Application of Trigonometry One Shot Maths | Class 10 Maths NCERT Solution with Basics by Ushank Sir"
        },
        {
          "id": "c10-math-10",
          "number": 10,
          "title": "Circles",
          "level": 10,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "pzvQQNs2qEk",
          "youtubeTitle": "Circles One Shot Maths 2024-25 | Class 10th Maths Full NCERT Concept With Ushank Sir"
        },
        {
          "id": "c10-math-11",
          "number": 11,
          "title": "Areas Related to Circles",
          "level": 10,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "qV-UkkusGWc",
          "youtubeTitle": "Area Related To Circle One Shot Under 15 Minutes | Class 10th Board Maths With Ushank Sir"
        },
        {
          "id": "c10-math-12",
          "number": 12,
          "title": "Surface Areas and Volumes",
          "level": 10,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "Bat0RRWD2cM",
          "youtubeTitle": "SURFACE AREA AND VOLUMES in 1 Shot: FULL CHAPTER (Theory + PYQs) | Class 10 Board | WARRIOR 2025"
        },
        {
          "id": "c10-math-13",
          "number": 13,
          "title": "Statistics",
          "level": 10,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "fFncQze5dBc",
          "youtubeTitle": "Class 10th Statistics One Shot 🔥 | Class 10 Maths Chapter 13 | Shobhit Nirwan"
        },
        {
          "id": "c10-math-14",
          "number": 14,
          "title": "Probability",
          "level": 10,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "CFjBkPjn4jE",
          "youtubeTitle": "PROBABILITY  in 1 Shot: FULL CHAPTER (Theory + PYQs) | Class 10 Board | WARRIOR 2025"
        }
      ]
    },
    {
      "id": "social-science",
      "code": "sst",
      "name": "Social Science",
      "chapters": [
        {
          "id": "c10-sst-01",
          "number": 1,
          "title": "The Rise of Nationalism in Europe",
          "level": 10,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "kvVI_FgyPA8",
          "youtubeTitle": "Class 10th - The Rise of Nationalism In Europe 🔥 | SST | The French Revolution | Digraj Sir"
        },
        {
          "id": "c10-sst-02",
          "number": 2,
          "title": "Nationalism in India",
          "level": 10,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "X5kq2vDdwH4",
          "youtubeTitle": "The Rowlatt Act 🔥  | Nationalism In India | Class 10 History Chapter 3 | Digraj Singh Rajput"
        },
        {
          "id": "c10-sst-03",
          "number": 3,
          "title": "The Making of a Global World",
          "level": 10,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "DMs_3ZnaN5M",
          "youtubeTitle": "The Making of Global World | Full Chapter | CBSE Class 10 | Digraj Singh Rajput"
        },
        {
          "id": "c10-sst-04",
          "number": 4,
          "title": "Print Culture and the Modern World",
          "level": 10,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "UWBwLodPMwg",
          "youtubeTitle": "Print Culture and The Modern World | New One Shot Revision Series | Class 10 History 2026-27"
        },
        {
          "id": "c10-sst-05",
          "number": 5,
          "title": "Resources and Development",
          "level": 10,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "URGAO81IXXk",
          "youtubeTitle": "Aarambh Batch 10th Social Science - 1st FREE Class | Development Lecture 1 | Check Desc."
        },
        {
          "id": "c10-sst-06",
          "number": 6,
          "title": "Forest and Wildlife Resources",
          "level": 10,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "AlVlV3BPy_Y",
          "youtubeTitle": "Forest and Wildlife Resources | 10 Minutes Rapid Revision | Class 10 SST"
        },
        {
          "id": "c10-sst-07",
          "number": 7,
          "title": "Water Resources",
          "level": 10,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "r8-kbI5wAWY",
          "youtubeTitle": "Water Resources One Shot: FULL CHAPTER | Warrior 2026 | Class 10 Geography Chapter 3"
        },
        {
          "id": "c10-sst-08",
          "number": 8,
          "title": "Agriculture",
          "level": 10,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "ojMWfRRIF-E",
          "youtubeTitle": "Agriculture One Shot: FULL CHAPTER | Warrior 2026 | Class 10 Geography Chapter 4"
        },
        {
          "id": "c10-sst-09",
          "number": 9,
          "title": "Minerals and Energy Resources",
          "level": 10,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "zaiju4KFOPg",
          "youtubeTitle": "Minerals and Energy Resources | New One Shot  | Class 10 Geography 2026-27"
        },
        {
          "id": "c10-sst-10",
          "number": 10,
          "title": "Manufacturing Industries",
          "level": 10,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "NTcr_rYHiSE",
          "youtubeTitle": "Manufacturing Industries | New One Shot Revision Series | Class 10 Geography  2025-26"
        },
        {
          "id": "c10-sst-11",
          "number": 11,
          "title": "Lifelines of National Economy",
          "level": 10,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "QWQUKfMIJP8",
          "youtubeTitle": "Lifelines of National Economy | Full Chapter Explanation | CBSE 2024 | CLASS 10"
        },
        {
          "id": "c10-sst-12",
          "number": 12,
          "title": "Power Sharing",
          "level": 10,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "YyLWS_yIoms",
          "youtubeTitle": "AARAMBH BATCH Social Science - 1st Class FREE | Power Sharing- Lecture 1 | Class 10th"
        },
        {
          "id": "c10-sst-13",
          "number": 13,
          "title": "Federalism",
          "level": 10,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "K5lK3zq5cAc",
          "youtubeTitle": "Federalism | New One Shot | Class 10 Civics 2026-27"
        },
        {
          "id": "c10-sst-14",
          "number": 14,
          "title": "Gender, Religion and Caste",
          "level": 10,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "NSSWZNS6Jvg",
          "youtubeTitle": "Gender Religion and Caste | 10 Minutes Rapid Revision | Class 10 SST"
        },
        {
          "id": "c10-sst-15",
          "number": 15,
          "title": "Political Parties",
          "level": 10,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "rCNNEZFLwtM",
          "youtubeTitle": "Political Parties | New One Shot | Class 10 Civics 2026-27"
        },
        {
          "id": "c10-sst-16",
          "number": 16,
          "title": "Outcomes of Democracy",
          "level": 10,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "JVBWKBYsvH4",
          "youtubeTitle": "Outcomes of Democracy | New One Shot | Class 10 Civics 2026-27"
        },
        {
          "id": "c10-sst-17",
          "number": 17,
          "title": "Development",
          "level": 10,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "jNCbxCAsL4k",
          "youtubeTitle": "Aarambh 2027 10th Social Science - 1st FREE Class | Development Lecture 1 | Check Desc."
        },
        {
          "id": "c10-sst-18",
          "number": 18,
          "title": "Sectors of the Indian Economy",
          "level": 10,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "6avWRnhAvSU",
          "youtubeTitle": "Sectors of Indian Economy | 10 Minutes Rapid Revision | Class 10 SST"
        },
        {
          "id": "c10-sst-19",
          "number": 19,
          "title": "Money and Credit",
          "level": 10,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "yr--rGEyKac",
          "youtubeTitle": "Money and Credit | 10 Minutes Rapid Revision | Class 10 SST"
        },
        {
          "id": "c10-sst-20",
          "number": 20,
          "title": "Globalisation and the Indian Economy",
          "level": 10,
          "subjectId": "social-science",
          "subject": "Social Science",
          "youtubeId": "8kiUJ65f8iQ",
          "youtubeTitle": "Globalisation and the Indian Economy | New One Shot | Class 10 Economics 2026-27"
        }
      ]
    }
  ],
  11: [
    {
      "id": "physics",
      "code": "phy",
      "name": "Physics",
      "chapters": [
        {
          "id": "c11-phy-01",
          "number": 1,
          "title": "Units and Measurements",
          "level": 11,
          "subjectId": "physics",
          "subject": "Physics",
          "youtubeId": "iSQeNkkMCVk",
          "youtubeTitle": "Unit and Measurements One Shot Physics | Class 11th Physics NCERT Based Explanation By Ashu Sir"
        },
        {
          "id": "c11-phy-02",
          "number": 2,
          "title": "Motion in a Straight Line",
          "level": 11,
          "subjectId": "physics",
          "subject": "Physics",
          "youtubeId": "MecHXgBPnpw",
          "youtubeTitle": "Motion in a straight line 2024-25 One Shot with Live Experiment | Class 11 Physics NCERT by Ashu Sir",
          "pack": {
            "notes": [
              {
                "heading": "1. Instantaneous velocity & acceleration",
                "points": [
                  "Average velocity = Δx / Δt; instantaneous velocity v = dx/dt.",
                  "Average acceleration = Δv / Δt; instantaneous acceleration a = dv/dt."
                ]
              },
              {
                "heading": "2. Kinematic equations & free fall",
                "points": [
                  "For constant acceleration: v = v₀ + at, x = v₀t + ½at², v² = v₀² + 2ax.",
                  "Under free fall near Earth, a = −g ≈ −9.8 m/s² (taking upward as positive)."
                ]
              }
            ],
            "quiz": [
              {
                "question": "A ball is thrown vertically upward at 19.6 m/s. How long does it take to reach maximum height? (g = 9.8 m/s²)",
                "options": [
                  "1 s",
                  "2 s",
                  "4 s",
                  "9.8 s"
                ],
                "correctIndex": 1,
                "explanation": "At top, v = 0. Using v = u − gt ⇒ 0 = 19.6 − 9.8t ⇒ t = 2 s."
              },
              {
                "question": "The area under an acceleration–time graph gives:",
                "options": [
                  "Displacement",
                  "Change in velocity",
                  "Force",
                  "Jerk"
                ],
                "correctIndex": 1,
                "explanation": "∫ a dt = Δv, the change in velocity."
              },
              {
                "question": "If position x(t) = 3t² + 2t, what is velocity at t = 2 s?",
                "options": [
                  "12 m/s",
                  "14 m/s",
                  "16 m/s",
                  "8 m/s"
                ],
                "correctIndex": 1,
                "explanation": "v(t) = dx/dt = 6t + 2. At t = 2 s, v = 6(2) + 2 = 14 m/s."
              }
            ]
          }
        },
        {
          "id": "c11-phy-03",
          "number": 3,
          "title": "Motion in a Plane",
          "level": 11,
          "subjectId": "physics",
          "subject": "Physics",
          "youtubeId": "Ro_DbO-geRE",
          "youtubeTitle": "Motion in a Plane One Shot 2024-25 with Live Experiment | Class 11 Physics NCERT with Ashu Sir"
        },
        {
          "id": "c11-phy-04",
          "number": 4,
          "title": "Laws of Motion",
          "level": 11,
          "subjectId": "physics",
          "subject": "Physics",
          "youtubeId": "TVttS4KL7Vg",
          "youtubeTitle": "Laws of Motion One Shot Physics with Live Experiments | Class 11 Physics NCERT | By Ashu Sir"
        },
        {
          "id": "c11-phy-05",
          "number": 5,
          "title": "Work, Energy and Power",
          "level": 11,
          "subjectId": "physics",
          "subject": "Physics",
          "youtubeId": "PSLB-5yEQwc",
          "youtubeTitle": "Work Energy and Power One Shot Physics | Class 11 Physics NCERT Full Explanation with Ashu Sir"
        },
        {
          "id": "c11-phy-06",
          "number": 6,
          "title": "System of Particles and Rotational Motion",
          "level": 11,
          "subjectId": "physics",
          "subject": "Physics",
          "youtubeId": "yJjgVPwYceI",
          "youtubeTitle": "System of Particles & Rotational Motion One Shot | Class 11 Physics with Live Experiment by Ashu Sir"
        },
        {
          "id": "c11-phy-07",
          "number": 7,
          "title": "Gravitation",
          "level": 11,
          "subjectId": "physics",
          "subject": "Physics",
          "youtubeId": "tht94Y4VX4o",
          "youtubeTitle": "GRAVITATION ONE SHOT PHYISCS | Class 11 Physics NCERT Explanation with Ashu Sir Science and Fun"
        },
        {
          "id": "c11-phy-08",
          "number": 8,
          "title": "Mechanical Properties of Solids",
          "level": 11,
          "subjectId": "physics",
          "subject": "Physics",
          "youtubeId": "YsyeNe2ybJw",
          "youtubeTitle": "Mechanical Properties of Fluid One Shot with Live Experiment | Class 11 Physics NCERT Ashu Sir"
        },
        {
          "id": "c11-phy-09",
          "number": 9,
          "title": "Mechanical Properties of Fluids",
          "level": 11,
          "subjectId": "physics",
          "subject": "Physics",
          "youtubeId": "YsyeNe2ybJw",
          "youtubeTitle": "Mechanical Properties of Fluid One Shot with Live Experiment | Class 11 Physics NCERT Ashu Sir"
        },
        {
          "id": "c11-phy-10",
          "number": 10,
          "title": "Thermal Properties of Matter",
          "level": 11,
          "subjectId": "physics",
          "subject": "Physics",
          "youtubeId": "5uLHL2LTaxc",
          "youtubeTitle": "THERMAL PROPERTIES OF MATTER ONE SHOT 2024-25 | Class 11 Physics with Experiment NCERT with Ashu Sir"
        },
        {
          "id": "c11-phy-11",
          "number": 11,
          "title": "Thermodynamics",
          "level": 11,
          "subjectId": "physics",
          "subject": "Physics",
          "youtubeId": "0dn9DPWsgmY",
          "youtubeTitle": "Thermodynamics: Super One Shot 🚀 | Class 11 Chemistry | Complete Chapter | Ashu Sir"
        },
        {
          "id": "c11-phy-12",
          "number": 12,
          "title": "Kinetic Theory",
          "level": 11,
          "subjectId": "physics",
          "subject": "Physics",
          "youtubeId": "FJ8ST6ac6Mg",
          "youtubeTitle": "KINETIC THEORY OF GASES In One Shot || NEET Physics Crash Course"
        },
        {
          "id": "c11-phy-13",
          "number": 13,
          "title": "Oscillations",
          "level": 11,
          "subjectId": "physics",
          "subject": "Physics",
          "youtubeId": "x7Hzh-F24Qo",
          "youtubeTitle": "Oscillations One Shot Physics 2024-25 | Class 11th Physics NCERT with Experiment by Ashu Sir"
        },
        {
          "id": "c11-phy-14",
          "number": 14,
          "title": "Waves",
          "level": 11,
          "subjectId": "physics",
          "subject": "Physics",
          "youtubeId": "IWtaEtuOLzM",
          "youtubeTitle": "Class 11th Physics Waves One Shot NCERT Based on New syllabus with Ashu sir"
        }
      ]
    },
    {
      "id": "chemistry",
      "code": "chem",
      "name": "Chemistry",
      "chapters": [
        {
          "id": "c11-chem-01",
          "number": 1,
          "title": "Some Basic Concepts of Chemistry",
          "level": 11,
          "subjectId": "chemistry",
          "subject": "Chemistry",
          "youtubeId": "1AAdCJC4IzQ",
          "youtubeTitle": "Class 11th Chemistry | Some basic concepts of chemistry | Super One Shot with Questions by Ashu sir"
        },
        {
          "id": "c11-chem-02",
          "number": 2,
          "title": "Structure of Atom",
          "level": 11,
          "subjectId": "chemistry",
          "subject": "Chemistry",
          "youtubeId": "ORZOEoWKH1A",
          "youtubeTitle": "Class 11th Chemistry | Structure of Atom Super one shot | with Ashu Sir"
        },
        {
          "id": "c11-chem-03",
          "number": 3,
          "title": "Classification of Elements and Periodicity in Properties",
          "level": 11,
          "subjectId": "chemistry",
          "subject": "Chemistry",
          "youtubeId": "2qFfEuUzqmk",
          "youtubeTitle": "Class 11th Chemistry | Classification of Elements | Periodicity in Properties  One shot by Ashu Sir"
        },
        {
          "id": "c11-chem-04",
          "number": 4,
          "title": "Chemical Bonding and Molecular Structure",
          "level": 11,
          "subjectId": "chemistry",
          "subject": "Chemistry",
          "youtubeId": "CIze30XzTkA",
          "youtubeTitle": "Chemical Bonding - Super One Shot 🚀 | Class 11 Chemistry | Full Chapter by Ashu Sir"
        },
        {
          "id": "c11-chem-05",
          "number": 5,
          "title": "Thermodynamics",
          "level": 11,
          "subjectId": "chemistry",
          "subject": "Chemistry",
          "youtubeId": "0dn9DPWsgmY",
          "youtubeTitle": "Thermodynamics: Super One Shot 🚀 | Class 11 Chemistry | Complete Chapter | Ashu Sir"
        },
        {
          "id": "c11-chem-06",
          "number": 6,
          "title": "Equilibrium",
          "level": 11,
          "subjectId": "chemistry",
          "subject": "Chemistry",
          "youtubeId": "ZlplKxa4ugg",
          "youtubeTitle": "Class 11th Chemistry Equilibrium and Redox in 1 Shot by Ashu Sir | Final Exam Revision"
        },
        {
          "id": "c11-chem-07",
          "number": 7,
          "title": "Redox Reactions",
          "level": 11,
          "subjectId": "chemistry",
          "subject": "Chemistry",
          "youtubeId": "ZlplKxa4ugg",
          "youtubeTitle": "Class 11th Chemistry Equilibrium and Redox in 1 Shot by Ashu Sir | Final Exam Revision"
        },
        {
          "id": "c11-chem-08",
          "number": 8,
          "title": "Organic Chemistry – Some Basic Principles and Techniques",
          "level": 11,
          "subjectId": "chemistry",
          "subject": "Chemistry",
          "youtubeId": "1AAdCJC4IzQ",
          "youtubeTitle": "Class 11th Chemistry | Some basic concepts of chemistry | Super One Shot with Questions by Ashu sir"
        },
        {
          "id": "c11-chem-09",
          "number": 9,
          "title": "Hydrocarbons",
          "level": 11,
          "subjectId": "chemistry",
          "subject": "Chemistry",
          "youtubeId": "tjmkBxXGCWI",
          "youtubeTitle": "Class 11th Chemistry Hydrocarbons with All Reactions in 1 Shot by Ashu Sir | Final Exam Revision"
        }
      ]
    },
    {
      "id": "mathematics",
      "code": "math",
      "name": "Mathematics",
      "chapters": [
        {
          "id": "c11-math-01",
          "number": 1,
          "title": "Sets",
          "level": 11,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "S2o6x32xFys",
          "youtubeTitle": "Class 11th Maths | Sets Super One Shot with Most important Competency Based Questions by Ushank Sir"
        },
        {
          "id": "c11-math-02",
          "number": 2,
          "title": "Relations and Functions",
          "level": 11,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "4VXUlNRlT3c",
          "youtubeTitle": "Relation And Functions | Full Chapter in ONE SHOT | Chapter 2 | Class 11 Maths 🔥"
        },
        {
          "id": "c11-math-03",
          "number": 3,
          "title": "Trigonometric Functions",
          "level": 11,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "_pNT2pCEEug",
          "youtubeTitle": "Trigonometric Functions One Shot | Class 11th Maths NCERT Solution By Ushank Sir Science and Fun"
        },
        {
          "id": "c11-math-04",
          "number": 4,
          "title": "Complex Numbers and Quadratic Equations",
          "level": 11,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "XoPTYrhGdew",
          "youtubeTitle": "Complex numbers Super One Shot 2024-25 | Class 11th Maths Full Explanation with Ushank Sir"
        },
        {
          "id": "c11-math-05",
          "number": 5,
          "title": "Linear Inequalities",
          "level": 11,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "otz_2spIgq8",
          "youtubeTitle": "Linear Inequalities One Shot 2024-25 | Class 11th Maths NCERT Detailed Explanation with Ushank Sir"
        },
        {
          "id": "c11-math-06",
          "number": 6,
          "title": "Permutations and Combinations",
          "level": 11,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "Y1X_zLptX_E",
          "youtubeTitle": "Permutations And Combinations 🔥 | Full Chapter in ONE SHOT | Chapter 6 | Class 11 Maths"
        },
        {
          "id": "c11-math-07",
          "number": 7,
          "title": "Binomial Theorem",
          "level": 11,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "WLez2q1-GvE",
          "youtubeTitle": "Binomial Theorem One Shot Maths | Class 11th Maths NCERT  Theorem Introduction/Exercise Ushank Sir"
        },
        {
          "id": "c11-math-08",
          "number": 8,
          "title": "Sequences and Series",
          "level": 11,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "TU0rHRQ2wqU",
          "youtubeTitle": "Sequences and Series One Shot Maths | Class 11 Maths Full NCERT Explanation by Ushank Sir"
        },
        {
          "id": "c11-math-09",
          "number": 9,
          "title": "Straight Lines",
          "level": 11,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "hhtTu5imzP4",
          "youtubeTitle": "Class 11 Maths | 30 Most Expected Questions of Straight Lines 🔥| Ushank Sir"
        },
        {
          "id": "c11-math-10",
          "number": 10,
          "title": "Conic Sections",
          "level": 11,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "1VQXjxDN-Zs",
          "youtubeTitle": "CONIC SECTIONS ONE SHOT MATHS | CLASS 11th Maths NCERT Complete Chapter with Ushank Sir"
        },
        {
          "id": "c11-math-11",
          "number": 11,
          "title": "Introduction to Three Dimensional Geometry",
          "level": 11,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "6RQELNCZD1Q",
          "youtubeTitle": "Intro to Three dimensional geometry One shot Maths | Class 11th Maths NCERT with Ushank Sir"
        },
        {
          "id": "c11-math-12",
          "number": 12,
          "title": "Limits and Derivatives",
          "level": 11,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "7cCYGq8Hz74",
          "youtubeTitle": "Limits and Derivatives One Shot Maths | Class 11 Maths NCERT Explanation & Solution with Ushank Sir"
        },
        {
          "id": "c11-math-13",
          "number": 13,
          "title": "Statistics",
          "level": 11,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "4LxrzD-MRBk",
          "youtubeTitle": "Statistics | Full Chapter in ONE SHOT | Chapter 13 | Class 11 Maths 🔥"
        },
        {
          "id": "c11-math-14",
          "number": 14,
          "title": "Probability",
          "level": 11,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "o801dvs3FZw",
          "youtubeTitle": "Probability One Shot Maths Class 11th | NCERT Detail Revision Maths with Ushank Sir"
        }
      ]
    },
    {
      "id": "biology",
      "code": "bio",
      "name": "Biology",
      "chapters": [
        {
          "id": "c11-bio-01",
          "number": 1,
          "title": "The Living World",
          "level": 11,
          "subjectId": "biology",
          "subject": "Biology",
          "youtubeId": "_OThWBqmwvg",
          "youtubeTitle": "The living World Detailed Explanation Class 11th Biology 2024-25 NCERT with Sonam Ma'am"
        },
        {
          "id": "c11-bio-02",
          "number": 2,
          "title": "Biological Classification",
          "level": 11,
          "subjectId": "biology",
          "subject": "Biology",
          "youtubeId": "Eg4JPk2APX8",
          "youtubeTitle": "Biological Classification One Shot with 3D Animation Biology | Class 11th Biology NCERT Sonam Maam"
        },
        {
          "id": "c11-bio-03",
          "number": 3,
          "title": "Plant Kingdom",
          "level": 11,
          "subjectId": "biology",
          "subject": "Biology",
          "youtubeId": "5dVLC_DRcao",
          "youtubeTitle": "PLANT KINGDOM One Shot Biology 2024-25 | Class 11th Biology NCERT Full Chapter with Sonam Maam"
        },
        {
          "id": "c11-bio-04",
          "number": 4,
          "title": "Animal Kingdom",
          "level": 11,
          "subjectId": "biology",
          "subject": "Biology",
          "youtubeId": "cv-NWHb2nxc",
          "youtubeTitle": "Animal Kingdom Biology One Shot 2024-25 | Class 11th Biology NCERT with Sonam maam"
        },
        {
          "id": "c11-bio-05",
          "number": 5,
          "title": "Morphology of Flowering Plants",
          "level": 11,
          "subjectId": "biology",
          "subject": "Biology",
          "youtubeId": "1KNwx2WkJdM",
          "youtubeTitle": "MORPHOLOGY OF FLOWERING PLANTS One Shot | Class 11th Biology NCERT Full Explanation with Sonam Maam"
        },
        {
          "id": "c11-bio-06",
          "number": 6,
          "title": "Anatomy of Flowering Plants",
          "level": 11,
          "subjectId": "biology",
          "subject": "Biology",
          "youtubeId": "hc7n0hsdqAw",
          "youtubeTitle": "Anatomy of Flowering Plant One Shot Biology | Class 11th Biology NCERT Explanation with Sonam maam"
        },
        {
          "id": "c11-bio-07",
          "number": 7,
          "title": "Structural Organisation in Animals",
          "level": 11,
          "subjectId": "biology",
          "subject": "Biology",
          "youtubeId": "OWVyOSE8paA",
          "youtubeTitle": "STRUCTURAL ORGANISATION IN ANIMALS One Shot Biology | Class 11 Biology NCERT Explanation"
        },
        {
          "id": "c11-bio-08",
          "number": 8,
          "title": "Cell: The Unit of Life",
          "level": 11,
          "subjectId": "biology",
          "subject": "Biology",
          "youtubeId": "hJi3S1haN3Y",
          "youtubeTitle": "Cell : The Unit of Life  - Complete Chapter in One Video || Concepts+PYQs || Class 11th NEET"
        },
        {
          "id": "c11-bio-09",
          "number": 9,
          "title": "Biomolecules",
          "level": 11,
          "subjectId": "biology",
          "subject": "Biology",
          "youtubeId": "zTkerTABopw",
          "youtubeTitle": "BIOMOLECULES IN ONE SHOT | CLASS 11TH BIOLOGY | BIOMOLECULES NCERT EXPLANATION | BY SONAM MAAM"
        },
        {
          "id": "c11-bio-10",
          "number": 10,
          "title": "Cell Cycle and Cell Division",
          "level": 11,
          "subjectId": "biology",
          "subject": "Biology",
          "youtubeId": "4DKWmOyPYrg",
          "youtubeTitle": "CELL CYCLE & CELL DIVISION in One Shot - All Theory, Tricks & PYQs Covered | Class 11 | NEET"
        },
        {
          "id": "c11-bio-11",
          "number": 11,
          "title": "Photosynthesis in Higher Plants",
          "level": 11,
          "subjectId": "biology",
          "subject": "Biology",
          "youtubeId": "QlwdDl0wuMQ",
          "youtubeTitle": "PHOTOSYNTHESIS IN HIGHER PLANTS ONE SHOT | CLASS 11 BIOLOGY NCERT EXPLANATION WITH SONAM MAAM"
        },
        {
          "id": "c11-bio-12",
          "number": 12,
          "title": "Respiration in Plants",
          "level": 11,
          "subjectId": "biology",
          "subject": "Biology",
          "youtubeId": "smsJWQ8cAbY",
          "youtubeTitle": "Respiration in Plants | Class 11th Biology  in One shot with Sonam Maam"
        },
        {
          "id": "c11-bio-13",
          "number": 13,
          "title": "Plant Growth and Development",
          "level": 11,
          "subjectId": "biology",
          "subject": "Biology",
          "youtubeId": "0zGfhrb9EEI",
          "youtubeTitle": "Plant Growth and Development One Shot Biology | Class 11th Biology NCERT Explanation with Sonam Maam"
        },
        {
          "id": "c11-bio-14",
          "number": 14,
          "title": "Breathing and Exchange of Gases",
          "level": 11,
          "subjectId": "biology",
          "subject": "Biology",
          "youtubeId": "7xVZTsqT_rQ",
          "youtubeTitle": "Breathing and Exchange of Gases One Shot | Class 11th Biology NCERT Explanation | By Sonam Maam"
        },
        {
          "id": "c11-bio-15",
          "number": 15,
          "title": "Body Fluids and Circulation",
          "level": 11,
          "subjectId": "biology",
          "subject": "Biology",
          "youtubeId": "vkXan07PTMM",
          "youtubeTitle": "Body Fluids and Circulation One Shot Revision Biology | Class 11th Biology NCERT with Sonam Maam"
        },
        {
          "id": "c11-bio-16",
          "number": 16,
          "title": "Excretory Products and their Elimination",
          "level": 11,
          "subjectId": "biology",
          "subject": "Biology",
          "youtubeId": "Al0-Truybi0",
          "youtubeTitle": "Excretory Products and Their Elimination One Shot Revision Biology | Class 11 Biology By Sonam Maam"
        },
        {
          "id": "c11-bio-17",
          "number": 17,
          "title": "Locomotion and Movement",
          "level": 11,
          "subjectId": "biology",
          "subject": "Biology",
          "youtubeId": "i49ynWpTpS0",
          "youtubeTitle": "Locomotion & Movement One SHOT REVISION🔥 | CLASS 11TH BIOLOGY NCERT WITH SONAM MAAM"
        },
        {
          "id": "c11-bio-18",
          "number": 18,
          "title": "Neural Control and Coordination",
          "level": 11,
          "subjectId": "biology",
          "subject": "Biology",
          "youtubeId": "rP9c2SuhSKo",
          "youtubeTitle": "Neural Control and Coordination One Shot 2024-25 | Class 11th Biology NCERT LINE BY LINE SONAM MAAM"
        },
        {
          "id": "c11-bio-19",
          "number": 19,
          "title": "Chemical Coordination and Integration",
          "level": 11,
          "subjectId": "biology",
          "subject": "Biology",
          "youtubeId": "lnsN-W6OVdo",
          "youtubeTitle": "CHEMICAL COORDINATION AND INTEGRATION  in 1 Shot: FULL CHAPTER (Concepts+PYQs) | Prachand NEET"
        }
      ]
    }
  ],
  12: [
    {
      "id": "physics",
      "code": "phy",
      "name": "Physics",
      "chapters": [
        {
          "id": "c12-phy-01",
          "number": 1,
          "title": "Electric Charges and Fields",
          "level": 12,
          "subjectId": "physics",
          "subject": "Physics",
          "youtubeId": "iXHC9Qjl924",
          "youtubeTitle": "ELECTRIC CHARGES AND FIELDS in One Shot - All Concepts & PYQs || NEET Physics Crash Course"
        },
        {
          "id": "c12-phy-02",
          "number": 2,
          "title": "Electrostatic Potential and Capacitance",
          "level": 12,
          "subjectId": "physics",
          "subject": "Physics",
          "youtubeId": "nNhivhwHSRo",
          "youtubeTitle": "Electrostatic Potential And Capacitance Class 12 One Shot🔥| NCERT + PYQs | Physics Chapter 2"
        },
        {
          "id": "c12-phy-03",
          "number": 3,
          "title": "Current Electricity",
          "level": 12,
          "subjectId": "physics",
          "subject": "Physics",
          "youtubeId": "OPlHTsn7lsg",
          "youtubeTitle": "CURRENT ELECTRICITY in One Shot PART 1 - All Concepts, PYQs | NEET Physics Crash Course",
          "pack": {
            "notes": [
              {
                "heading": "1. Ohm’s law, drift velocity & resistivity",
                "points": [
                  "Current I = neAv_d, where v_d is drift velocity and n is free electron density.",
                  "Resistance R = ρL/A; resistivity ρ depends on material and temperature, not dimensions."
                ]
              },
              {
                "heading": "2. Kirchhoff’s rules & Wheatstone bridge",
                "points": [
                  "Junction rule (conservation of charge): sum of currents entering = sum leaving.",
                  "Loop rule (conservation of energy): algebraic sum of potential changes around any closed loop is zero.",
                  "Balanced Wheatstone bridge condition: R₁/R₂ = R₃/R₄."
                ]
              }
            ],
            "quiz": [
              {
                "question": "A wire of resistance R is stretched to double its length (volume constant). Its new resistance is:",
                "options": [
                  "2R",
                  "4R",
                  "R/2",
                  "R/4"
                ],
                "correctIndex": 1,
                "explanation": "L doubles and cross-sectional area A halves, so R' = ρ(2L)/(A/2) = 4R."
              },
              {
                "question": "Kirchhoff’s junction rule is a direct consequence of conservation of:",
                "options": [
                  "Energy",
                  "Momentum",
                  "Charge",
                  "Mass"
                ],
                "correctIndex": 2,
                "explanation": "Charge cannot accumulate at a junction in steady current, so I_in = I_out."
              },
              {
                "question": "In a balanced Wheatstone bridge with R₁ = 10 Ω, R₂ = 20 Ω, R₃ = 15 Ω, what is R₄?",
                "options": [
                  "7.5 Ω",
                  "30 Ω",
                  "25 Ω",
                  "40 Ω"
                ],
                "correctIndex": 1,
                "explanation": "R₁/R₂ = R₃/R₄ ⇒ 10/20 = 15/R₄ ⇒ R₄ = 30 Ω."
              }
            ]
          }
        },
        {
          "id": "c12-phy-04",
          "number": 4,
          "title": "Moving Charges and Magnetism",
          "level": 12,
          "subjectId": "physics",
          "subject": "Physics",
          "youtubeId": "5VLsi3Kql6A",
          "youtubeTitle": "MOVING CHARGES AND MAGNETISM in One Shot || All Concepts, PYQs | NEET Physics Crash Course"
        },
        {
          "id": "c12-phy-05",
          "number": 5,
          "title": "Magnetism and Matter",
          "level": 12,
          "subjectId": "physics",
          "subject": "Physics",
          "youtubeId": "AN0Rd6ALfqw",
          "youtubeTitle": "MAGNETISM AND MATTER in One Shot - All Concepts & PYQs | NEET Physics Crash Course"
        },
        {
          "id": "c12-phy-06",
          "number": 6,
          "title": "Electromagnetic Induction",
          "level": 12,
          "subjectId": "physics",
          "subject": "Physics",
          "youtubeId": "NbMhzKhcaE0",
          "youtubeTitle": "ELECTROMAGNETIC INDUCTION - EMI in One Shot - All Concepts & PYQs | NEET Physics Crash Course"
        },
        {
          "id": "c12-phy-07",
          "number": 7,
          "title": "Alternating Current",
          "level": 12,
          "subjectId": "physics",
          "subject": "Physics",
          "youtubeId": "hLRk0t6m8a8",
          "youtubeTitle": "ALTERNATING CURRENT - AC in One Shot - All Concepts & PYQs | NEET Physics Crash Course"
        },
        {
          "id": "c12-phy-08",
          "number": 8,
          "title": "Electromagnetic Waves",
          "level": 12,
          "subjectId": "physics",
          "subject": "Physics",
          "youtubeId": "ozxCRMct-ko",
          "youtubeTitle": "ELECTROMAGNETIC WAVE - EMW in One Shot - All Concepts & PYQs | NEET Physics Crash Course"
        },
        {
          "id": "c12-phy-09",
          "number": 9,
          "title": "Ray Optics and Optical Instruments",
          "level": 12,
          "subjectId": "physics",
          "subject": "Physics",
          "youtubeId": "aWZrNhD2S3k",
          "youtubeTitle": "Ray Optics And Optical Instruments Class 12 One Shot 🔥 | NCERT + Derivations | Physics Chapter 9"
        },
        {
          "id": "c12-phy-10",
          "number": 10,
          "title": "Wave Optics",
          "level": 12,
          "subjectId": "physics",
          "subject": "Physics",
          "youtubeId": "k8IyQgwDdUk",
          "youtubeTitle": "WAVE OPTICS in 1 Shot : All Concepts & PYQs Covered || JEE Main & Advanced"
        },
        {
          "id": "c12-phy-11",
          "number": 11,
          "title": "Dual Nature of Radiation and Matter",
          "level": 12,
          "subjectId": "physics",
          "subject": "Physics",
          "youtubeId": "OH0syg0zlBU",
          "youtubeTitle": "Dual Nature Of Matter And Radiation Class 12 One Shot 🔥 | NCERT  + PYQ | Physics Chapter 11"
        },
        {
          "id": "c12-phy-12",
          "number": 12,
          "title": "Atoms",
          "level": 12,
          "subjectId": "physics",
          "subject": "Physics",
          "youtubeId": "gLmA8UP1YPU",
          "youtubeTitle": "Atoms and Nuclei Class 12 Physics One Shot 🔥 | NCERT + Numericals | Chapters 12 and 13"
        },
        {
          "id": "c12-phy-13",
          "number": 13,
          "title": "Nuclei",
          "level": 12,
          "subjectId": "physics",
          "subject": "Physics",
          "youtubeId": "gLmA8UP1YPU",
          "youtubeTitle": "Atoms and Nuclei Class 12 Physics One Shot 🔥 | NCERT + Numericals | Chapters 12 and 13"
        },
        {
          "id": "c12-phy-14",
          "number": 14,
          "title": "Semiconductor Electronics",
          "level": 12,
          "subjectId": "physics",
          "subject": "Physics",
          "youtubeId": "rdnWOyqZTy4",
          "youtubeTitle": "SEMICONDUCTOR in One Shot: All Concepts & PYQs Covered |JEE Main & Advanced"
        }
      ]
    },
    {
      "id": "chemistry",
      "code": "chem",
      "name": "Chemistry",
      "chapters": [
        {
          "id": "c12-chem-01",
          "number": 1,
          "title": "Solutions",
          "level": 12,
          "subjectId": "chemistry",
          "subject": "Chemistry",
          "youtubeId": "Vl5Rb7Agd7g",
          "youtubeTitle": "SOLUTIONS in 90 Minutes | BEST for Class 12 Boards"
        },
        {
          "id": "c12-chem-02",
          "number": 2,
          "title": "Electrochemistry",
          "level": 12,
          "subjectId": "chemistry",
          "subject": "Chemistry",
          "youtubeId": "u9Oxgid_aaU",
          "youtubeTitle": "ELECTROCHEMISTRY in One Shot - Full Chapter Revision | Class 12 | JEE Main"
        },
        {
          "id": "c12-chem-03",
          "number": 3,
          "title": "Chemical Kinetics",
          "level": 12,
          "subjectId": "chemistry",
          "subject": "Chemistry",
          "youtubeId": "TJrnf7Woh9k",
          "youtubeTitle": "Chemical Kinetics Class 12 One Shot 🔥| All Concepts + NCERT + PYQs | Chemistry Chapter 3"
        },
        {
          "id": "c12-chem-04",
          "number": 4,
          "title": "The d- and f-Block Elements",
          "level": 12,
          "subjectId": "chemistry",
          "subject": "Chemistry",
          "youtubeId": "jkvPgY1GPIU",
          "youtubeTitle": "D & F Block Elements One Shot | Chemistry | Class 12th Boards"
        },
        {
          "id": "c12-chem-05",
          "number": 5,
          "title": "Coordination Compounds",
          "level": 12,
          "subjectId": "chemistry",
          "subject": "Chemistry",
          "youtubeId": "REJPwUQDjxA",
          "youtubeTitle": "Coordination Compounds in One Shot (Part 1) : Class 12th NEET | All PYQs, Tips & Tricks"
        },
        {
          "id": "c12-chem-06",
          "number": 6,
          "title": "Haloalkanes and Haloarenes",
          "level": 12,
          "subjectId": "chemistry",
          "subject": "Chemistry",
          "youtubeId": "0_FOCIZiljw",
          "youtubeTitle": "Haloalkanes and Haloarenes One Shot | Chemistry | Class 12th Boards"
        },
        {
          "id": "c12-chem-07",
          "number": 7,
          "title": "Alcohols, Phenols and Ethers",
          "level": 12,
          "subjectId": "chemistry",
          "subject": "Chemistry",
          "youtubeId": "slkIdffX7dQ",
          "youtubeTitle": "Alcohols Phenols And Ethers | Chemistry | Class 12th Boards"
        },
        {
          "id": "c12-chem-08",
          "number": 8,
          "title": "Aldehydes, Ketones and Carboxylic Acids",
          "level": 12,
          "subjectId": "chemistry",
          "subject": "Chemistry",
          "youtubeId": "bIAwzxDGEgA",
          "youtubeTitle": "Aldehydes, Ketones And Carboxylic Acid One Shot | Chemistry | Class 12th Boards"
        },
        {
          "id": "c12-chem-09",
          "number": 9,
          "title": "Amines",
          "level": 12,
          "subjectId": "chemistry",
          "subject": "Chemistry",
          "youtubeId": "eBQ8J37A1Dw",
          "youtubeTitle": "AMINES in One Shot - All Concepts, Tricks & PYQs | Class 12 | NEET"
        },
        {
          "id": "c12-chem-10",
          "number": 10,
          "title": "Biomolecules",
          "level": 12,
          "subjectId": "chemistry",
          "subject": "Chemistry",
          "youtubeId": "gle54Yb1Q34",
          "youtubeTitle": "Biomolecules Class 12 Chemistry | NCERT Chapter 14 | One Shot |CBSE NEET JEE"
        }
      ]
    },
    {
      "id": "mathematics",
      "code": "math",
      "name": "Mathematics",
      "chapters": [
        {
          "id": "c12-math-01",
          "number": 1,
          "title": "Relations and Functions",
          "level": 12,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "NKth1h8pr7s",
          "youtubeTitle": "RELATIONS & FUNCTIONS in One Shot: All Concepts & PYQs Covered | JEE Main & Advanced"
        },
        {
          "id": "c12-math-02",
          "number": 2,
          "title": "Inverse Trigonometric Functions",
          "level": 12,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "rdWRwY2kEXI",
          "youtubeTitle": "INVERSE TRIGONOMETRIC FUNCTIONS in One Shot: All Concepts & PYQs Covered | JEE Main & Advanced"
        },
        {
          "id": "c12-math-03",
          "number": 3,
          "title": "Matrices",
          "level": 12,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "2YFQIFQmPmw",
          "youtubeTitle": "MATRICES in One Shot: All Concepts & PYQs Covered | JEE Main & Advanced"
        },
        {
          "id": "c12-math-04",
          "number": 4,
          "title": "Determinants",
          "level": 12,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "uhq_WUNlvh8",
          "youtubeTitle": "Manzil 2026: DETERMINANTS in One Shot: All Concepts & PYQs Covered | JEE Main & Advanced"
        },
        {
          "id": "c12-math-05",
          "number": 5,
          "title": "Continuity and Differentiability",
          "level": 12,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "PBg4P0XFtXo",
          "youtubeTitle": "Continuity And Differentiability Class 12 One Shot 🔥| NCERT Revision | Maths Chapter 5 | VIJETA 2026"
        },
        {
          "id": "c12-math-06",
          "number": 6,
          "title": "Application of Derivatives",
          "level": 12,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "m2TSPZOTw50",
          "youtubeTitle": "Application Of Derivatives Class 12 One Shot | NCERT Revision | Maths Chapter 6 | VIJETA 2026"
        },
        {
          "id": "c12-math-07",
          "number": 7,
          "title": "Integrals",
          "level": 12,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "A66Yodj_DUM",
          "youtubeTitle": "Integrals One Shot | Maths | Class 12th Boards"
        },
        {
          "id": "c12-math-08",
          "number": 8,
          "title": "Application of Integrals",
          "level": 12,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "YAdRd9ErCz8",
          "youtubeTitle": "Application of Integration 12 One Shot 🔥 | NCERT Revision | Maths Chapter 8 | VIJETA 2026"
        },
        {
          "id": "c12-math-09",
          "number": 9,
          "title": "Differential Equations",
          "level": 12,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "H1FKKjz8hsw",
          "youtubeTitle": "DIFFERENTIAL EQUATION in One Shot: All Concepts & PYQs Covered | JEE Main & Advanced"
        },
        {
          "id": "c12-math-10",
          "number": 10,
          "title": "Vector Algebra",
          "level": 12,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "cS64-wAFDuI",
          "youtubeTitle": "VECTORS in One Shot: All Concepts & PYQs Covered | JEE Main & Advanced"
        },
        {
          "id": "c12-math-11",
          "number": 11,
          "title": "Three Dimensional Geometry",
          "level": 12,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "7v2vYv6Pl7g",
          "youtubeTitle": "THREE-DIMENSIONAL GEOMETRY in One Shot: All Concepts & PYQs Covered | JEE Main & Advanced"
        },
        {
          "id": "c12-math-12",
          "number": 12,
          "title": "Linear Programming",
          "level": 12,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "ftSbCp2i1y4",
          "youtubeTitle": "Linear Programming Class 12 One Shot 🔥 | NCERT Revision | Maths Chapter 12 | VIJETA 2026"
        },
        {
          "id": "c12-math-13",
          "number": 13,
          "title": "Probability",
          "level": 12,
          "subjectId": "mathematics",
          "subject": "Mathematics",
          "youtubeId": "oqQDUjpI4BU",
          "youtubeTitle": "Probability Class 12 One Shot 🔥 | NCERT Revision | Maths Chapter 13 | VIJETA 2026"
        }
      ]
    },
    {
      "id": "biology",
      "code": "bio",
      "name": "Biology",
      "chapters": [
        {
          "id": "c12-bio-01",
          "number": 1,
          "title": "Sexual Reproduction in Flowering Plants",
          "level": 12,
          "subjectId": "biology",
          "subject": "Biology",
          "youtubeId": "KC6-_8jajc4",
          "youtubeTitle": "SEXUAL REPRODUCTION IN FLOWERING PLANTS in 50 Minutes | Full Chapter Revision | Class 12th NEET"
        },
        {
          "id": "c12-bio-02",
          "number": 2,
          "title": "Human Reproduction",
          "level": 12,
          "subjectId": "biology",
          "subject": "Biology",
          "youtubeId": "Ckc0gS9Kvrg",
          "youtubeTitle": "HUMAN REPRODUCTION in ONE SHOT | All Concepts & PYQs | Basics to Advanced | Class 12 NEET"
        },
        {
          "id": "c12-bio-03",
          "number": 3,
          "title": "Reproductive Health",
          "level": 12,
          "subjectId": "biology",
          "subject": "Biology",
          "youtubeId": "EsnYNvvAUTA",
          "youtubeTitle": "REPRODUCTIVE HEALTH in ONE SHOT | All Concept & PYQ | Basics to Advanced | Class 12 NEET"
        },
        {
          "id": "c12-bio-04",
          "number": 4,
          "title": "Principles of Inheritance and Variation",
          "level": 12,
          "subjectId": "biology",
          "subject": "Biology",
          "youtubeId": "j2m4hkOJR2M",
          "youtubeTitle": "PRINCIPLES OF INHERITANCE AND VARIATION in 46 Minutes | Full Chapter Revision | Class 12th NEET"
        },
        {
          "id": "c12-bio-05",
          "number": 5,
          "title": "Molecular Basis of Inheritance",
          "level": 12,
          "subjectId": "biology",
          "subject": "Biology",
          "youtubeId": "0S5jWfsPTQE",
          "youtubeTitle": "MOLECULAR BASIS OF INHERITANCE in 65 Minutes | Full Chapter Revision | Class 12th NEET"
        },
        {
          "id": "c12-bio-06",
          "number": 6,
          "title": "Evolution",
          "level": 12,
          "subjectId": "biology",
          "subject": "Biology",
          "youtubeId": "x3U83f9eFSo",
          "youtubeTitle": "Evolution in ONE SHOT | All Concept & PYQ | Basic to Advanced | Class 12 NEET"
        },
        {
          "id": "c12-bio-07",
          "number": 7,
          "title": "Human Health and Disease",
          "level": 12,
          "subjectId": "biology",
          "subject": "Biology",
          "youtubeId": "sNpUnG4R95Y",
          "youtubeTitle": "Human Health & Diseases in ONE SHOT | All Concept & PYQ | Basics to Advanced | Class 12 NEET"
        },
        {
          "id": "c12-bio-08",
          "number": 8,
          "title": "Microbes in Human Welfare",
          "level": 12,
          "subjectId": "biology",
          "subject": "Biology",
          "youtubeId": "8FhTO63szck",
          "youtubeTitle": "MICROBES IN HUMAN WELFARE in 37 Minutes | Full Chapter Revision | Class 12th NEET"
        },
        {
          "id": "c12-bio-09",
          "number": 9,
          "title": "Biotechnology: Principles and Processes",
          "level": 12,
          "subjectId": "biology",
          "subject": "Biology",
          "youtubeId": "ePiPYMeakW0",
          "youtubeTitle": "BIOTECHNOLOGY : PRINCIPLES AND PROCESSES in One Shot - All Theory, Tricks & PYQs | Class 12 | NEET"
        },
        {
          "id": "c12-bio-10",
          "number": 10,
          "title": "Biotechnology and its Applications",
          "level": 12,
          "subjectId": "biology",
          "subject": "Biology",
          "youtubeId": "C9MmxQ7AgwA",
          "youtubeTitle": "Biotechnology Principle & Process in ONE SHOT | All Concept & PYQ | Basic to Advance | Class 12 NEET"
        },
        {
          "id": "c12-bio-11",
          "number": 11,
          "title": "Organisms and Populations",
          "level": 12,
          "subjectId": "biology",
          "subject": "Biology",
          "youtubeId": "7qF6ezrNz1c",
          "youtubeTitle": "ORGANISMS AND POPULATION in 58 Minutes | Full Chapter Revision | Class 12th NEET"
        },
        {
          "id": "c12-bio-12",
          "number": 12,
          "title": "Ecosystem",
          "level": 12,
          "subjectId": "biology",
          "subject": "Biology",
          "youtubeId": "Ze4HTUo_wSs",
          "youtubeTitle": "Ecosystem in 38 Minutes | Full Chapter Revision | Class 12th NEET"
        },
        {
          "id": "c12-bio-13",
          "number": 13,
          "title": "Biodiversity and Conservation",
          "level": 12,
          "subjectId": "biology",
          "subject": "Biology",
          "youtubeId": "d46krlK-pdU",
          "youtubeTitle": "BIODIVERSITY AND CONSERVATION in 48 Minutes | Full Chapter Revision | Class 12th NEET"
        }
      ]
    }
  ],
};

export const DAILY_QUESTIONS: DailyQuestion[] = [
  {
    "id": "dq-8-01",
    "level": 8,
    "subject": "Science",
    "chapterTitle": "Friction",
    "question": "Which force slows a sliding box?",
    "options": [
      "Magnetism",
      "Friction",
      "Buoyancy",
      "Tension"
    ],
    "correctIndex": 1,
    "explanation": "Friction always acts against sliding."
  },
  {
    "id": "dq-8-02",
    "level": 8,
    "subject": "Science",
    "chapterTitle": "Sound",
    "question": "Sound cannot travel through:",
    "options": [
      "Water",
      "Steel",
      "Vacuum",
      "Air"
    ],
    "correctIndex": 2,
    "explanation": "Sound needs particles to carry it."
  },
  {
    "id": "dq-8-03",
    "level": 8,
    "subject": "Mathematics",
    "chapterTitle": "Squares and Square Roots",
    "question": "What is 12 squared?",
    "options": [
      "124",
      "144",
      "122",
      "142"
    ],
    "correctIndex": 1,
    "explanation": "12 × 12 = 144."
  },
  {
    "id": "dq-8-04",
    "level": 8,
    "subject": "Science",
    "chapterTitle": "Microorganisms: Friend and Foe",
    "question": "Which microorganism makes curd?",
    "options": [
      "Lactobacillus",
      "Rhizobium",
      "Yeast",
      "Amoeba"
    ],
    "correctIndex": 0,
    "explanation": "Lactobacillus turns milk into curd."
  },
  {
    "id": "dq-8-05",
    "level": 8,
    "subject": "Mathematics",
    "chapterTitle": "Comparing Quantities",
    "question": "What is 15% of 200?",
    "options": [
      "15",
      "20",
      "30",
      "45"
    ],
    "correctIndex": 2,
    "explanation": "200 × 15 ÷ 100 = 30."
  },
  {
    "id": "dq-8-06",
    "level": 8,
    "subject": "Science",
    "chapterTitle": "Force and Pressure",
    "question": "The SI unit of pressure is:",
    "options": [
      "Newton",
      "Joule",
      "Watt",
      "Pascal"
    ],
    "correctIndex": 3,
    "explanation": "One pascal is one newton per square metre."
  },
  {
    "id": "dq-8-07",
    "level": 8,
    "subject": "Mathematics",
    "chapterTitle": "Cubes and Cube Roots",
    "question": "The cube root of 64 is:",
    "options": [
      "4",
      "6",
      "8",
      "16"
    ],
    "correctIndex": 0,
    "explanation": "4 × 4 × 4 = 64."
  },
  {
    "id": "dq-9-01",
    "level": 9,
    "subject": "Science",
    "chapterTitle": "Motion",
    "question": "A car moves 100 m in 20 s. Its average speed is:",
    "options": [
      "2 m/s",
      "5 m/s",
      "20 m/s",
      "80 m/s"
    ],
    "correctIndex": 1,
    "explanation": "100 ÷ 20 = 5 m/s."
  },
  {
    "id": "dq-9-02",
    "level": 9,
    "subject": "Science",
    "chapterTitle": "The Fundamental Unit of Life",
    "question": "Which part is called the powerhouse of the cell?",
    "options": [
      "Nucleus",
      "Ribosome",
      "Mitochondrion",
      "Vacuole"
    ],
    "correctIndex": 2,
    "explanation": "Mitochondria release energy for the cell."
  },
  {
    "id": "dq-9-03",
    "level": 9,
    "subject": "Science",
    "chapterTitle": "Force and Laws of Motion",
    "question": "F = ma. A 2 kg object speeds up at 3 m/s². The force is:",
    "options": [
      "1.5 N",
      "5 N",
      "6 N",
      "9 N"
    ],
    "correctIndex": 2,
    "explanation": "2 × 3 = 6 N."
  },
  {
    "id": "dq-9-04",
    "level": 9,
    "subject": "Mathematics",
    "chapterTitle": "Number Systems",
    "question": "Which number is irrational?",
    "options": [
      "√9",
      "√2",
      "0.5",
      "3/4"
    ],
    "correctIndex": 1,
    "explanation": "√2 cannot be written as a fraction."
  },
  {
    "id": "dq-9-05",
    "level": 9,
    "subject": "Mathematics",
    "chapterTitle": "Lines and Angles",
    "question": "The angles of a triangle add up to:",
    "options": [
      "90°",
      "180°",
      "270°",
      "360°"
    ],
    "correctIndex": 1,
    "explanation": "Always 180° on a flat surface."
  },
  {
    "id": "dq-9-06",
    "level": 9,
    "subject": "Science",
    "chapterTitle": "Structure of the Atom",
    "question": "A proton's charge is:",
    "options": [
      "Positive",
      "Negative",
      "Zero",
      "Changing"
    ],
    "correctIndex": 0,
    "explanation": "Protons are positive, electrons negative."
  },
  {
    "id": "dq-9-07",
    "level": 9,
    "subject": "Mathematics",
    "chapterTitle": "Heron's Formula",
    "question": "Area of a circle with radius r is:",
    "options": [
      "2πr",
      "πr²",
      "πd",
      "4πr²"
    ],
    "correctIndex": 1,
    "explanation": "2πr is the circumference; πr² is the area."
  },
  {
    "id": "dq-10-01",
    "level": 10,
    "subject": "Science",
    "chapterTitle": "Acids, Bases and Salts",
    "question": "The pH of a neutral solution at 25 °C is:",
    "options": [
      "0",
      "5",
      "7",
      "14"
    ],
    "correctIndex": 2,
    "explanation": "Below 7 is acidic, above 7 is basic."
  },
  {
    "id": "dq-10-02",
    "level": 10,
    "subject": "Mathematics",
    "chapterTitle": "Quadratic Equations",
    "question": "The roots of x² − 5x + 6 = 0 are:",
    "options": [
      "1 and 6",
      "2 and 3",
      "−2 and −3",
      "5 and 6"
    ],
    "correctIndex": 1,
    "explanation": "2 + 3 = 5 and 2 × 3 = 6."
  },
  {
    "id": "dq-10-03",
    "level": 10,
    "subject": "Science",
    "chapterTitle": "Electricity",
    "question": "Ohm's law: V = 12 V, R = 4 Ω. The current is:",
    "options": [
      "3 A",
      "8 A",
      "16 A",
      "48 A"
    ],
    "correctIndex": 0,
    "explanation": "I = V ÷ R = 3 A."
  },
  {
    "id": "dq-10-04",
    "level": 10,
    "subject": "Science",
    "chapterTitle": "Life Processes",
    "question": "Where does photosynthesis happen?",
    "options": [
      "Mitochondria",
      "Nucleus",
      "Chloroplast",
      "Ribosome"
    ],
    "correctIndex": 2,
    "explanation": "Chloroplasts hold chlorophyll."
  },
  {
    "id": "dq-10-05",
    "level": 10,
    "subject": "Mathematics",
    "chapterTitle": "Introduction to Trigonometry",
    "question": "sin 30° equals:",
    "options": [
      "0",
      "1/2",
      "√3/2",
      "1"
    ],
    "correctIndex": 1,
    "explanation": "sin 30° = 1/2."
  },
  {
    "id": "dq-10-06",
    "level": 10,
    "subject": "Science",
    "chapterTitle": "Chemical Reactions and Equations",
    "question": "Rusting of iron is an example of:",
    "options": [
      "Corrosion",
      "Melting",
      "Sublimation",
      "Neutralisation"
    ],
    "correctIndex": 0,
    "explanation": "Iron reacts with oxygen and moisture."
  },
  {
    "id": "dq-10-07",
    "level": 10,
    "subject": "Mathematics",
    "chapterTitle": "Real Numbers",
    "question": "The HCF of 12 and 18 is:",
    "options": [
      "2",
      "3",
      "6",
      "36"
    ],
    "correctIndex": 2,
    "explanation": "6 is the largest number dividing both."
  },
  {
    "id": "dq-11-01",
    "level": 11,
    "subject": "Mathematics",
    "chapterTitle": "Limits and Derivatives",
    "question": "The derivative of x² is:",
    "options": [
      "x",
      "2x",
      "x³/3",
      "2"
    ],
    "correctIndex": 1,
    "explanation": "Bring down the power: 2x."
  },
  {
    "id": "dq-11-02",
    "level": 11,
    "subject": "Physics",
    "chapterTitle": "Units and Measurements",
    "question": "The dimensional formula of force is:",
    "options": [
      "MLT⁻¹",
      "MLT⁻²",
      "ML²T⁻²",
      "M²LT"
    ],
    "correctIndex": 1,
    "explanation": "Force = mass × acceleration."
  },
  {
    "id": "dq-11-03",
    "level": 11,
    "subject": "Chemistry",
    "chapterTitle": "Some Basic Concepts of Chemistry",
    "question": "One mole contains about how many particles?",
    "options": [
      "6.022 × 10²³",
      "3 × 10⁸",
      "9.8",
      "1.6 × 10⁻¹⁹"
    ],
    "correctIndex": 0,
    "explanation": "This is Avogadro's number."
  },
  {
    "id": "dq-11-04",
    "level": 11,
    "subject": "Physics",
    "chapterTitle": "Motion in a Straight Line",
    "question": "At the top of a vertical throw, velocity is:",
    "options": [
      "Maximum",
      "Zero",
      "9.8 m/s",
      "Constant"
    ],
    "correctIndex": 1,
    "explanation": "It stops for an instant before falling."
  },
  {
    "id": "dq-11-05",
    "level": 11,
    "subject": "Mathematics",
    "chapterTitle": "Trigonometric Functions",
    "question": "sin²θ + cos²θ equals:",
    "options": [
      "0",
      "1",
      "2",
      "tan θ"
    ],
    "correctIndex": 1,
    "explanation": "The basic trigonometric identity."
  },
  {
    "id": "dq-11-06",
    "level": 11,
    "subject": "Chemistry",
    "chapterTitle": "Structure of Atom",
    "question": "Which quantum number gives the main shell?",
    "options": [
      "n",
      "l",
      "m",
      "s"
    ],
    "correctIndex": 0,
    "explanation": "n is the principal quantum number."
  },
  {
    "id": "dq-11-07",
    "level": 11,
    "subject": "Physics",
    "chapterTitle": "Motion in a Plane",
    "question": "Which is a vector?",
    "options": [
      "Mass",
      "Speed",
      "Velocity",
      "Energy"
    ],
    "correctIndex": 2,
    "explanation": "Velocity has direction as well as size."
  },
  {
    "id": "dq-12-01",
    "level": 12,
    "subject": "Mathematics",
    "chapterTitle": "Integrals",
    "question": "The integral of 1/x (x > 0) is:",
    "options": [
      "x",
      "ln x + C",
      "−1/x² + C",
      "eˣ + C"
    ],
    "correctIndex": 1,
    "explanation": "The derivative of ln x is 1/x."
  },
  {
    "id": "dq-12-02",
    "level": 12,
    "subject": "Physics",
    "chapterTitle": "Electrostatic Potential and Capacitance",
    "question": "The SI unit of capacitance is:",
    "options": [
      "Henry",
      "Tesla",
      "Farad",
      "Weber"
    ],
    "correctIndex": 2,
    "explanation": "One farad is one coulomb per volt."
  },
  {
    "id": "dq-12-03",
    "level": 12,
    "subject": "Biology",
    "chapterTitle": "Molecular Basis of Inheritance",
    "question": "DNA has thymine. RNA has instead:",
    "options": [
      "Adenine",
      "Uracil",
      "Guanine",
      "Cytosine"
    ],
    "correctIndex": 1,
    "explanation": "RNA uses uracil in place of thymine."
  },
  {
    "id": "dq-12-04",
    "level": 12,
    "subject": "Mathematics",
    "chapterTitle": "Determinants",
    "question": "The determinant of a 2×2 identity matrix is:",
    "options": [
      "0",
      "1",
      "2",
      "4"
    ],
    "correctIndex": 1,
    "explanation": "1 × 1 − 0 × 0 = 1."
  },
  {
    "id": "dq-12-05",
    "level": 12,
    "subject": "Physics",
    "chapterTitle": "Electric Charges and Fields",
    "question": "Electric field inside a charged conductor at rest is:",
    "options": [
      "Maximum",
      "Zero",
      "Infinite",
      "Changing"
    ],
    "correctIndex": 1,
    "explanation": "Charges rearrange until the field inside is zero."
  },
  {
    "id": "dq-12-06",
    "level": 12,
    "subject": "Mathematics",
    "chapterTitle": "Probability",
    "question": "Two fair coins are tossed. Probability of two heads:",
    "options": [
      "1/2",
      "1/3",
      "1/4",
      "3/4"
    ],
    "correctIndex": 2,
    "explanation": "1/2 × 1/2 = 1/4."
  },
  {
    "id": "dq-12-07",
    "level": 12,
    "subject": "Chemistry",
    "chapterTitle": "Chemical Kinetics",
    "question": "A catalyst speeds a reaction by lowering:",
    "options": [
      "Temperature",
      "Activation energy",
      "Mass",
      "Pressure"
    ],
    "correctIndex": 1,
    "explanation": "It offers an easier path."
  }
];

export const SAMPLE_CHALKBOARD_EXAMPLES: SampleChalkboardExample[] = [
  {
    "id": "cb-c8-pressure",
    "level": 8,
    "subject": "Science",
    "prompt": "A force of 150 N acts on an area of 0.5 m². Calculate the pressure exerted.",
    "solution": {
      "given": [
        "Force (F) = 150 N",
        "Area (A) = 0.5 m²"
      ],
      "formula": "Pressure (P) = Force (F) ÷ Area (A)",
      "steps": [
        {
          "board": "P = 150 ÷ 0.5",
          "say": "Substitute Force 150 Newton and Area 0.5 square metre into the formula."
        },
        {
          "board": "P = 150 × 2 = 300 N/m²",
          "say": "Dividing by 0.5 is the same as multiplying by 2, which gives 300."
        },
        {
          "board": "P = 300 Pa",
          "say": "One Newton per square metre equals one Pascal, so pressure is 300 Pascal."
        }
      ],
      "answer": "300 Pa",
      "tip": "Smaller area for the same force produces higher pressure — that is why sharp knives cut easily."
    }
  },
  {
    "id": "cb-c8-linear-eq",
    "level": 8,
    "subject": "Mathematics",
    "prompt": "Solve the linear equation: 3x − 7 = x + 9",
    "solution": {
      "given": [
        "Equation: 3x − 7 = x + 9"
      ],
      "formula": "Transpose variable terms to LHS and constants to RHS",
      "steps": [
        {
          "board": "3x − x = 9 + 7",
          "say": "Bring x to the left side as minus x, and take minus 7 to the right side as plus 7."
        },
        {
          "board": "2x = 16",
          "say": "Simplify both sides: 3x minus x is 2x, and 9 plus 7 is 16."
        },
        {
          "board": "x = 16 ÷ 2 = 8",
          "say": "Divide 16 by 2 to get x equals 8."
        }
      ],
      "answer": "x = 8",
      "tip": "Quick check: LHS = 3(8) − 7 = 17, RHS = 8 + 9 = 17. Both match!"
    }
  },
  {
    "id": "cb-c8-ci",
    "level": 8,
    "subject": "Mathematics",
    "prompt": "Find the compound interest on ₹5,000 for 2 years at 10% per annum compounded annually.",
    "solution": {
      "given": [
        "Principal (P) = ₹5,000",
        "Rate (R) = 10% p.a.",
        "Time (n) = 2 years"
      ],
      "formula": "A = P(1 + R/100)ⁿ,  CI = A − P",
      "steps": [
        {
          "board": "A = 5000 × (1 + 10/100)²",
          "say": "Write the compound amount formula with P = 5000, R = 10, and n = 2."
        },
        {
          "board": "A = 5000 × (1.1)² = 5000 × 1.21",
          "say": "1 plus 0.1 is 1.1, and 1.1 squared is 1.21."
        },
        {
          "board": "A = ₹6,050",
          "say": "Multiplying 5000 by 1.21 gives an amount of 6,050 rupees."
        },
        {
          "board": "CI = 6050 − 5000 = ₹1,050",
          "say": "Subtract principal 5,000 from amount 6,050 to get compound interest 1,050 rupees."
        }
      ],
      "answer": "₹1,050",
      "tip": "Notice CI (₹1,050) is ₹50 more than Simple Interest (₹1,000) because year 2 earns 10% interest on year 1 interest (₹500)."
    }
  },
  {
    "id": "cb-c9-force",
    "level": 9,
    "subject": "Science",
    "prompt": "A car of mass 1,000 kg accelerates uniformly from 10 m/s to 22 m/s in 6 seconds. Find the net force.",
    "solution": {
      "given": [
        "m = 1000 kg",
        "u = 10 m/s",
        "v = 22 m/s",
        "t = 6 s"
      ],
      "formula": "a = (v − u)/t,  F = m × a",
      "steps": [
        {
          "board": "a = (22 − 10) / 6 = 12 / 6 = 2 m/s²",
          "say": "First find acceleration: 22 minus 10 is 12, divided by 6 seconds gives 2 metre per second squared."
        },
        {
          "board": "F = 1000 × 2 = 2000 N",
          "say": "Multiply mass 1000 kg by acceleration 2 to get 2000 Newton."
        }
      ],
      "answer": "2,000 N",
      "tip": "Always convert km/h to m/s (multiply by 5/18) before using F = ma."
    }
  },
  {
    "id": "cb-c10-ohms-law",
    "level": 10,
    "subject": "Science",
    "prompt": "Two resistors of 6 Ω and 12 Ω are connected in parallel across a 12 V battery. Find the total current.",
    "solution": {
      "given": [
        "R₁ = 6 Ω",
        "R₂ = 12 Ω",
        "V = 12 V (parallel)"
      ],
      "formula": "1/R_p = 1/R₁ + 1/R₂,  I = V / R_p",
      "steps": [
        {
          "board": "1/R_p = 1/6 + 1/12 = (2 + 1)/12 = 3/12 = 1/4",
          "say": "Add reciprocals of 6 and 12 to get 3 by 12, which simplifies to 1 by 4."
        },
        {
          "board": "R_p = 4 Ω",
          "say": "Invert 1 by 4 to get equivalent parallel resistance 4 ohms."
        },
        {
          "board": "I = V / R_p = 12 / 4 = 3 A",
          "say": "Apply Ohm’s law: 12 volts divided by 4 ohms equals 3 amperes."
        }
      ],
      "answer": "3 A",
      "tip": "In parallel, equivalent resistance is always smaller than the smallest individual resistor (4 Ω < 6 Ω)."
    }
  },
  {
    "id": "cb-c10-quadratic",
    "level": 10,
    "subject": "Mathematics",
    "prompt": "Find the roots of the quadratic equation: x² − 7x + 12 = 0",
    "solution": {
      "given": [
        "Equation: x² − 7x + 12 = 0 (a = 1, b = −7, c = 12)"
      ],
      "formula": "Split the middle term: p + q = −7 and p × q = 12",
      "steps": [
        {
          "board": "x² − 4x − 3x + 12 = 0",
          "say": "Since minus 4 plus minus 3 is minus 7, and their product is 12, split minus 7x into minus 4x and minus 3x."
        },
        {
          "board": "x(x − 4) − 3(x − 4) = 0",
          "say": "Factor out x from the first two terms and minus 3 from the last two."
        },
        {
          "board": "(x − 3)(x − 4) = 0",
          "say": "Take the common binomial factor x minus 4."
        },
        {
          "board": "x = 3  or  x = 4",
          "say": "Setting each factor to zero gives the roots x = 3 and x = 4."
        }
      ],
      "answer": "x = 3, 4",
      "tip": "Check sum of roots = 3 + 4 = 7 = −b/a, and product = 3 × 4 = 12 = c/a."
    }
  }
];

export function getSubjectsForLevel(level: ClassLevel): ClassSubject[] {
  return CLASS_SUBJECTS_BY_LEVEL[level] ?? [];
}

export function getChaptersForSubject(level: ClassLevel, subjectId: string): ClassChapter[] {
  const subject = getSubjectsForLevel(level).find((s) => s.id === subjectId);
  return subject?.chapters ?? [];
}

export function findChapterById(chapterId: string): ClassChapter | undefined {
  for (const level of CLASS_LEVELS) {
    for (const subject of getSubjectsForLevel(level)) {
      const found = subject.chapters.find((c) => c.id === chapterId);
      if (found) return found;
    }
  }
  return undefined;
}

export function getChapterPack(chapterId: string): ChapterPack | undefined {
  return PREBUILT_CHAPTER_PACKS[chapterId] ?? findChapterById(chapterId)?.pack;
}

export function getChapterVideos(chapterId: string): ChapterVideo[] {
  return CHAPTER_VIDEOS[chapterId] ?? [];
}

export function getDailyQuestionForLevel(
  level: ClassLevel,
  date: Date = new Date()
): DailyQuestion | undefined {
  const list = DAILY_QUESTIONS.filter((q) => q.level === level);
  if (list.length === 0) return undefined;
  const dayIndex = Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000
  );
  return list[dayIndex % list.length];
}
