/* Music and sound effects of the Temple. Real recordings, all CC0 (public domain): sound/CREDITS.md. The list below is written by sound/build.py.
   This file listens to the pictures: the engine reports each cut, hit, step and throw, so a sound comes in the same moment as the movement.
   Loaded after art.js and before app.js. The app calls: TempleSound.set({music, sfx}), .ui(kind), .talk(true or false). Without this file the page still works. */
(function (root) {
  "use strict";
  /*LIST*/
  const LIST = {
    "sword": {"g": 1, "cuts": [[1.75, 0, 6048], [1.82, 6048, 5712], [1.31, 11760, 7056], [2.12, 18816, 7392], [1.46, 26208, 6384], [1.55, 32592, 6384], [1.55, 38976, 6384], [1.4, 45360, 4368], [1.14, 49728, 5712], [1.71, 55440, 5040], [1.5, 60480, 5376], [0.67, 65856, 6384], [2.19, 72240, 5376], [0.86, 77616, 4388], [1.67, 82004, 7056], [2.51, 89060, 5376], [0.52, 94436, 4022], [1.96, 98458, 6384], [2.45, 104842, 4704], [1.97, 109546, 6720], [4.04, 116266, 6582], [9.08, 122848, 9744], [8.85, 132592, 10080], [12.23, 142672, 10080], [5.03, 152752, 4704], [7.63, 157456, 9744], [0.97, 167200, 4022], [1.94, 171222, 5376], [4.2, 176598, 4704], [2.65, 181302, 8160], [3.2, 189462, 5850], [3.7, 195312, 5376], [3.36, 200688, 6582], [1.15, 207270, 3360], [2.19, 210630, 5712]]},
    "stick": {"g": 1, "cuts": [[1.1, 0, 5485], [1.24, 5485, 9072], [1.14, 14557, 8064], [0.56, 22621, 10416], [7.79, 33037, 5119], [12.36, 38156, 6216], [10.52, 44372, 6216], [11.03, 50588, 5119], [0.58, 55707, 4704], [3.87, 60411, 4388], [2.35, 64799, 4388], [2.46, 69187, 4368], [2.8, 73555, 4388], [2.36, 77943, 4368], [5.12, 82311, 4388], [1.22, 86699, 4022], [1.93, 90721, 4368], [0.75, 95089, 5040], [0.82, 100129, 4022], [0.81, 104151, 17010]]},
    "clash": {"g": 1, "cuts": [[1.12, 0, 17553], [0.45, 17553, 27552], [1.51, 45105, 8410], [1.92, 53515, 17553], [1.82, 71068, 18650], [1.69, 89718, 21210], [2.21, 110928, 19382], [2.51, 130310, 17188], [2.62, 147498, 21210], [1.19, 168708, 18480], [3.06, 187188, 13530], [6.82, 200718, 23770], [1.05, 224488, 20496], [1.04, 244984, 11088], [1.78, 256072, 10239], [1.58, 266311, 12432], [3.62, 278743, 7679], [4.66, 286422, 24136], [0.9, 310558, 11088], [0.89, 321646, 10080], [3.39, 331726, 8776], [3.14, 340502, 8410], [2.59, 348912, 7679], [2.29, 356591, 9142], [1.17, 365733, 9142], [2.42, 374875, 8410], [8.44, 383285, 20479], [2.91, 403764, 7313], [1.12, 411077, 8400], [1.01, 419477, 7392], [1.0, 426869, 9744], [0.9, 436613, 20832], [2.39, 457445, 5850], [2.88, 463295, 18816], [3.5, 482111, 6948], [4.46, 489059, 17919], [0.86, 506978, 10080], [4.05, 517058, 9873], [0.66, 526931, 8045], [14.91, 534976, 17808], [1.66, 552784, 10416], [10.44, 563200, 6582], [10.04, 569782, 13440], [3.15, 583222, 12096], [2.33, 595318, 9744]]},
    "crack": {"g": 1, "cuts": [[0.85, 0, 9142], [3.25, 9142, 13104], [5.2, 22246, 11760], [9.0, 34006, 11088], [5.82, 45094, 9072], [14.03, 54166, 8064], [6.99, 62230, 6048], [8.51, 68278, 5376], [13.58, 73654, 7679], [3.12, 81333, 9142], [3.0, 90475, 13530], [2.8, 104005, 7313], [0.75, 111318, 5119], [1.33, 116437, 3290], [1.09, 119727, 4753]]},
    "block": {"g": 1, "cuts": [[0.8, 0, 9408], [0.47, 9408, 9744], [0.59, 19152, 5376], [0.51, 24528, 3656], [0.49, 28184, 6384], [0.94, 34568, 5119], [0.69, 39687, 4388], [0.93, 44075, 2193], [0.57, 46268, 5712], [0.54, 51980, 6216]]},
    "wood": {"g": 1, "cuts": [[4.76, 0, 12096], [5.66, 12096, 11424], [4.84, 23520, 10752], [7.75, 34272, 7728], [8.46, 42000, 7392], [3.53, 49392, 4032], [1.19, 53424, 12096], [10.15, 65520, 5712], [0.32, 71232, 3290], [3.26, 74522, 8410]]},
    "kiai": {"g": 1, "cuts": [[0.9, 0, 27793], [2.4, 27793, 17188], [1.81, 44981, 23039], [6.26, 68020, 14993], [7.91, 83013, 23405], [4.05, 106418, 20845], [3.25, 127263, 19016], [8.15, 146279, 14993], [0.7, 161272, 28224], [1.93, 189496, 20113], [4.03, 209609, 8410], [0.52, 218019, 16464], [4.49, 234483, 24502], [7.59, 258985, 10970], [2.06, 269955, 28159], [0.64, 298114, 14448], [3.91, 312562, 8776], [6.27, 321338, 18650], [0.4, 339988, 28159], [4.15, 368147, 7679], [9.28, 375826, 5850], [2.6, 381676, 20479]]},
    "ha": {"g": 1, "cuts": [[2.34, 0, 6216], [2.56, 6216, 6216], [1.75, 12432, 6948], [2.06, 19380, 6216], [2.23, 25596, 5850], [2.68, 31446, 5850], [4.09, 37296, 4753], [2.26, 42049, 8410], [2.18, 50459, 5850], [4.28, 56309, 9873], [4.83, 66182, 5850], [3.64, 72032, 5485], [4.3, 77517, 5119], [0.69, 82636, 4388], [4.73, 87024, 5485], [2.98, 92509, 4753], [4.84, 97262, 5119], [9.65, 102381, 5850], [0.45, 108231, 4753], [4.42, 112984, 5119], [3.2, 118103, 5119], [0.6, 123222, 4388], [2.78, 127610, 5119], [12.49, 132729, 6216], [1.04, 138945, 9873]]},
    "effort": {"g": 1, "cuts": [[0.93, 0, 8045], [0.81, 8045, 7313], [0.87, 15358, 7313], [0.58, 22671, 7679], [0.63, 30350, 5850], [0.92, 36200, 6582], [0.92, 42782, 6582], [1.32, 49364, 6948], [1.34, 56312, 6582], [3.81, 62894, 5850], [5.71, 68744, 5485], [0.44, 74229, 10239], [0.76, 84468, 9873], [0.98, 94341, 4368], [1.47, 98709, 8410], [2.31, 107119, 4704], [1.22, 111823, 5376], [0.54, 117199, 4388], [0.94, 121587, 5040], [1.19, 126627, 6384], [0.9, 133011, 4368], [0.82, 137379, 5376], [3.26, 142755, 8410], [1.64, 151165, 5119], [1.19, 156284, 9873], [2.42, 166157, 5485]]},
    "pain": {"g": 1, "cuts": [[0.69, 0, 7313], [0.73, 7313, 6582], [0.73, 13895, 6582], [1.05, 20477, 6948], [1.06, 27425, 6582], [3.03, 34007, 5850], [4.53, 39857, 5485], [0.35, 45342, 10239], [0.6, 55581, 9873], [0.78, 65454, 4368]]},
    "hm": {"g": 1, "cuts": [[0.44, 0, 10605], [1.39, 10605, 10752], [2.83, 21357, 14262], [2.35, 35619, 14262], [1.06, 49881, 9744], [1.74, 59625, 11336], [1.29, 70961, 14262], [0.9, 85223, 13896], [2.28, 99119, 13896]]},
    "gasp": {"g": 1, "cuts": [[1.73, 0, 5485], [1.45, 5485, 5850], [1.8, 11335, 5485], [15.23, 16820, 6216], [0.7, 23036, 6216], [12.3, 29252, 5119], [0.56, 34371, 5712], [5.44, 40083, 6384]]},
    "breath": {"g": 1, "cuts": [[1.06, 0, 6216], [1.46, 6216, 5850], [0.88, 12066, 5850], [1.2, 17916, 5485], [1.18, 23401, 5850]]},
    "crowd": {"g": 1, "cuts": [[0.86, 0, 56784], [1.01, 56784, 57120], [0.66, 113904, 56784], [0.82, 170688, 57120], [1.12, 227808, 57120]]},
    "step": {"g": 1, "cuts": [[1.66, 0, 4032], [4.09, 4032, 3360], [2.73, 7392, 3696], [2.22, 11088, 4032], [2.22, 15120, 4032], [1.26, 19152, 3696], [2.34, 22848, 4032], [2.6, 26880, 3696], [9.78, 30576, 3360], [12.63, 33936, 5040], [1.83, 38976, 5376], [7.43, 44352, 3360], [5.31, 47712, 2352], [6.27, 50064, 3360], [4.7, 53424, 3024], [12.38, 56448, 3360], [1.88, 59808, 5850], [11.61, 65658, 2688], [2.18, 68346, 5485], [12.85, 73831, 3024], [8.7, 76855, 2352], [1.63, 79207, 5850], [2.34, 85057, 5376], [3.37, 90433, 5850], [2.93, 96283, 5712], [3.43, 101995, 5376], [2.31, 107371, 5376], [1.2, 112747, 5485], [5.63, 118232, 5712], [2.61, 123944, 4704], [1.91, 128648, 5376], [1.02, 134024, 5850], [3.11, 139874, 5040], [5.71, 144914, 5376], [5.66, 150290, 6048], [3.71, 156338, 5712], [3.46, 162050, 2688], [2.71, 164738, 5376], [2.04, 170114, 3696], [1.44, 173810, 5712]]},
    "snowstep": {"g": 1, "cuts": [[1.09, 0, 11424], [1.32, 11424, 13776], [1.09, 25200, 11760], [1.08, 36960, 10752], [3.42, 47712, 14112], [5.32, 61824, 14448], [8.49, 76272, 14112], [4.19, 90384, 14112], [2.92, 104496, 14112], [3.41, 118608, 14112], [12.24, 132720, 13440], [9.71, 146160, 9744], [5.17, 155904, 13104], [4.14, 169008, 12096], [12.45, 181104, 14112], [8.35, 195216, 14112], [1.17, 209328, 14112], [13.06, 223440, 14112], [2.14, 237552, 14112], [3.08, 251664, 13776]]},
    "draw": {"g": 1, "cuts": [[10.5, 0, 34742], [3.44, 34742, 13165], [3.52, 47907, 10970], [9.54, 58877, 7679], [7.25, 66556, 23770], [2.07, 90326, 9408], [2.03, 99734, 8776], [2.02, 108510, 8410], [6.09, 116920, 5376], [0.61, 122296, 21210], [2.16, 143506, 5485], [1.02, 148991, 5376], [0.55, 154367, 7679], [6.45, 162046, 11424]]},
    "fall": {"g": 1, "cuts": [[0.81, 0, 12096], [1.48, 12096, 11088], [1.12, 23184, 17472], [4.26, 40656, 9508], [4.81, 50164, 8776], [0.61, 58940, 14993], [3.05, 73933, 6720], [0.5, 80653, 6048], [0.54, 86701, 7728], [2.68, 94429, 9072], [4.35, 103501, 5376], [0.84, 108877, 5850], [0.83, 114727, 9408], [0.86, 124135, 10752], [0.83, 134887, 5712]]},
    "dig": {"g": 1, "cuts": [[2.05, 0, 5040], [2.33, 5040, 5376], [2.34, 10416, 6048], [1.63, 16464, 12096], [2.8, 28560, 7392], [2.87, 35952, 6384], [5.02, 42336, 4368], [3.26, 46704, 5485], [2.7, 52189, 5850], [3.51, 58039, 4753], [1.5, 62792, 7679], [4.62, 70471, 7728], [7.53, 78199, 7392], [3.83, 85591, 4704], [4.83, 90295, 5712], [3.16, 96007, 9408], [2.51, 105415, 13165], [3.55, 118580, 14262], [3.54, 132842, 8410], [4.39, 141252, 4388], [2.68, 145640, 5119], [5.36, 150759, 5850], [1.9, 156609, 6216], [4.07, 162825, 6216], [2.22, 169041, 9072]]},
    "dirt": {"g": 1, "cuts": [[1.71, 0, 14784], [2.09, 14784, 9408], [3.68, 24192, 9408], [5.61, 33600, 18144], [5.67, 51744, 14784], [1.88, 66528, 18285], [0.72, 84813, 18650], [11.73, 103463, 10752], [3.74, 114215, 4032], [2.43, 118247, 18285], [3.95, 136532, 9408], [6.55, 145940, 6048], [2.35, 151988, 4704], [3.36, 156692, 4032], [11.82, 160724, 2688]]},
    "neigh": {"g": 1, "cuts": [[2.1, 0, 30240], [2.84, 30240, 26880], [2.02, 57120, 28890], [2.04, 86010, 26696], [2.9, 112706, 17553], [0.86, 130259, 29232], [3.98, 159491, 24864], [2.89, 184355, 12068], [0.86, 196423, 26880], [2.64, 223303, 11702]]},
    "snort": {"g": 1, "cuts": [[2.18, 0, 9072], [1.57, 9072, 10752], [1.94, 19824, 10080], [1.97, 29904, 8736]]},
    "gallop": {"g": 1, "cuts": [[0.58, 0, 84672], [1.68, 84672, 100800], [1.73, 185472, 99473], [2.2, 284945, 99108], [1.28, 384053, 99473], [0.52, 483526, 99473], [0.85, 582999, 99108], [1.12, 682107, 99473], [0.46, 781580, 77165]]},
    "hoof": {"g": 1, "cuts": [[2.33, 0, 4704], [3.17, 4704, 5040], [1.8, 9744, 5040], [2.92, 14784, 5040], [4.82, 19824, 4704], [5.72, 24528, 5040], [8.24, 29568, 6048], [3.18, 35616, 4368], [11.23, 39984, 7392], [3.61, 47376, 7056], [11.68, 54432, 7056], [12.51, 61488, 7056], [6.61, 68544, 7056], [7.0, 75600, 5376], [2.46, 80976, 7056], [2.52, 88032, 7056], [2.58, 95088, 5712], [3.31, 100800, 7056], [3.38, 107856, 5712], [2.76, 113568, 7056], [4.46, 120624, 7056], [1.63, 127680, 7313], [1.76, 134993, 6582], [5.89, 141575, 7056], [15.45, 148631, 4032]]},
    "bow": {"g": 1, "cuts": [[1.04, 0, 6216], [1.68, 6216, 7056], [7.71, 13272, 6720], [5.37, 19992, 9744], [3.89, 29736, 4032], [3.25, 33768, 7056], [1.82, 40824, 4368], [1.18, 45192, 8064], [1.63, 53256, 2688], [1.36, 55944, 3290]]},
    "arrow": {"g": 1, "cuts": [[4.11, 0, 5712], [12.71, 5712, 3360], [5.9, 9072, 4368], [6.67, 13440, 3696], [0.42, 17136, 4022], [0.42, 21158, 4022], [1.4, 25180, 4704], [0.41, 29884, 3656], [0.41, 33540, 3656], [2.39, 37196, 4368], [1.6, 41564, 4704], [6.98, 46268, 3024], [3.98, 49292, 3024], [1.1, 52316, 5040], [3.19, 57356, 3360], [0.89, 60716, 6720], [0.62, 67436, 5040], [1.12, 72476, 6384], [1.05, 78860, 6720]]},
    "arrowhit": {"g": 1, "cuts": [[1.93, 0, 11424], [1.51, 11424, 5485], [3.98, 16909, 3360], [1.17, 20269, 5850], [1.12, 26119, 3024], [5.48, 29143, 5850], [1.36, 34993, 3024], [1.29, 38017, 6384], [1.11, 44401, 11088], [5.69, 55489, 14262]]},
    "thunder": {"g": 1, "cuts": [[1.0, 0, 77952], [1.39, 77952, 66528], [0.95, 144480, 82320], [3.72, 226800, 83664], [3.23, 310464, 85344], [0.88, 395808, 85210], [3.79, 481018, 85680], [2.68, 566698, 85344], [1.86, 652042, 85344], [0.87, 737386, 85210], [1.3, 822596, 64176], [0.8, 886772, 85344], [0.88, 972116, 49005], [0.87, 1021121, 85210], [1.46, 1106331, 83328]]},
    "rumble": {"g": 1, "cuts": [[2.41, 0, 98784], [1.87, 98784, 59808], [2.38, 158592, 49728], [0.95, 208320, 84672], [0.7, 292992, 99120], [0.53, 392112, 95760], [1.22, 487872, 99456], [0.82, 587328, 96432], [0.64, 683760, 83664], [0.5, 767424, 74592], [0.21, 842016, 99473], [0.27, 941489, 99473], [0.85, 1040962, 79725], [0.65, 1120687, 99473], [0.64, 1220160, 99473], [1.13, 1319633, 99456]]},
    "bomb": {"g": 1, "cuts": [[0.67, 0, 36960], [0.63, 36960, 29568], [0.82, 66528, 31450], [0.95, 97978, 23770], [0.75, 121748, 12433]]},
    "uguisu": {"g": 1, "cuts": [[0.96, 0, 23520], [0.99, 23520, 28896], [0.46, 52416, 34608], [1.3, 87024, 11088], [1.12, 98112, 34944], [1.01, 133056, 35108], [0.72, 168164, 34944], [0.49, 203108, 35280], [1.42, 238388, 35280], [0.93, 273668, 5376]]},
    "bell": {"g": 1, "cuts": [[0.81, 0, 164640], [3.1, 164640, 169325], [0.65, 333965, 71232], [0.54, 405197, 83664], [0.29, 488861, 37632]]},
    "chime": {"g": 1, "cuts": [[1.6, 0, 33645], [1.01, 33645, 31584], [0.87, 65229, 43153], [0.63, 108382, 17188], [2.02, 125570, 10239]]},
    "tea": {"g": 1, "cuts": [[2.14, 0, 88704], [4.36, 88704, 85576], [4.46, 174280, 85344], [13.43, 259624, 85008], [0.84, 344632, 85344]]},
    "horn": {"g": 1, "cuts": [[1.35, 0, 96096], [1.06, 96096, 162960], [0.86, 259056, 135408], [0.77, 394464, 140112], [0.81, 534576, 141120], [0.75, 675696, 79296], [1.79, 754992, 83382], [0.61, 838374, 141120], [0.76, 979494, 94416], [4.45, 1073910, 10416], [2.44, 1084326, 121416], [0.45, 1205742, 130032], [0.32, 1335774, 54490], [1.48, 1390264, 85680]]},
    "birds": {"g": 4.981, "set": "birds", "loop": 1},
    "bamboo": {"g": 6.781, "set": "bamboo", "loop": 1},
    "wind": {"g": 3.11, "set": "wind", "loop": 1},
    "rain": {"g": 0.689, "set": "rain", "loop": 1},
    "storm": {"g": 2.668, "set": "storm", "loop": 1},
    "stream": {"g": 1.017, "set": "stream", "loop": 1},
    "sea": {"g": 1.717, "set": "sea", "loop": 1},
    "fire": {"g": 1.564, "set": "fire", "loop": 1},
    "night": {"g": 51.743, "set": "night", "loop": 1},
    "cicada": {"g": 6.261, "set": "cicada", "loop": 1},
    "war": {"g": 0.469, "set": "war", "loop": 1},
    "koto": {"g": 1.63, "music": ["calm", "sad"]},
    "temple": {"g": 1.486, "music": ["calm", "sad"]},
    "taiko": {"g": 0.555, "music": "battle"},
    "drums": {"g": 1.401, "music": "tense"},
    "breathing": {"g": 1.026, "music": "tense"},
    "birds2": {"g": 3.586, "set": "birds", "loop": 1},
    "birds3": {"g": 2.648, "set": "birds", "loop": 1},
    "birds4": {"g": 16.966, "set": "birds", "loop": 1},
    "birds5": {"g": 20.73, "set": "birds", "loop": 1},
    "bamboo2": {"g": 2.902, "set": "bamboo", "loop": 1},
    "bamboo3": {"g": 5.095, "set": "bamboo", "loop": 1},
    "bamboo4": {"g": 1.714, "set": "bamboo", "loop": 1},
    "bamboo5": {"g": 2.802, "set": "bamboo", "loop": 1},
    "wind2": {"g": 5.733, "set": "wind", "loop": 1},
    "wind3": {"g": 1.277, "set": "wind", "loop": 1},
    "wind4": {"g": 1.411, "set": "wind", "loop": 1},
    "wind5": {"g": 2.496, "set": "wind", "loop": 1},
    "rain2": {"g": 5.021, "set": "rain", "loop": 1},
    "rain3": {"g": 0.509, "set": "rain", "loop": 1},
    "rain4": {"g": 0.954, "set": "rain", "loop": 1},
    "rain5": {"g": 9.248, "set": "rain", "loop": 1},
    "storm2": {"g": 3.042, "set": "storm", "loop": 1},
    "storm3": {"g": 9.416, "set": "storm", "loop": 1},
    "storm4": {"g": 2.144, "set": "storm", "loop": 1},
    "storm5": {"g": 3.278, "set": "storm", "loop": 1},
    "stream2": {"g": 0.7, "set": "stream", "loop": 1},
    "stream3": {"g": 6.364, "set": "stream", "loop": 1},
    "stream4": {"g": 1.387, "set": "stream", "loop": 1},
    "stream5": {"g": 1.703, "set": "stream", "loop": 1},
    "sea2": {"g": 1.038, "set": "sea", "loop": 1},
    "sea3": {"g": 0.791, "set": "sea", "loop": 1},
    "sea4": {"g": 1.502, "set": "sea", "loop": 1},
    "sea5": {"g": 0.703, "set": "sea", "loop": 1},
    "fire2": {"g": 3.167, "set": "fire", "loop": 1},
    "fire3": {"g": 3.654, "set": "fire", "loop": 1},
    "fire4": {"g": 7.574, "set": "fire", "loop": 1},
    "fire5": {"g": 2.282, "set": "fire", "loop": 1},
    "night2": {"g": 3.911, "set": "night", "loop": 1},
    "night3": {"g": 1.986, "set": "night", "loop": 1},
    "night4": {"g": 14.383, "set": "night", "loop": 1},
    "night5": {"g": 6.05, "set": "night", "loop": 1},
    "cicada2": {"g": 7.063, "set": "cicada", "loop": 1},
    "cicada3": {"g": 2.137, "set": "cicada", "loop": 1},
    "cicada4": {"g": 4.064, "set": "cicada", "loop": 1},
    "cicada5": {"g": 1.074, "set": "cicada", "loop": 1},
    "war2": {"g": 0.675, "set": "war", "loop": 1},
    "war3": {"g": 0.446, "set": "war", "loop": 1},
    "war4": {"g": 0.463, "set": "war", "loop": 1},
    "war5": {"g": 0.424, "set": "war", "loop": 1},
    "karst": {"g": 1.161, "music": ["calm", "sad"]},
    "valley": {"g": 0.685, "music": "calm"},
    "blossom": {"g": 1.019, "music": ["calm", "sad"]},
    "guzheng": {"g": 0.927, "music": "calm"},
    "fantasy": {"g": 0.914, "music": ["calm", "sad"]},
    "lotus": {"g": 3.025, "music": ["calm", "sad"]},
    "strings": {"g": 0.582, "music": "sad"},
    "bodytaiko": {"g": 1.969, "music": "tense"},
    "shamisen": {"g": 0.804, "music": "tense"},
    "avantgarde": {"g": 1.297, "music": "tense"},
    "skindrum": {"g": 1.543, "music": "tense"},
    "tribe": {"g": 0.51, "music": "tense"},
    "ritual": {"g": 0.617, "music": "tense"},
    "world": {"g": 1.218, "music": "tense"},
    "drumbeats": {"g": 1.175, "music": "tense"},
    "sequence": {"g": 0.701, "music": "tense"},
    "hightaiko": {"g": 0.854, "music": "battle"},
    "shortsword": {"g": 0.494, "music": "battle", "rate": 1.2},
    "bronze": {"g": 0.747, "music": "battle", "rate": 1.2},
    "ares": {"g": 0.343, "music": "battle", "rate": 1.3},
    "shaman": {"g": 0.527, "music": "battle"},
    "ethnic": {"g": 0.391, "music": "battle", "rate": 1.3},
    "smash": {"g": 1, "cuts": [[1.21, 0, 24502], [1.18, 24502, 21942], [1.6, 46444, 7728]]},
    "splash": {"g": 1, "cuts": [[0.87, 0, 31816], [1.03, 31816, 28896], [1.59, 60712, 29256]]},
    "bucket": {"g": 1, "cuts": [[5.7, 0, 9408]]},
    "bowls": {"g": 1, "cuts": [[1.27, 0, 33936], [0.85, 33936, 24864], [1.16, 58800, 14993], [3.03, 73793, 14262]]},
    "bowl": {"g": 1, "cuts": [[1.33, 0, 23184]]},
    "unsheath": {"g": 1, "cuts": [[0.97, 0, 25233], [4.85, 25233, 13165], [0.75, 38398, 10239], [4.98, 48637, 10970]]},
    "slide": {"g": 1, "cuts": [[2.83, 0, 6582], [6.19, 6582, 4022]]},
    "lock": {"g": 1, "cuts": [[2.96, 0, 4022], [2.82, 4022, 2712]]}
  };
  /*END LIST*/
  /* a line with "cuts" is one file with many variations: [loudness, first byte, bytes]. Each one becomes an own sound: sword#0, sword#1 ... */
  for (const n of Object.keys(LIST)) if (LIST[n].cuts) { LIST[n].cuts.forEach(([g, o, l], i) => { LIST[n + "#" + i] = { g, set: n, pack: n, o, l }; }); delete LIST[n]; }
  const T = root.Theodor, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), R = Math.random, pick = a => a[Math.floor(R() * a.length)];
  const on = { music: false, sfx: false }, log = [];
  let asleep = false;                                             /* made in a quiet moment, before the first tap */
  let ctx = null, out, sfx, near, amb, door, music, echo, ready = false, talking = false, dead = false;

  /* ---------- the mixer ---------- */
  const gain = (v, to) => { const g = ctx.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
  const glide = (p, v, s = .4) => { const t = ctx.currentTime; p.cancelScheduledValues(t); p.setTargetAtTime(v, t, s / 3); };
  function start() {
    if (ctx || dead) return;
    try {
      ctx = new (root.AudioContext || root.webkitAudioContext)();
      const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -10; lim.ratio.value = 8; lim.attack.value = .002; lim.release.value = .18; lim.connect(gain(.75, ctx.destination)); /* everything 25% lower, his wish 30.12.2026 */
      out = gain(.9, lim); sfx = gain(on.sfx ? 1 : 0, out); music = gain(on.music ? 1 : 0, out);
      /* near: people and weapons. amb: the world outside. Indoors the world is heard through the doors */
      near = gain(1, sfx); door = ctx.createBiquadFilter(); door.type = "lowpass"; door.frequency.value = 18000; door.connect(sfx); amb = gain(1, door);
      /* a small echo, so that a shout stands in a place */
      const n = Math.floor(ctx.sampleRate * 1.3), ir = ctx.createBuffer(2, n, ctx.sampleRate);
      for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { const u = i / n; y += ((R() * 2 - 1) - y) * (.65 - .45 * u); d[i] = i < 500 ? 0 : y * Math.pow(1 - u, 3.2); } }
      const cv = ctx.createConvolver(); cv.buffer = ir; cv.connect(gain(.9, near)); echo = gain(.22, cv);
      ctx.onstatechange = () => { ready = ctx.state === "running" && !asleep; };
    } catch (e) { dead = true; ctx = null; console.warn("sound", e); }
  }
  /* The browser allows sound only after a click or a key */
  function wake() {
    if (dead || !on.music && !on.sfx || document.hidden) return;
    start(); if (!ctx) return;
    if (ctx.state === "running" && !asleep) { ready = true; return; }
    asleep = false; ctx.resume().then(() => { ready = ctx.state === "running"; tick(); }).catch(() => {});
  }
  for (const e of ["pointerdown", "keydown", "touchend"]) addEventListener(e, wake, { capture: true, passive: true });
  /* To open the sound device holds the page for about 0.1 second. That happens in a quiet moment after the load, so the first tap only wakes it. It stays asleep until a tap, also where the browser allows sound at once */
  const early = () => { if (ctx || dead || !on.music && !on.sfx || document.hidden) return; asleep = true; start(); if (ctx) ctx.suspend().catch(() => {}); };
  setTimeout(() => root.requestIdleCallback ? root.requestIdleCallback(early, { timeout: 2000 }) : early(), 800);
  document.addEventListener("visibilitychange", () => { if (!ctx || asleep) return; if (document.hidden) { ctx.suspend().catch(() => {}); for (const d of deck) d.el.pause(); } else wake(); });

  /* ---------- files: loaded when they are needed, then kept ---------- */
  const bytes = {}, bufs = {};
  let coming = 0;                                                 /* effect files on their way */
  const load = n => {
    if (bytes[n]) return bytes[n]; const fx = !(LIST[n] && LIST[n].music); if (fx) coming++;
    const p = bytes[n] = fetch("audio/" + n + ".mp3").then(r => { if (!r.ok) throw new Error(n + " " + r.status); return r.arrayBuffer(); }).catch(e => { delete bytes[n]; throw e; });
    const end = () => { if (fx) coming--; }; p.then(end, end); return p;
  };
  /* A music file is 0.8 MB and would hold up the small effect files on a slow line: it waits for them, 8 seconds at most */
  const lineFree = () => new Promise(ok => { const t0 = performance.now(), f = () => { if (!coming || performance.now() - t0 > 8000) ok(); else setTimeout(f, 120); }; f(); });
  const held = [], recent = new Set();                            /* recent: the short effects, the oldest first */
  /* Unpacked sound is big. The loops need no high treble: 24000 values a second are half the memory. Birds and cicadas sing high, they get 32000 */
  const slim = {}; const reader = it => { if (!it.loop) return ctx; const sr = /^(birds|cicada)$/.test(it.set) ? 32000 : 24000; try { return slim[sr] || (slim[sr] = new root.OfflineAudioContext(1, 1, sr)); } catch (e) { return ctx; } };
  /* at most 60 short effects are kept. One that plays goes on: its player holds the sound itself */
  function tidyShort(n) { recent.delete(n); recent.add(n); for (const x of recent) { if (recent.size <= 60) break; if (x === n || bufs[x] && !bufs[x].v) continue; recent.delete(x); delete bufs[x]; } }
  function buffer(n) {
    const it = LIST[n]; if (!it.loop) tidyShort(n); if (bufs[n]) return bufs[n];
    const p = load(it.pack || n).then(b => reader(it).decodeAudioData(it.pack ? b.slice(it.o, it.o + it.l) : b.slice(0))).then(b => {
      if (!it.pack) delete bytes[n]; else if (b.duration > 2) { held.push(n); if (held.length > 14) delete bufs[held.shift()]; }
      const q = it, c = b.getChannelData(0), sr = b.sampleRate; let top = 0;
      if (q.loop) return { b: seamless(b), at: 0, pk: 0 };
      for (let i = 0; i < c.length; i += 3) top = Math.max(top, Math.abs(c[i]));
      /* the first moment one can hear, and the loudest one: a hit has to sit exactly on the picture */
      let a = 0; while (a < c.length && Math.abs(c[a]) < top * .06) a++;
      const w = Math.floor(sr * .01); let best = 0, pk = a; for (let i = a; i + w < c.length; i += w) { let e = 0; for (let k = 0; k < w; k += 4) e += c[i + k] * c[i + k]; if (e > best * 1.02) { best = e; pk = i; } }
      return { b, at: Math.max(0, a / sr - .004), pk: pk / sr };
    });
    bufs[n] = p; p.then(v => { p.v = v; }, () => { delete bufs[n]; }); return p;
  }
  /* the end of a loop fades into its beginning */
  function seamless(b) {
    const f = Math.floor(b.sampleRate * Math.min(1.5, b.duration / 4)), n = b.length - f, o = ctx.createBuffer(b.numberOfChannels, n, b.sampleRate);
    for (let c = 0; c < b.numberOfChannels; c++) { const s = b.getChannelData(c), d = o.getChannelData(c); d.set(s.subarray(0, n)); for (let i = 0; i < f; i++) { const u = i / f * Math.PI / 2; d[i] = s[i] * Math.sin(u) + s[n + i] * Math.cos(u); } }
    return o;
  }
  const SET = {}; for (const n in LIST) if (!LIST[n].music) (SET[LIST[n].set || n] = SET[LIST[n].set || n] || []).push(n);
  const lastOf = {}, lastAt = {};
  /* one sound. set: name of a group. at: seconds from now, and with peak the loudest moment comes at that time. gap: the same group rests so long */
  function play(set, o = {}) {
    if (!on.sfx || !ready || !SET[set]) return false;
    const now = performance.now() / 1000; if (o.gap && now - (lastAt[set] || -99) < o.gap) return false; lastAt[set] = now;
    const all = SET[set]; const was = lastOf[set] || (lastOf[set] = []), free = all.filter(x => !was.includes(x)); let n = pick(free.length ? free : all);
    /* a sound that must sit on the picture takes one that is ready, and prepares a fresh one for the next time */
    if (o.peak && !(bufs[n] && bufs[n].v)) { const r = (free.length ? free : all).filter(x => bufs[x] && bufs[x].v); if (r.length) { buffer(n).catch(() => {}); n = pick(r); } }
    was.push(n); if (was.length > Math.min(8, all.length >> 1)) was.shift();
    log.push({ set, n, t: now, at: o.at || 0 }); if (log.length > 200) log.shift();
    const due = ctx.currentTime + (o.at || 0);
    const go = q => {
      if (!on.sfx || !ready) return; const rate = (o.rate || 1) * (1 + (R() - .5) * (o.vary == null ? .1 : o.vary)); let t = due, from = q.at;
      if (o.peak) t = due - (q.pk - q.at) / rate; const late = ctx.currentTime - t; if (late > .6) return; if (late > 0) { if (o.peak) from += Math.min(late * rate, Math.max(0, q.pk - q.at - .01)); t = ctx.currentTime; }
      const s = ctx.createBufferSource(); s.buffer = q.b; s.playbackRate.value = rate; const g = gain((o.v == null ? 1 : o.v) * (LIST[n].g || 1)); let end = g;
      if (o.low) { const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = o.low; g.connect(f); end = f; }
      if (o.pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = clamp(o.pan, -.8, .8); end.connect(p); end = p; }
      end.connect(o.far ? amb : near); if (!o.dry) end.connect(echo);
      s.connect(g); if (o.len) { g.gain.setValueAtTime(g.gain.value, t + o.len * .6); g.gain.linearRampToValueAtTime(.0001, t + o.len); s.start(t, from, o.len * rate + .1); } else s.start(t, from);
    };
    const p = buffer(n); if (p.v) go(p.v); else p.then(go, () => {}); return true;
  }
  const warm = (...sets) => { if (ready && on.sfx) for (const s of sets) { const a = SET[s] || [], from = Math.floor(R() * a.length); for (let i = 0; i < Math.min(4, a.length); i++) buffer(a[(from + i) % a.length]).catch(() => {}); } };
  /* small sounds that code can make well: a rush of air, water, sand, paper, wood */
  let hiss = null;
  function air(o) {
    if (!on.sfx || !ready) return; const t = ctx.currentTime + (o.at || 0);
    if (!hiss) { hiss = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1; }
    const s = ctx.createBufferSource(); s.buffer = hiss; s.loop = true; const f = ctx.createBiquadFilter(); f.type = o.type || "bandpass"; f.Q.value = o.q || .8; f.frequency.setValueAtTime(o.f, t); f.frequency.exponentialRampToValueAtTime(o.to || o.f, t + o.len);
    const g = gain(0, o.far ? amb : near); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(o.v, t + o.len * (o.rise || .2)); g.gain.exponentialRampToValueAtTime(.0001, t + o.len); s.connect(f).connect(g); s.start(t, R()); s.stop(t + o.len + .05);
    log.push({ set: "air:" + (o.name || ""), t: performance.now() / 1000, at: o.at || 0 });
  }
  function knock(f, v, at = 0, len = .12, far) {
    if (!on.sfx || !ready) return; const t = ctx.currentTime + at;
    for (const [k, a, l] of [[1, 1, 1], [2.42, .45, .5], [4.1, .2, .3]]) { const o = ctx.createOscillator(), g = gain(0, far ? amb : near); o.frequency.setValueAtTime(f * k * 1.06, t); o.frequency.exponentialRampToValueAtTime(f * k, t + .02); g.gain.setValueAtTime(v * a, t); g.gain.exponentialRampToValueAtTime(.0001, t + len * l); o.connect(g); g.connect(echo); o.start(t); o.stop(t + len * l + .02); }
    log.push({ set: "knock", t: performance.now() / 1000, at });
  }
  const boom = (v, at = 0) => { if (!on.sfx || !ready) return; const t = ctx.currentTime + at, o = ctx.createOscillator(), g = gain(0, near); o.frequency.setValueAtTime(95, t); o.frequency.exponentialRampToValueAtTime(32, t + .5); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + .9); o.connect(g); o.start(t); o.stop(t + 1); };

  /* ---------- the pictures ---------- */
  const stages = new Set(); let eye = null;                       /* eye: the picture he looks at */
  const area = S => { const c = S.cv; if (!c || !c.isConnected || S.w < 1000) return 0; const b = (c.parentElement || c).getBoundingClientRect(), w = Math.min(b.right, innerWidth) - Math.max(b.left, 0), h = Math.min(b.bottom, innerHeight) - Math.max(b.top, 0); return w > 40 && h > 40 && c.checkVisibility() ? w * h : 0; };
  function look() { let best = 0, e = null; for (const S of stages) { if (!S.cv || !S.cv.isConnected) { if (S._heard && performance.now() - S._heard > 3000) stages.delete(S); continue; } const a = area(S); if (a > best) { best = a; e = S; } } if (e !== eye) { eye = e; seen = null; } return eye; }
  let seen = null;
  const place = S => (S.bg.slice(0, 3) === "pl-" ? S.bg.slice(3).split(".")[0] : { "bg-courtyard": "zen", "bg-gate": "castle", "bg-hill": "field", "bg-river": "river", "bg-room": "room" }[S.bg] || "");
  const WAR = /^(battle|wallfight|duelground|landfall|hakata)$/, SAD = /^(stormsea|coastnight|roomlamp|snowroad|coast)$/, INN = /^(dojo|room|tearoom|zazen|roomlamp|roomcourt)$/;
  /* While a picture is built, the engine runs it ahead, many steps in one moment. Those steps make no sound. */
  const jobs = []; let seenAt = 0;
  function later(S, f) {
    if (!on.sfx || !ready) return; if (S !== eye) { const t = performance.now(); if (t - seenAt > 40) { seenAt = t; stages.add(S); look(); } if (S !== eye) return; }
    jobs.push([S, f]); if (jobs.length === 1) queueMicrotask(() => { for (const [S, f] of jobs.splice(0)) if (!(S._burst > 5)) try { f(); } catch (e) { console.warn("sound", e); } });
  }
  const wrap = (o, k, f) => { const was = o[k]; o[k] = function (...a) { const r = was.apply(this, a); try { f(this, a, r); } catch (e) { console.warn("sound", e); } return r; }; };
  const main = a => a && a.mode !== "crowd" && a.kind !== "soldier" && !a.far, hero = a => (a.kind || a.id) === "hero", old = a => /^(theodor|master)/.test(a.kind || a.id || "");
  const side = (S, x, z = 0) => { try { return clamp((S.cam.project({ x, y: 60, z }).x / S.w - .5) * 1.3, -.8, .8); } catch (e) { return 0; } };
  const blade = a => a && a.prop === "sword";
  let fight = -99, grim = -99;                                    /* when he last saw a fight, or a hard moment */
  const sec = () => performance.now() / 1000;
  /* he is not happy: a tap of the stick on the floor and one short, quiet "hm". Never a groan (his wish, 29.12.2026) */
  const grumble = (o = {}) => { const at = o.at || 0; knock(300, .1, at, .09); play("hm", { v: .4, gap: 9, vary: .04, low: 2600, ...o, at: at + .3 }); };

  function moved(S, a, e) {
    const pan = side(S, a.x, a.z), c = a.clip && a.clip.name || "", p = a.pace || 1, in_ = INN.test(place(S));
    if (!main(a)) { if (e === "shout") play("crowd", { v: .5, gap: 4, len: 2.6, at: .05 }); if (e === "runstep") play("step", { v: .12, gap: .1, pan }); return; }
    if (BLADE[e]) return BLADE[e](pan);
    switch (e) {
      case "poise": /* the breath before the blow: the shout has to end in the hit */
        if (c === "stickHit") { fight = sec(); play("stick", { v: 1, at: .44 / p, peak: 1, pan }); }
        else { fight = sec(); warm("clash", "sword"); const at = (c === "clash" ? .6 : .6) / p; play(blade(a) ? "sword" : "stick", { v: .85, at: at - .03, peak: 1, pan }); if (hero(a) && R() < .75) play("kiai", { v: .8, at: at - .06, peak: 1, pan, gap: 3 }); }
        break;
      case "cut": if (c !== "strikeHold") { fight = sec(); play(blade(a) ? "sword" : "stick", { v: .85, peak: 1, pan }); if (hero(a) && R() < .6) play("ha", { v: .7, pan, gap: 2 }); } break;
      case "clash": { fight = sec(); const o = S.actors.find(b => b !== a && main(b) && b.clip && b.clip.name === "parry"); if (o && !(blade(a) && blade(o))) { play("wood", { v: .8, pan }); play("clash", { v: .28, pan }); } else play("clash", { v: .85, pan }); boom(.22); play("effort", { v: .35, at: .12, gap: 5, pan }); break; }
      case "smack": grim = sec(); play("crack", { v: 1.1, pan }); play("wood", { v: .8, at: .01 }); boom(.5); play("pain", { v: .75, at: .12, pan }); knock(900, .1, .75, .08); knock(700, .08, .95, .08); grumble({ at: 1.7, gap: 0 }); break;
      case "letgo": air({ name: "throw", f: 500, to: 1500, len: .3, v: .12 }); knock(620, .16, .75, .1); knock(830, .1, .9, .08); break;
      case "floor": case "thud": play("fall", { v: .8, pan }); if (e === "thud") play("effort", { v: .6, at: .08, pan, gap: 1.5 }); break;
      case "dig": play("dig", { v: .55, pan, gap: .3 }); break;
      case "throw": play("dirt", { v: .5, pan, gap: .3 }); break;
      case "brush": air({ name: "broom", f: 2600, to: 4200, len: .55, v: .055, q: .5, rise: .35 }); break;
      case "shout": if (hero(a)) play("ha", { v: .8, pan, gap: 1.5 }); break;
      case "step": if (in_) knock(150 + R() * 30, .05, 0, .07); else play(/snow/.test(S._w) ? "snowstep" : "step", { v: .3, pan, gap: .12, dry: 1 }) || air({ name: "step", f: 900, to: 500, len: .09, v: .03 }); break;
      case "runstep": if (in_) knock(140 + R() * 40, .08, 0, .08); else play("step", { v: .5, pan, gap: .1, rate: 1.15, dry: 1 }); break;
    }
  }
  /* the funny scenes on Battles (final/mishapscenes.js): each accident says its moment */
  const MS = {
    "ms-catch": pan => { knock(1250, .12, 0, .07); knock(1700, .06, .05, .05); air({ name: "drops", f: 2400, to: 1300, len: .16, v: .04 }); warm("smash"); },
    "ms-smash": pan => { play("smash", { v: 1, peak: 1, pan }); air({ name: "drops", f: 1800, to: 600, len: .4, v: .06 }); },
    "ms-bump": pan => { play("bucket", { v: .7, pan }); knock(170, .22, 0, .16); warm("splash", "bucket"); for (let i = 0; i < 3; i++) knock(240 - i * 20, .1, .3 + i * .22, .09); },
    "ms-dunk": pan => { play("splash", { v: 1, peak: 1, at: .05, pan }); play("bucket", { v: 1, pan }); knock(210, .3, 0, .14); boom(.3); },
    "ms-drip": () => { if (R() < .4) knock(900 + R() * 900, .018, R() * .1, .05); },
    "ms-put": pan => { play("bucket", { v: .8, pan }); knock(150, .16, 0, .12); },
    "ms-rattle": pan => { for (let i = 0; i < 3; i++) knock(980 + R() * 500, .03 + R() * .02, i * .06, .045); warm("bowls", "bowl"); },
    "ms-spill": pan => { play("bowls", { v: 1, at: .42, pan }); play("bowls", { v: .7, at: .8, pan: pan - .3 }); play("bowl", { v: .5, at: 1, pan: pan - .5 }); },
    "ms-bonk": pan => { play("bowl", { v: .45, len: .35, pan }); knock(760, .3, 0, .16); }
  };
  /* ---------- the sword and its sheath: real recordings, with a few small layers that code makes well ---------- */
  /* steel that sings after the pull: uneven high tones in close pairs, so that they beat slowly and die one after the other */
  function sing(v, at = 0, len = 2.4, f = 1870, pan = 0) {
    if (!on.sfx || !ready) return; const t = ctx.currentTime + at, g0 = gain(1, null); let end = g0; if (pan && ctx.createStereoPanner) { end = ctx.createStereoPanner(); end.pan.value = pan; g0.connect(end); } end.connect(near); end.connect(echo);
    for (const [k, a, l] of [[1, .5, 1], [1.0031, .4, .92], [1.504, .34, .74], [2.318, .4, .6], [2.327, .26, .52], [3.41, .2, .36], [4.87, .13, .2]]) { const o = ctx.createOscillator(), g = gain(0, g0); o.frequency.setValueAtTime(f * k * 1.012, t); o.frequency.exponentialRampToValueAtTime(f * k, t + .12); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v * a, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + len * l); o.connect(g); o.start(t); o.stop(t + len * l + .03); }
    log.push({ set: "sing", t: performance.now() / 1000, at });
  }
  /* steel along wood: hiss in two bands with a fine grain. from, to: the tone rises while the sheath fills */
  function scrape(v, at, len, from, to, pan = 0) {
    if (!on.sfx || !ready) return; const t = ctx.currentTime + at, n = Math.floor(ctx.sampleRate * len), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); let y = 1, q = 1;
    for (let i = 0; i < n; i++) { if (i % 210 === 0) q = .45 + R() * .75; y += (q - y) * .02; const u = i / n; d[i] = (R() * 2 - 1) * y * Math.min(1, u * 14, (1 - u) * 18); }
    const s = ctx.createBufferSource(); s.buffer = b; let end = near; if (pan && ctx.createStereoPanner) { end = ctx.createStereoPanner(); end.pan.value = pan; end.connect(near); end.connect(echo); }
    for (const [k, a, Q] of [[1, 1, 3.2], [2.35, .5, 5]]) { const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.Q.value = Q; f.frequency.setValueAtTime(from * k, t); f.frequency.exponentialRampToValueAtTime(to * k, t + len); s.connect(f).connect(gain(v * a, end)); }
    s.start(t); log.push({ set: "scrape", t: performance.now() / 1000, at });
  }
  /* for three seconds the music steps back, so that the steel stands alone */
  let hushAt = 0; const hush = s => { if (!ctx || talking) return; hushAt = performance.now() + s * 1000 - 60; glide(music.gain, on.music ? .28 : 0, .25); setTimeout(() => { if (performance.now() >= hushAt) glide(music.gain, on.music ? 1 : 0, 1.6); }, s * 1000); };
  const BLADE = {
    "sw-grip": pan => { knock(260, .1, 0, .07); knock(410, .05, .03, .05); },
    /* the thumb frees the guard: one dry click, then nothing. The silence belongs to it */
    "sw-thumb": pan => { play("lock", { v: .34, rate: 1.35, pan, vary: .04 }); knock(2350, .05, 0, .035); },
    "sw-pull": pan => { play("slide", { v: .7, rate: .92, at: .02, pan }); scrape(.16, 0, .36, 1900, 4300, pan); play("unsheath", { v: 1, peak: 1, at: .3, pan, vary: .05 }); },
    "sw-out": pan => { sing(.075, .02, 2.8, 1870, pan); play("sword", { v: 1, peak: 1, at: .25, pan }); if (R() < .7) play("ha", { v: .55, at: .2, pan, gap: 3 }); },
    "sw-ring": pan => { boom(.24); air({ name: "cut", f: 1500, to: 380, len: .3, v: .06, q: .7 }); },
    "sw-flick": pan => { air({ name: "flick", f: 2600, to: 700, len: .16, v: .05 }); sing(.022, .03, 1.1, 2140, pan); },
    "sw-find": () => { air({ name: "cloth", f: 850, to: 500, len: .5, v: .03 }); },
    /* the back of the blade meets the mouth of the sheath */
    "sw-in": pan => { knock(1250, .07, 0, .05); sing(.03, 0, .9, 2380, pan); },
    "sw-slide": pan => { scrape(.13, 0, 1.4, 1250, 3300, pan); play("slide", { v: .75, rate: .62, at: .03, pan, vary: .04 }); play("slide", { v: .55, rate: .78, at: .74, pan, vary: .04 }); },
    /* the guard closes: a click with weight */
    "sw-lock": pan => { play("lock", { v: 1, peak: 1, at: .02, pan, vary: .03 }); knock(620, .22, 0, .07); knock(185, .3, .004, .15); sing(.018, .01, .7, 2620, pan); boom(.1); },
    "sw-done": pan => { play("breath", { v: .3, at: .15, gap: 6, pan }); }
  };
  const DO = {
    drawSword(S, a) { warm("unsheath", "slide", "lock", "sword", "ha"); hush(4.2); air({ name: "cloth", f: 700, to: 420, len: .5, v: .035, at: .05 }); },
    sheathe(S, a) { warm("slide", "lock", "sword"); hush(4.6); play("sword", { v: .8, peak: 1, at: .7, pan: side(S, a.x) }); },
    warnStaff(S, a) { grim = sec(); play("stick", { v: .7, at: .3, pan: side(S, a.x) }); grumble({ at: .55, gap: 0 }); },
    stickWait() { grim = sec(); warm("stick", "crack", "pain", "ha", "wood", "hm"); }, stickLook(S, a) { play("hm", { v: .35, at: .5, gap: 6, low: 2600, pan: side(S, a.x) }); },
    stance(S, a) { fight = sec() - 6; if (hero(a) && blade(a)) play("draw", { v: .3, gap: 25, pan: side(S, a.x) }); warm("sword", "clash", "kiai", "wood", "stick"); },
    drink(S, a) { air({ name: "sip", f: 1800, to: 3200, len: .5, v: .02, at: 1.25, q: 2, rise: .7 }); knock(1500, .02, 2.3, .06); },
    kneelRei(S) { air({ name: "cloth", f: 700, to: 450, len: .6, v: .03, at: .4 }); }, rei() { air({ name: "cloth", f: 800, to: 500, len: .5, v: .025, at: .5 }); },
    wipe(S, a) { if (hero(a)) play("breath", { v: .35, at: .5, gap: 9, pan: side(S, a.x) }); }, slump(S, a) { play("breath", { v: .4, at: .4, gap: 5 }); }
  };
  if (T && T.Stage) {
    const P = T.Stage.prototype;
    wrap(P, "draw", S => { S._heard = performance.now(); if (!stages.has(S)) stages.add(S); });
    wrap(P, "event", (S, [a, e]) => later(S, () => moved(S, a, e)));
    wrap(P, "fxAdd", (S, [n, o]) => { if (n === "slash" && !(o && o.actor)) later(S, () => { play("sword", { v: .9, peak: 1, at: .06 }); play("clash", { v: .35, at: .09 }); }); if (n === "petals") later(S, () => play("chime", { v: .4, gap: 10 })); if (n === "impact" && o && o.size > .5) later(S, () => { boom(.6); play("crack", { v: .5 }); }); if (n === "stamp") later(S, () => knock(190, .3, 0, .16)); });
    wrap(P, "emit", (S, [e, x, , z]) => { const f = MS[e]; if (f) later(S, () => f(side(S, x, z || 0))); });
    wrap(P, "step", S => { S._burst = (S._burst || 0) + 1; if (S._burst === 1) queueMicrotask(() => queueMicrotask(() => { S._burst = 0; })); if (S === eye) world(S); });
    wrap(T.Actor.prototype, "do", (a, [n]) => { const S = a.stage, f = DO[n]; if (S && f && main(a)) later(S, () => f(S, a)); });
    wrap(T.Actor.prototype, "mood", (a, [m]) => { const S = a.stage, was = a._md; a._md = m; if (!S || m === was || !main(a)) return; if (old(a) && /^(angry|stern)$/.test(m) && was && !/^(angry|stern)$/.test(was)) later(S, () => grumble({ at: .15, gap: 14, v: .3 })); if (hero(a) && /^(gasp|surprised)$/.test(m)) later(S, () => play("gasp", { v: .4, gap: 9 })); });
  }
  if (root.WarHorse) {
    const H = root.WarHorse.prototype;
    wrap(H, "rear", h => { const S = h.stage; if (S) later(S, () => {
      const pan = side(S, h.x); play("neigh", { v: .75, at: .75, gap: 2.2, pan }); play("snort", { v: .4, at: .1, gap: 4, pan });
      if (place(S) === "duelground" && h.rider) { fight = sec(); play("gallop", { v: .7, at: .3, len: 1.3, pan: -.4 }); play("gallop", { v: .6, at: .5, len: 1.1, pan: .5, rate: 1.1 }); play("kiai", { v: .9, at: 1.95, peak: 1 }); play("sword", { v: .8, at: 1.96, peak: 1 }); play("clash", { v: 1, at: 2.02 }); boom(.4, 2.02); play("gallop", { v: .4, at: 4.1, len: 1.2 }); }
    }); });
    wrap(H, "land", h => { const S = h.stage; if (S) later(S, () => { boom(.5); play("fall", { v: .7, pan: side(S, h.x) }); play("hoof", { v: .8 }); }); });
    let stride = 0; wrap(H, "gallop", (h, [dt]) => { const S = h.stage; if (!S || S !== eye) return; const g = h.g; if (g < h._g) later(S, () => { stride++; play("hoof", { v: .5, pan: side(S, h.x), gap: .16, dry: 1 }); }); h._g = g; });
  }

  /* ---------- things that the pictures draw by the clock: lightning, arrows, the iron bomb, waves ---------- */
  const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const over = (S, k, u) => { const q = S._u || (S._u = {}), was = q[k]; q[k] = u; return was != null && was < 0 && u >= 0 && u < .3; };
  function volley(S, dir, n) {
    play("bow", { v: .5, pan: -dir * .5, gap: .2 }); play("bow", { v: .35, at: .09, pan: -dir * .6 });
    for (let i = 0; i < n; i++) play("arrow", { v: .3 + R() * .35, at: .15 + R() * .75, peak: 1, pan: dir * (R() * 1.2 - .6), vary: .3 });
    for (let i = 0; i < 4; i++) play("arrowhit", { v: .2 + R() * .4, at: 1 + R() * .7, pan: dir * R() * .7, vary: .3 });
  }
  function world(S) {
    const t = S.t, w = S._w || "", p = place(S);
    if (/thunder/.test(w)) { /* the same clock as the drawn lightning. First the light, then the thunder */
      const P = 7.2, n = Math.floor(t / P); if (over(S, "bolt", t - n * P - .6 - rnd(n + 11) * 1.6)) { const near_ = rnd(n + 5) < .72; later(S, () => near_ ? play("thunder", { v: .95, at: .35 + R() * .5, far: 1 }) : play("rumble", { v: .7, at: 1.2 + R(), far: 1 })); }
    }
    if (p === "wallfight") {
      if (over(S, "f1", t % 4.6 - .02)) later(S, () => volley(S, -1, 7)); if (over(S, "f2", (t + 2.1) % 5.2 - .02)) later(S, () => volley(S, 1, 5));
      if (over(S, "bomb", t % 7.5 - 1.9)) later(S, () => { boom(1); play("bomb", { v: .9, vary: .04 }); play("rumble", { v: .4, at: .2 }); play("neigh", { v: .3, at: .7, far: 1, low: 2500, gap: 12 }); });
    }
  }

  /* ---------- the world around: loops that rise and fall ---------- */
  const beds = {};
  /* A loop is big. On a slow line the effects of the scene come first, then one loop after the other. wanted: the scene still asks for it */
  let turn = Promise.resolve();
  const inTurn = (n, wanted) => { if (bufs[n]) return buffer(n); const p = turn.then(lineFree).then(() => { if (!wanted()) throw 0; return buffer(n); }); turn = p.catch(() => {}); return p; };
  function bed(n, v, rate = 1) {
    let q = beds[n]; if (!q) { if (v < .01 || !SET[n]) return; q = beds[n] = { v: 0, f: pick(SET[n]) }; q.g = gain(0, amb); inTurn(q.f, () => q === beds[n]).then(b => { if (q !== beds[n]) return; q.s = ctx.createBufferSource(); q.s.buffer = b.b; q.s.loop = true; q.s.connect(q.g); q.s.start(0, R() * b.b.duration); }, () => { if (q === beds[n]) delete beds[n]; }); }
    if (Math.abs(q.v - v) > .015 || v === 0 && q.v) { q.v = v; glide(q.g.gain, v * (LIST[q.f].g || 1), 1.6); }
    if (q.s) q.s.playbackRate.setTargetAtTime(rate, ctx.currentTime, .5);
    if (v < .01) { q.off = q.off || sec(); if (sec() - q.off > 8) { try { q.s && q.s.stop(); } catch (e) {} q.g.disconnect(); delete beds[n]; } } else q.off = 0;
  }
  /* Unpacked loops are big (2 to 4 MB each). Kept: every loop that plays, and the last 4. One that was silent for a minute goes. It is read again when it is needed */
  const loopAt = {};
  function tidyLoops() {
    const t = sec(), used = new Set(Object.values(beds).map(q => q.f)), idle = [];
    for (const n of Object.keys(bufs)) { if (!LIST[n].loop) continue; if (used.has(n) || !loopAt[n]) loopAt[n] = t; if (!used.has(n) && bufs[n].v) idle.push(n); }
    idle.sort((a, b) => loopAt[b] - loopAt[a]).forEach((n, i) => { if (t - loopAt[n] > 60 || i >= 4) { delete bufs[n]; delete loopAt[n]; } });
  }
  const BEDS = Object.keys(SET).filter(s => LIST[SET[s][0]].loop), next = {};
  /* something that happens now and then */
  const some = (k, a, b, f, first) => { const t = sec(); if (next[k] == null || t - next[k] > 60) next[k] = t + (first || a * (.3 + R() * .7)); if (t >= next[k]) { next[k] = t + a + R() * (b - a); f(); } };
  function around(S) {
    const v = {}; let inside = false;
    if (S && on.sfx) {
      const p = place(S), w = (S.sky && S.sky(), S._w || ""), wind = Math.abs(S.wind ? S.wind(0, 0) : 0), war = WAR.test(p), foul = /storm|thunder/.test(w), wet = /rain/.test(w) || foul; inside = INN.test(p);
      const day = !wet && !/snow|mist/.test(w) && !war && !SAD.test(p) && p !== "camp" && p !== "hearth";
      v.birds = day ? (/wind/.test(w) ? .25 : .5) : /mist/.test(w) && !war ? .18 : 0;
      v.bamboo = p === "bamboo" ? .6 : 0;
      v.wind = clamp((/snow/.test(w) ? .3 : foul ? .4 : /wind/.test(w) ? .25 : .03) + wind * (foul || /wind|snow/.test(w) ? .45 : .12), 0, .95);
      v.rain = /rain/.test(w) ? .6 : 0; v.storm = foul ? .75 : 0;
      v.stream = /^(river|bridge|garden|tea|zen)$/.test(p) ? (p === "river" || p === "bridge" ? .55 : .2) : p === "fall" ? .9 : 0;
      v.sea = /^(cliff|hakata|landfall|stormsea|coast|coastnight|landing)$/.test(p) ? (/cliff|stormsea|landfall/.test(p) ? .7 : .5) : 0;
      v.fire = p === "hearth" ? .8 : p === "camp" ? .5 : p === "battle" || p === "roomlamp" ? .25 : 0;
      v.night = /^(coastnight|roomlamp|hearth|camp)$/.test(p) && !wet ? .35 : 0;
      v.cicada = p === "field" && w === "sun" ? .16 : 0;
      v.war = p === "wallfight" ? .6 : p === "landfall" ? .5 : p === "duelground" ? .3 : p === "battle" && S.actors.length > 8 ? .14 : 0;
      if (day && !inside) some("uguisu", 14, 32, () => play("uguisu", { v: .5, far: 1, pan: R() * 1.4 - .7, vary: .05 }));
      if (/^(shrine|temple|buddha|zen|yard|zazen)$/.test(p)) some("bell", 35, 80, () => play("bell", { v: .35, far: 1, low: 2200, vary: .02 }));
      if (/^(garden|tea|tearoom|zen)$/.test(p) && !wet) some("shishi", 11, 22, () => { air({ name: "water", f: 1400, to: 700, len: .8, v: .03, far: 1 }); knock(410, .16, .8, .13, 1); });
      if (/^(tearoom)$/.test(p)) some("pour", 14, 30, () => play("tea", { v: .35, len: 4 }));
      if (/storm/.test(w)) some("rumble", 11, 24, () => play("rumble", { v: .6, far: 1 }));
      if (S.beasts.some(b => b.kind === "warhorse" && !b.hidden)) some("snort", 7, 16, () => play("snort", { v: .5, gap: 3 }));
      if (p === "wallfight" || p === "landfall") { fight = sec(); some("melee", .5, 1.7, () => { const q = R(); if (p === "wallfight" && q < .6) play("clash", { v: .12 + R() * .25, pan: R() * 1.6 - .8, vary: .3, low: 4500 }); else if (q < .8) play("effort", { v: .2 + R() * .2, pan: R() * 1.6 - .8, vary: .2, low: 3500 }); else play("ha", { v: .2, pan: R() * 1.6 - .8, vary: .25, low: 3000 }); }); }
      if (p === "landfall") some("wade", .35, .8, () => air({ name: "splash", f: 900 + R() * 700, to: 400, len: .3 + R() * .25, v: .07 }));
      if (p === "hakata" || p === "landfall" || p === "battle" && S.actors.length > 8) some("horn", 16, 34, () => play("horn", { v: .45, far: 1, vary: .05 }), 1.2);
      if (seen !== S.bg + w) { seen = S.bg + w; if (war) warm("clash", "effort", "arrow", "bow", "arrowhit", "neigh", "ha", "bomb", "gallop", "sword", "kiai", "hoof"); if (foul) warm("thunder", "rumble"); if (/yard|dojo|cliff|castle/.test(p)) warm("sword", "stick", "kiai", "clash", "wood", "ha"); if (/field/.test(p)) warm("dig", "dirt"); }
    }
    for (const n of BEDS) bed(n, v[n] || 0); tidyLoops();
    glide(door.frequency, inside ? 1100 : 18000, .8); glide(amb.gain, (inside ? .55 : 1) * (talking ? .35 : 1), .8);
  }

  /* ---------- music: calm, tense, battle, sad ---------- */
  const TUNES = { calm: [], tense: [], battle: [], sad: [] }; for (const n in LIST) if (LIST[n].music) for (const m of [].concat(LIST[n].music)) TUNES[m].push(n);
  /* Battle music runs at 1.5 times the speed and keeps its pitch, so it is urgent and not a cartoon */
  const speed = (n, m) => m === "battle" ? LIST[n].rate || 1.5 : 1, LEVEL = { calm: .5, tense: .55, battle: .75, sad: .32 };
  const deck = []; let mood = "", since = -99;
  function want(S) {
    if (!S) return "calm"; const p = place(S), t = sec();
    if (WAR.test(p) || p === "battle") return "battle"; if (SAD.test(p)) return "sad";
    if (t - fight < 14) return "tense"; if (t - grim < 9 || /storm|thunder/.test(S._w || "") || p === "cliff") return "tense"; return "calm";
  }
  const heard = [];
  /* Music plays while it still loads: the parts of the file go into the player as they come. Where the browser cannot do that (iPhone), and for a tune that repeats: the whole file first */
  let PARTS = (() => { try { return !!(root.MediaSource && root.MediaSource.isTypeSupported("audio/mpeg")); } catch (e) { return false; } })();
  const whole = d => load(d.n).then(b => { delete bytes[d.n]; d.url = URL.createObjectURL(new Blob([b], { type: "audio/mpeg" })); d.el.src = d.url; });
  /* d.el gets its address at once. Resolves when the first part is in */
  async function parts(d) {
    const r = await fetch("audio/" + d.n + ".mp3"); if (!r.ok) throw new Error(d.n + " " + r.status);
    if (!r.body) { d.url = URL.createObjectURL(new Blob([await r.arrayBuffer()], { type: "audio/mpeg" })); d.el.src = d.url; return; }
    const ms = new root.MediaSource(), rd = r.body.getReader(); d.stop = () => { d.gone = true; rd.cancel().catch(() => {}); };
    const open = new Promise(ok => ms.addEventListener("sourceopen", ok, { once: true })); d.url = URL.createObjectURL(ms); d.el.src = d.url; await open;
    const sb = ms.addSourceBuffer("audio/mpeg"), add = v => new Promise((ok, no) => { sb.addEventListener("updateend", ok, { once: true }); sb.addEventListener("error", () => no(new Error(d.n + " cannot be read")), { once: true }); sb.appendBuffer(v); });
    const next1 = async () => { const { done, value } = await rd.read(); if (done || d.gone) return false; await add(value); return true; };
    const end = () => { if (!d.gone && ms.readyState === "open" && !sb.updating) ms.endOfStream(); };
    if (!await next1()) throw new Error(d.n + " is empty");
    /* the rest comes in the background. When the line breaks, the tune ends early and the next one starts */
    (async () => { try { while (await next1()); } catch (e) { console.warn("music", e); } end(); })();
  }
  function tune(m, name) {
    const n = name || pick(TUNES[m].filter(x => !heard.includes(x))) || TUNES[m][0]; if (!n) return; heard.push(n); if (heard.length > Math.max(1, Math.floor(TUNES[m].length * .6))) heard.splice(0, heard.length - Math.max(1, Math.floor(TUNES[m].length * .6))); for (const d of deck) d.to = 0;
    let d = deck.find(d => d.n === n); if (d) { d.to = 1; d.m = m; d.el.playbackRate = speed(n, m); return; }
    d = { n, m, to: 1, el: new Audio(), v: 0 }; deck.push(d); d.g = gain(0, music);
    lineFree().then(() => { if (!d.to) throw new Error(n + " is not wanted any more"); d.el.preload = "auto"; return PARTS && TUNES[m].length > 1 ? parts(d).catch(e => { console.warn("music", e); PARTS = false; if (d.stop) d.stop(); d.stop = null; if (d.url) URL.revokeObjectURL(d.url); return whole(d); }) : whole(d); }).then(() => { d.el.preservesPitch = d.el.webkitPreservesPitch = true; d.el.loop = TUNES[m].length < 2; d.el.defaultPlaybackRate = d.el.playbackRate = speed(n, m); ctx.createMediaElementSource(d.el).connect(d.g); d.ok = true; d.el.onended = () => { if (d.to) { since = -99; mood = ""; } }; conduct(); }).catch(e => { if (d.to) console.warn("music", e); d.bad = true; if (d.stop) d.stop(); if (d.url) URL.revokeObjectURL(d.url); const i = deck.indexOf(d); if (i >= 0) deck.splice(i, 1); });
  }
  function conduct() {
    const S = eye, m = want(S), t = sec();
    if (on.music && m !== mood && (t - since > 5 || m === "battle")) { mood = m; since = t; tune(m); }
    /* he reads: very low. He sees a picture: louder. The voice reads aloud: almost nothing */
    const lv = (S ? 1 : .5) * (talking ? .18 : 1);
    for (const d of [...deck]) {
      const v = on.music ? d.to * LEVEL[d.m] * (LIST[d.n].g || 1) * lv : 0; if (!d.ok) continue;
      if (Math.abs(v - d.v) > .004) { d.v = v; glide(d.g.gain, v, v ? 2.2 : 1.6); d.quiet = v ? 0 : t; } else if (!v && !d.quiet) d.quiet = t;
      if (v && d.el.paused && ready) d.el.play().catch(() => {});
      if (!v && t - (d.quiet || t) > 3) { d.el.pause(); if (!d.to) { if (d.stop) d.stop(); d.g.disconnect(); URL.revokeObjectURL(d.url); d.el.removeAttribute("src"); deck.splice(deck.indexOf(d), 1); } }
    }
  }
  function tick() { if (!ctx || !ready || document.hidden) return; look(); around(eye); conduct(); }
  setInterval(() => { try { tick(); } catch (e) { console.warn("sound", e); } }, 300);

  /* ---------- what the app calls ---------- */
  const UI = {
    turn() { air({ name: "page", f: 1800, to: 4200, len: .16, v: .035, q: .6, rise: .5 }); knock(520, .035, .02, .06); },
    fail() { grim = sec(); play("sword", { v: .9, peak: 1, at: .05 }); play("clash", { v: .4, at: .08 }); boom(.35, .06); grumble({ at: .55, gap: 0 }); },
    pass() { play("block", { v: .6, vary: .02 }); play("block", { v: .5, at: .16, vary: .02 }); play("chime", { v: .5, at: .3 }); },
    /* "less movement" is on: the picture changes at once, the sound still tells the story */
    draw() { warm("sword"); BLADE["sw-pull"](0); setTimeout(() => BLADE["sw-out"](0), 320); },
    sheathe() { BLADE["sw-in"](0); BLADE["sw-slide"](0); setTimeout(() => BLADE["sw-lock"](0), 1430); },
    gong() { play("bell", { v: .9, vary: .02 }); boom(.25); }
  };
  root.TempleSound = {
    set(o) {
      for (const k of ["music", "sfx"]) if (k in o) on[k] = !!o[k];
      if (ctx) { glide(sfx.gain, on.sfx ? 1 : 0, .25); glide(music.gain, on.music ? 1 : 0, .4); if (on.music && !deck.some(d => d.to)) mood = ""; }
      if (navigator.userActivation && navigator.userActivation.isActive) wake(); if (ctx && !on.music && !on.sfx) for (const d of deck) d.el.pause();
    },
    ui(k) { if (UI[k] && ready && on.sfx) UI[k](); },
    talk(b) { talking = !!b; if (ready) tick(); },
    /* for the listening page and the checks */
    play, warm, log, LIST, SET, get state() { return { ready, on: { ...on }, mood, place: eye ? place(eye) : "", sky: eye ? eye._w : "", beds: Object.keys(beds).filter(n => beds[n].v > 0), music: deck.map(d => ({ n: d.n, v: d.v, rate: d.el.playbackRate, playing: !d.el.paused })), loaded: Object.keys(bufs).length, files: Object.keys(beds).map(n => beds[n].f) }; },
    TUNES, force(m, name) { mood = m; since = sec() + 1e6; tune(m, name); conduct(); }, free() { since = fight = grim = -99; mood = ""; }
  };
})(window);
