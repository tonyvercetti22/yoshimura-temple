/* Music and sound effects of the Temple. Real recordings, all CC0 (public domain): sound/CREDITS.md. The list below is written by sound/build.py.
   This file listens to the pictures: the engine reports each cut, hit, step and throw, so a sound comes in the same moment as the movement.
   Loaded after art.js and before app.js. The app calls: TempleSound.set({music, sfx}), .ui(kind), .talk(true or false). Without this file the page still works. */
(function (root) {
  "use strict";
  /*LIST*/
  const LIST = {
    "sword": {"g": 1, "cuts": [[1.75, 0, 8544], [1.82, 8544, 7968], [1.31, 16512, 9984], [2.12, 26496, 10560], [1.46, 37056, 9216], [1.55, 46272, 9216], [1.55, 55488, 9216], [1.4, 64704, 6048], [1.14, 70752, 8256], [1.71, 79008, 7104], [1.5, 86112, 7776], [0.67, 93888, 8160], [2.19, 102048, 7776], [0.86, 109824, 6888], [1.67, 116712, 10464], [2.51, 127176, 7680], [0.52, 134856, 5479], [1.96, 140335, 9024], [2.45, 149359, 6816], [1.97, 156175, 9600], [4.04, 165775, 9602], [9.08, 175377, 14784], [8.85, 190161, 15264], [12.23, 205425, 15360], [5.03, 220785, 7776], [7.63, 228561, 14496], [0.97, 243057, 5217], [1.94, 248274, 7488], [4.2, 255762, 6576], [2.65, 262338, 8160], [3.2, 270498, 8767], [3.7, 279265, 6048], [3.36, 285313, 10019], [1.15, 295332, 5568], [2.19, 300900, 10464]]},
    "stick": {"g": 1, "cuts": [[1.1, 0, 9185], [1.24, 9185, 13296], [1.14, 22481, 11136], [0.56, 33617, 10800], [7.79, 44417, 7096], [12.36, 51513, 9706], [10.52, 61219, 9601], [11.03, 70820, 7410], [0.58, 78230, 8928], [3.87, 87158, 6470], [2.35, 93628, 7202], [2.46, 100830, 6336], [2.8, 107166, 6679], [2.36, 113845, 6144], [5.12, 119989, 6576], [1.22, 126565, 5636], [1.93, 132201, 6144], [0.75, 138345, 6576], [0.82, 144921, 8143], [0.81, 153064, 17010]]},
    "clash": {"g": 1, "cuts": [[1.12, 0, 28803], [0.45, 28803, 33192], [1.51, 61995, 14038], [1.92, 76033, 26303], [1.82, 102336, 29226], [1.69, 131562, 31885], [2.21, 163447, 28337], [2.51, 191784, 25467], [2.62, 217251, 31831], [1.19, 249082, 30144], [3.06, 279226, 21602], [6.82, 300828, 37987], [1.05, 338815, 33792], [1.04, 372607, 17856], [1.78, 390463, 16907], [1.58, 407370, 18816], [3.62, 426186, 11323], [4.66, 437509, 40391], [0.9, 477900, 17472], [0.89, 495372, 16320], [3.39, 511692, 13567], [3.14, 525259, 12941], [2.59, 538200, 11897], [2.29, 550097, 14508], [1.17, 564605, 14455], [2.42, 579060, 13463], [8.44, 592523, 30789], [2.91, 623312, 13047], [1.12, 636359, 13056], [1.01, 649415, 11328], [1.0, 660743, 15072], [0.9, 675815, 35904], [2.39, 711719, 9184], [2.88, 720903, 29856], [3.5, 750759, 11376], [4.46, 762135, 29534], [0.86, 791669, 16416], [4.05, 808085, 14820], [0.66, 822905, 12367], [14.91, 835272, 29472], [1.66, 864744, 15840], [10.44, 880584, 9601], [10.04, 890185, 21984], [3.15, 912169, 18912], [2.33, 931081, 14880]]},
    "crack": {"g": 1, "cuts": [[0.85, 0, 19312], [3.25, 19312, 20448], [5.2, 39760, 19872], [9.0, 59632, 18528], [5.82, 78160, 13920], [14.03, 92080, 13056], [6.99, 105136, 9312], [8.51, 114448, 8256], [13.58, 122704, 12002], [3.12, 134706, 14716], [3.0, 149422, 21914], [2.8, 171336, 12316], [0.75, 183652, 8454], [1.33, 192106, 4696], [1.09, 196802, 7410]]},
    "block": {"g": 1, "cuts": [[0.8, 0, 14880], [0.47, 14880, 14976], [0.59, 29856, 8448], [0.51, 38304, 6786], [0.49, 45090, 9600], [0.94, 54690, 8560], [0.69, 63250, 7411], [0.93, 70661, 2923], [0.57, 73584, 8736], [0.54, 82320, 11481]]},
    "wood": {"g": 1, "cuts": [[4.76, 0, 21408], [5.66, 21408, 17856], [4.84, 39264, 18240], [7.75, 57504, 12000], [8.46, 69504, 11232], [3.53, 80736, 6336], [1.19, 87072, 20832], [10.15, 107904, 8736], [0.32, 116640, 6264], [3.26, 122904, 13359]]},
    "kiai": {"g": 1, "cuts": [[0.9, 0, 44461], [2.4, 44461, 26403], [1.81, 70864, 35899], [6.26, 106763, 23167], [7.91, 129930, 36525], [4.05, 166455, 32247], [3.25, 198702, 29740], [8.15, 228442, 22854], [0.7, 251296, 48240], [1.93, 299536, 31306], [4.03, 330842, 12419], [0.52, 343261, 28224], [4.49, 371485, 38194], [7.59, 409679, 16176], [2.06, 425855, 44454], [0.64, 470309, 23808], [3.91, 494117, 12836], [6.27, 506953, 28595], [0.4, 535548, 45497], [4.15, 581045, 11375], [9.28, 592420, 8245], [2.6, 600665, 31204]]},
    "ha": {"g": 1, "cuts": [[2.34, 0, 8871], [2.56, 8871, 8974], [1.75, 17845, 10018], [2.06, 27863, 8974], [2.23, 36837, 8453], [2.68, 45290, 8453], [4.09, 53743, 6679], [2.26, 60422, 12418], [2.18, 72840, 8349], [4.28, 81189, 14714], [4.83, 95903, 8244], [3.64, 104147, 7827], [4.3, 111974, 7096], [0.69, 119070, 5219], [4.73, 124289, 7931], [2.98, 132220, 6782], [4.84, 139002, 7200], [9.65, 146202, 8452], [0.45, 154654, 5636], [4.42, 160290, 7304], [3.2, 167594, 8142], [0.6, 175736, 5323], [2.78, 181059, 7410], [12.49, 188469, 9288], [1.04, 197757, 12418]]},
    "effort": {"g": 1, "cuts": [[0.93, 0, 13359], [0.81, 13359, 11271], [0.87, 24630, 12001], [0.58, 36631, 11896], [0.63, 48527, 8452], [0.92, 56979, 9601], [0.92, 66580, 9601], [1.32, 76181, 10958], [1.34, 87139, 10122], [3.81, 97261, 8557], [5.71, 105818, 7931], [0.44, 113749, 15444], [0.76, 129193, 16594], [0.98, 145787, 6048], [1.47, 151835, 13881], [2.31, 165716, 8064], [1.22, 173780, 7584], [0.54, 181364, 5948], [0.94, 187312, 6816], [1.19, 194128, 9216], [0.9, 203344, 5952], [0.82, 209296, 7680], [3.26, 216976, 12626], [1.64, 229602, 7200], [1.19, 236802, 15026], [2.42, 251828, 7930]]},
    "pain": {"g": 1, "cuts": [[0.69, 0, 12001], [0.73, 12001, 9601], [0.73, 21602, 9601], [1.05, 31203, 10958], [1.06, 42161, 10122], [3.03, 52283, 8557], [4.53, 60840, 7931], [0.35, 68771, 15444], [0.6, 84215, 16594], [0.78, 100809, 6048]]},
    "hm": {"g": 1, "cuts": [[0.44, 0, 16281], [1.39, 16281, 15936], [2.83, 32217, 21187], [2.35, 53404, 21186], [1.06, 74590, 15360], [1.74, 89950, 18161], [1.29, 108111, 21500], [0.9, 129611, 20352], [2.28, 149963, 20664]]},
    "gasp": {"g": 1, "cuts": [[1.73, 0, 7826], [1.45, 7826, 8141], [1.8, 15967, 7723], [15.23, 23690, 9182], [0.7, 32872, 7670], [12.3, 40542, 7305], [0.56, 47847, 7200], [5.44, 55047, 8064]]},
    "breath": {"g": 1, "cuts": [[1.06, 0, 8871], [1.46, 8871, 8453], [0.88, 17324, 8244], [1.2, 25568, 7827], [1.18, 33395, 8245]]},
    "crowd": {"g": 1, "cuts": [[0.86, 0, 92736], [1.01, 92736, 91776], [0.66, 184512, 91008], [0.82, 275520, 90912], [1.12, 366432, 88416]]},
    "step": {"g": 1, "cuts": [[1.66, 0, 7008], [4.09, 7008, 5568], [2.73, 12576, 5952], [2.22, 18528, 7200], [2.22, 25728, 8064], [1.26, 33792, 5760], [2.34, 39552, 7296], [2.6, 46848, 6528], [9.78, 53376, 4992], [12.63, 58368, 10368], [1.83, 68736, 11328], [7.43, 80064, 4800], [5.31, 84864, 3264], [6.27, 88128, 4992], [4.7, 93120, 3936], [12.38, 97056, 4608], [1.88, 101664, 10021], [11.61, 111685, 4704], [2.18, 116389, 8663], [12.85, 125052, 4800], [8.7, 129852, 2880], [1.63, 132732, 10020], [2.34, 142752, 7872], [3.37, 150624, 11065], [2.93, 161689, 9120], [3.43, 170809, 7584], [2.31, 178393, 9696], [1.2, 188089, 9185], [5.63, 197274, 8448], [2.61, 205722, 6720], [1.91, 212442, 9216], [1.02, 221658, 10332], [3.11, 231990, 7968], [5.71, 239958, 9696], [5.66, 249654, 10560], [3.71, 260214, 8448], [3.46, 268662, 3264], [2.71, 271926, 7680], [2.04, 279606, 4896], [1.44, 284502, 8352]]},
    "snowstep": {"g": 1, "cuts": [[1.09, 0, 17952], [1.32, 17952, 21696], [1.09, 39648, 18336], [1.08, 57984, 16320], [3.42, 74304, 23232], [5.32, 97536, 22752], [8.49, 120288, 22176], [4.19, 142464, 22080], [2.92, 164544, 22464], [3.41, 187008, 23328], [12.24, 210336, 24000], [9.71, 234336, 17376], [5.17, 251712, 26112], [4.14, 277824, 22944], [12.45, 300768, 22272], [8.35, 323040, 22848], [1.17, 345888, 25440], [13.06, 371328, 22368], [2.14, 393696, 29088], [3.08, 422784, 25632]]},
    "draw": {"g": 1, "cuts": [[10.5, 0, 54477], [3.44, 54477, 21186], [3.52, 75663, 16777], [9.54, 92440, 13986], [7.25, 106426, 39448], [2.07, 145874, 14880], [2.03, 160754, 14716], [2.02, 175470, 15239], [6.09, 190709, 6720], [0.61, 197429, 36944], [2.16, 234373, 6365], [1.02, 240738, 8064], [0.55, 248802, 9756], [6.45, 258558, 17760]]},
    "fall": {"g": 1, "cuts": [[0.81, 0, 21600], [1.48, 21600, 16320], [1.12, 37920, 27744], [4.26, 65664, 14401], [4.81, 80065, 13044], [0.61, 93109, 18992], [3.05, 112101, 8496], [0.5, 120597, 8928], [0.54, 129525, 11520], [2.68, 141045, 14592], [4.35, 155637, 7488], [0.84, 163125, 10231], [0.83, 173356, 13536], [0.86, 186892, 15264], [0.83, 202156, 8928]]},
    "dig": {"g": 1, "cuts": [[2.05, 0, 7104], [2.33, 7104, 7872], [2.34, 14976, 8640], [1.63, 23616, 20544], [2.8, 44160, 12768], [2.87, 56928, 10272], [5.02, 67200, 6624], [3.26, 73824, 8976], [2.7, 82800, 9393], [3.51, 92193, 6888], [1.5, 99081, 11898], [4.62, 110979, 11424], [7.53, 122403, 13056], [3.83, 135459, 8160], [4.83, 143619, 9696], [3.16, 153315, 15168], [2.51, 168483, 25050], [3.55, 193533, 25885], [3.54, 219418, 15447], [4.39, 234865, 6576], [2.68, 241441, 8141], [5.36, 249582, 8558], [1.9, 258140, 11169], [4.07, 269309, 9289], [2.22, 278598, 14784]]},
    "dirt": {"g": 1, "cuts": [[1.71, 0, 25056], [2.09, 25056, 15360], [3.68, 40416, 16320], [5.61, 56736, 29952], [5.67, 86688, 25056], [1.88, 111744, 36013], [0.72, 147757, 37787], [11.73, 185544, 16704], [3.74, 202248, 6432], [2.43, 208680, 36328], [3.95, 245008, 14496], [6.55, 259504, 11616], [2.35, 271120, 8160], [3.36, 279280, 6528], [11.82, 285808, 4320]]},
    "neigh": {"g": 1, "cuts": [[2.1, 0, 48072], [2.84, 48072, 42144], [2.02, 90216, 46649], [2.04, 136865, 42054], [2.9, 178919, 26513], [0.86, 205432, 45408], [3.98, 250840, 36768], [2.89, 287608, 18262], [0.86, 305870, 43200], [2.64, 349070, 18053]]},
    "snort": {"g": 1, "cuts": [[2.18, 0, 10848], [1.57, 10848, 18816], [1.94, 29664, 16608], [1.97, 46272, 12864]]},
    "gallop": {"g": 1, "cuts": [[0.58, 0, 170304], [1.68, 170304, 170784], [1.73, 341088, 162687], [2.2, 503775, 165415], [1.28, 669190, 173772], [0.52, 842962, 161963], [0.85, 1004925, 163223], [1.12, 1168148, 170205], [0.46, 1338353, 127422]]},
    "hoof": {"g": 1, "cuts": [[2.33, 0, 6816], [3.17, 6816, 7296], [1.8, 14112, 7296], [2.92, 21408, 7296], [4.82, 28704, 6816], [5.72, 35520, 7008], [8.24, 42528, 9312], [3.18, 51840, 5952], [11.23, 57792, 10752], [3.61, 68544, 10560], [11.68, 79104, 11232], [12.51, 90336, 10560], [6.61, 100896, 10272], [7.0, 111168, 7488], [2.46, 118656, 11040], [2.52, 129696, 10368], [2.58, 140064, 8928], [3.31, 148992, 10272], [3.38, 159264, 9600], [2.76, 168864, 11808], [4.46, 180672, 11904], [1.63, 192576, 8867], [1.76, 201443, 7407], [5.89, 208850, 11808], [15.45, 220658, 5472]]},
    "bow": {"g": 1, "cuts": [[1.04, 0, 7773], [1.68, 7773, 11808], [7.71, 19581, 10656], [5.37, 30237, 15552], [3.89, 45789, 6720], [3.25, 52509, 11040], [1.82, 63549, 6528], [1.18, 70077, 12000], [1.63, 82077, 4800], [1.36, 86877, 3548]]},
    "arrow": {"g": 1, "cuts": [[4.11, 0, 8256], [12.71, 8256, 4416], [5.9, 12672, 6144], [6.67, 18816, 4992], [0.42, 23808, 5218], [0.42, 29026, 4382], [1.4, 33408, 6912], [0.41, 40320, 3966], [0.41, 44286, 4070], [2.39, 48356, 6432], [1.6, 54788, 6720], [6.98, 61508, 3936], [3.98, 65444, 3936], [1.1, 69380, 6816], [3.19, 76196, 5856], [0.89, 82052, 9312], [0.62, 91364, 8256], [1.12, 99620, 8928], [1.05, 108548, 9216]]},
    "arrowhit": {"g": 1, "cuts": [[1.93, 0, 15120], [1.51, 15120, 6313], [3.98, 21433, 4224], [1.17, 25657, 7408], [1.12, 33065, 5184], [5.48, 38249, 11065], [1.36, 49314, 4800], [1.29, 54114, 11520], [1.11, 65634, 14400], [5.69, 80034, 27765]]},
    "thunder": {"g": 1, "cuts": [[1.0, 0, 129216], [1.39, 129216, 105408], [0.95, 234624, 130176], [3.72, 364800, 134016], [3.23, 498816, 136512], [0.88, 635328, 137019], [3.79, 772347, 136320], [2.68, 908667, 135072], [1.86, 1043739, 135456], [0.87, 1179195, 136494], [1.3, 1315689, 103200], [0.8, 1418889, 141216], [0.88, 1560105, 79098], [0.87, 1639203, 136704], [1.46, 1775907, 132288]]},
    "rumble": {"g": 1, "cuts": [[2.41, 0, 155616], [1.87, 155616, 95616], [2.38, 251232, 78432], [0.95, 329664, 134400], [0.7, 464064, 158016], [0.53, 622080, 156672], [1.22, 778752, 160512], [0.82, 939264, 158688], [0.64, 1097952, 132864], [0.5, 1230816, 123840], [0.21, 1354656, 160914], [0.27, 1515570, 161745], [0.85, 1677315, 137736], [0.65, 1815051, 158516], [0.64, 1973567, 158100], [1.13, 2131667, 162240]]},
    "bomb": {"g": 1, "cuts": [[0.67, 0, 59808], [0.63, 59808, 38784], [0.82, 98592, 53433], [0.95, 152025, 38819], [0.75, 190844, 21188]]},
    "uguisu": {"g": 1, "cuts": [[0.96, 0, 36192], [0.99, 36192, 44928], [0.46, 81120, 55392], [1.3, 136512, 16608], [1.12, 153120, 54336], [1.01, 207456, 56556], [0.72, 264012, 55008], [0.49, 319020, 54720], [1.42, 373740, 54144], [0.93, 427884, 7776]]},
    "bell": {"g": 1, "cuts": [[0.81, 0, 264192], [3.1, 264192, 272988], [0.65, 537180, 116736], [0.54, 653916, 139488], [0.29, 793404, 59520]]},
    "chime": {"g": 1, "cuts": [[1.6, 0, 54890], [1.01, 54890, 54048], [0.87, 108938, 70859], [0.63, 179797, 32779], [2.02, 212576, 16595]]},
    "tea": {"g": 1, "cuts": [[2.14, 0, 185376], [4.36, 185376, 182160], [4.46, 367536, 129024], [13.43, 496560, 172512], [0.84, 669072, 152352]]},
    "horn": {"g": 1, "cuts": [[1.35, 0, 153888], [1.06, 153888, 261312], [0.86, 415200, 216576], [0.77, 631776, 220224], [0.81, 852000, 224064], [0.75, 1076064, 125088], [1.79, 1201152, 136694], [0.61, 1337846, 226848], [0.76, 1564694, 150528], [4.45, 1715222, 15168], [2.44, 1730390, 184116], [0.45, 1914506, 207360], [0.32, 2121866, 88914], [1.48, 2210780, 136704]]},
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
    "smash": {"g": 1, "cuts": [[1.21, 0, 42055], [1.18, 42055, 33918], [1.6, 75973, 16320]]},
    "splash": {"g": 1, "cuts": [[0.87, 0, 52492], [1.03, 52492, 47232], [1.59, 99724, 50721]]},
    "bucket": {"g": 1, "cuts": [[5.7, 0, 12288]]},
    "bowls": {"g": 1, "cuts": [[1.27, 0, 44016], [0.85, 44016, 40032], [1.16, 84048, 29020], [3.03, 113068, 26933]]},
    "bowl": {"g": 1, "cuts": [[1.33, 0, 28008]]},
    "unsheath": {"g": 1, "cuts": [[0.97, 0, 43622], [4.85, 43622, 21186], [0.75, 64808, 13409], [4.98, 78217, 16777]]},
    "slide": {"g": 1, "cuts": [[2.83, 0, 10646], [6.19, 10646, 4383]]},
    "lock": {"g": 1, "cuts": [[2.96, 0, 5740], [2.82, 5740, 2712]]}
  };
  /*END LIST*/
  /* a line with "cuts" is one file with many variations: [loudness, first byte, bytes]. Each one becomes an own sound: sword#0, sword#1 ... */
  for (const n of Object.keys(LIST)) if (LIST[n].cuts) { LIST[n].cuts.forEach(([g, o, l], i) => { LIST[n + "#" + i] = { g, set: n, pack: n, o, l }; }); delete LIST[n]; }
  const T = root.Theodor, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), R = Math.random, pick = a => a[Math.floor(R() * a.length)];
  const on = { music: false, sfx: false }, log = [];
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
      ctx.onstatechange = () => { ready = ctx.state === "running"; };
    } catch (e) { dead = true; ctx = null; console.warn("sound", e); }
  }
  /* The browser allows sound only after a click or a key */
  function wake() {
    if (dead || !on.music && !on.sfx || document.hidden) return;
    start(); if (!ctx) return;
    if (ctx.state === "running") { ready = true; return; }
    ctx.resume().then(() => { ready = ctx.state === "running"; tick(); }).catch(() => {});
  }
  for (const e of ["pointerdown", "keydown", "touchend"]) addEventListener(e, wake, { capture: true, passive: true });
  document.addEventListener("visibilitychange", () => { if (!ctx) return; if (document.hidden) { ctx.suspend().catch(() => {}); for (const d of deck) d.el.pause(); } else wake(); });

  /* ---------- files: loaded when they are needed, then kept ---------- */
  const bytes = {}, bufs = {};
  const load = n => bytes[n] || (bytes[n] = fetch("audio/" + n + ".mp3").then(r => { if (!r.ok) throw new Error(n + " " + r.status); return r.arrayBuffer(); }).catch(e => { delete bytes[n]; throw e; }));
  const held = [];
  function buffer(n) {
    if (bufs[n]) return bufs[n]; const it = LIST[n];
    const p = load(it.pack || n).then(b => ctx.decodeAudioData(it.pack ? b.slice(it.o, it.o + it.l) : b.slice(0))).then(b => {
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
  function bed(n, v, rate = 1) {
    let q = beds[n]; if (!q) { if (v < .01 || !SET[n]) return; q = beds[n] = { v: 0, f: pick(SET[n]) }; q.g = gain(0, amb); buffer(q.f).then(b => { if (q !== beds[n]) return; q.s = ctx.createBufferSource(); q.s.buffer = b.b; q.s.loop = true; q.s.connect(q.g); q.s.start(0, R() * b.b.duration); }, () => { delete beds[n]; }); }
    if (Math.abs(q.v - v) > .015 || v === 0 && q.v) { q.v = v; glide(q.g.gain, v * (LIST[q.f].g || 1), 1.6); }
    if (q.s) q.s.playbackRate.setTargetAtTime(rate, ctx.currentTime, .5);
    if (v < .01) { q.off = q.off || sec(); if (sec() - q.off > 8) { try { q.s && q.s.stop(); } catch (e) {} q.g.disconnect(); delete beds[n]; } } else q.off = 0;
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
    for (const n of BEDS) bed(n, v[n] || 0);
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
  function tune(m, name) {
    const n = name || pick(TUNES[m].filter(x => !heard.includes(x))) || TUNES[m][0]; if (!n) return; heard.push(n); if (heard.length > Math.max(1, Math.floor(TUNES[m].length * .6))) heard.splice(0, heard.length - Math.max(1, Math.floor(TUNES[m].length * .6))); for (const d of deck) d.to = 0;
    let d = deck.find(d => d.n === n); if (d) { d.to = 1; d.m = m; d.el.playbackRate = speed(n, m); return; }
    d = { n, m, to: 1, el: new Audio(), v: 0 }; deck.push(d); d.g = gain(0, music);
    load(n).then(b => { delete bytes[n]; d.url = URL.createObjectURL(new Blob([b], { type: "audio/mpeg" })); d.el.preload = "auto"; d.el.src = d.url; d.el.preservesPitch = d.el.webkitPreservesPitch = true; d.el.loop = TUNES[m].length < 2; d.el.defaultPlaybackRate = d.el.playbackRate = speed(n, m); ctx.createMediaElementSource(d.el).connect(d.g); d.ok = true; d.el.onended = () => { if (d.to) { since = -99; mood = ""; } }; conduct(); }).catch(e => { console.warn("music", e); d.bad = true; const i = deck.indexOf(d); if (i >= 0) deck.splice(i, 1); });
  }
  function conduct() {
    const S = eye, m = want(S), t = sec();
    if (on.music && m !== mood && (t - since > 5 || m === "battle")) { mood = m; since = t; tune(m); }
    /* he reads: very low. He sees a picture: louder. The voice reads aloud: almost nothing */
    const lv = (S ? 1 : .5) * (talking ? .18 : 1);
    for (const d of [...deck]) {
      const v = on.music ? d.to * LEVEL[d.m] * (LIST[d.n].g || 1) * lv : 0; if (!d.ok) continue;
      if (Math.abs(v - d.v) > .004) { d.v = v; glide(d.g.gain, v, v ? 2.2 : 1.6); d.quiet = v ? 0 : t; }
      if (v && d.el.paused && ready) d.el.play().catch(() => {});
      if (!v && t - (d.quiet || t) > 3) { d.el.pause(); if (!d.to) { d.g.disconnect(); URL.revokeObjectURL(d.url); d.el.removeAttribute("src"); deck.splice(deck.indexOf(d), 1); } }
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
