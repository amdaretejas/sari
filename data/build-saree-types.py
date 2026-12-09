"""
Builds data/saree-types.csv, a reference catalogue of Indian saree weaves.

Researched from public sources (listed per row). Where sources disagreed the
value is left as "unverified" rather than guessed. GI years especially come
from retailer blogs and Wikipedia, not the Geographical Indications Registry,
so treat them as a starting point for a buyer conversation, not as fact to
print on a product page.
"""
import csv, pathlib

COLS = [
    "slug", "name", "also_known_as", "origin_state", "origin_town",
    "technique", "fabric", "typical_occasion", "gi_tag_year", "gi_confidence",
    "price_band_inr_indicative", "weave_days_indicative",
    "origin_story", "how_to_identify", "care", "sources",
]

R = lambda *a: dict(zip(COLS, a))

ROWS = [
 R("banarasi","Banarasi","Banaras brocade","Uttar Pradesh","Varanasi",
   "Brocade weaving with zari supplementary weft","Katan silk / organza / georgette","Wedding","2009","likely",
   "15000-250000","15-30",
   "Woven in Varanasi, the craft took its present form under Mughal patronage in the 16th-17th centuries, when Persian floral vines and zari technique met an older local silk-weaving tradition. Sources differ on how much predates the Mughals; Varanasi was already known for fine silk.",
   "Dense gold or silver zari in Mughal floral and vine motifs. Turn it over: real brocade shows floats of zari on the reverse, and the weave is heavy for its size.",
   "Dry clean only. Store folded in cotton muslin, refold every few months so the zari does not crack along one line.",
   "fibre2fashion.com; azafashions.com; umaybenaras.in"),

 R("kanjivaram","Kanjivaram","Kanchipuram silk","Tamil Nadu","Kanchipuram",
   "Korvai: body, border and pallu woven separately and interlocked","Mulberry silk with pure zari","Wedding","2005","likely",
   "12000-200000","10-21",
   "From the temple town of Kanchipuram. The saree is built from three separately woven pieces, with the contrast border joined to the body by the korvai method using supplementary warp threads, which is why the border often differs sharply in colour from the body.",
   "Tug gently at the join between body and border: on a true korvai the seam is interlocked, not stitched, and will not separate. The silk is thick and the saree is heavy.",
   "Dry clean. Keep away from damp. Air it once or twice a year rather than leaving it sealed.",
   "imp-art.org; mysilklove.com"),

 R("paithani","Paithani","","Maharashtra","Paithan; woven today mostly in Yeola, Nashik",
   "Tapestry weave with interlocked wefts","Silk with pure zari","Wedding","2010","likely",
   "15000-300000","20-60",
   "Named after Paithan, the ancient city of Pratishthan, with a tradition sources trace back around two thousand years. Most weaving now happens in Yeola. Motifs are woven into the cloth rather than added on top.",
   "Look at the back of the pallu: because the wefts are interlocked, the peacock or lotus motif reads almost the same on both sides. An embroidered or printed imitation does not.",
   "Dry clean only. Never fold along the zari pallu; roll it if you can.",
   "en.wikipedia.org/wiki/Paithani; mysilklove.com"),

 R("patola","Patola","Patan Patola","Gujarat","Patan",
   "Double ikat: warp and weft both tie-dyed before weaving","Silk","Wedding","unverified","unverified",
   "150000-700000","120-365",
   "From Patan in Gujarat. Both the warp and the weft threads are tie-dyed to the final pattern before a single thread is woven, so the design must line up in two directions at once on the loom. A true Patan Patola can take months to a year.",
   "The pattern is equally sharp on both faces, and edges of motifs are slightly feathered rather than crisp, which is the signature of resist dyeing rather than printing.",
   "Dry clean. These are heirloom pieces; store flat, away from light.",
   "mysilklove.com; luxurionworld.com"),

 R("bandhani","Bandhani","Bandhej","Gujarat / Rajasthan","Kutch; Jaipur; Jodhpur",
   "Tie-and-dye: cloth pinched and tied into thousands of points, then dyed","Georgette / cotton / silk","Festive","unverified","unverified",
   "1500-25000","3-20",
   "A tie-and-dye craft of Kutch in Gujarat and of Jaipur and Jodhpur in Rajasthan. The cloth is pinched into tiny points and tied with thread before dyeing, so each dot is made by hand.",
   "Open a fold and look closely: real bandhani dots are slightly irregular and you can often still feel the puckering where the thread was tied. Printed imitations are perfectly even.",
   "First wash separately in cold water; the dye bleeds. Do not wring.",
   "mysilklove.com; ijabojyu.com"),

 R("chanderi","Chanderi","","Madhya Pradesh","Chanderi, Ashoknagar district",
   "Fine handloom weaving, often with zari butis","Chanderi cotton / silk-cotton / pure silk","Festive","unverified","unverified",
   "3000-30000","5-15",
   "Woven in the town of Chanderi, with a tradition sources date between the 2nd and 7th centuries. Known for cloth so sheer it is often described as glass-like, yet still crisp.",
   "Hold it to the light: Chanderi is translucent but does not feel flimsy. Small woven butis, not printed ones, scattered across the body.",
   "Hand wash gently or dry clean. Starch lightly to keep the crispness.",
   "en.wikipedia.org/wiki/Chanderi_sari"),

 R("kota-doria","Kota Doria","Kota Doriya, Masuria","Rajasthan","Kota and the Hadoti belt",
   "Throw-shuttle pit loom producing the square khat check","Cotton and silk mixed yarn","Daily","unverified","unverified",
   "1200-12000","3-10",
   "Woven around Kota. The signature square check, called khat, comes from using cotton and silk yarns of different densities in both warp and weft. Sources say the craft arrived with weavers brought from Mysore roughly 250 years ago.",
   "The tiny transparent squares should be visible against the light and feel slightly raised. Very light in the hand for its size.",
   "Hand wash in cold water. Dry in shade. Iron on low with a cloth over it.",
   "vikaspedia.in; shashikalasarees.com; iift.ac.in"),

 R("ajrakh","Ajrakh","","Gujarat / Rajasthan","Ajrakhpur, Kutch; Barmer",
   "Resist block printing, many rounds, traditionally natural dyes","Cotton / modal / silk","Daily","unverified","unverified",
   "2500-20000","14-21",
   "A block-printing craft of Kutch. Carved wooden blocks stamp resist paste and dye in repeated rounds, traditionally with indigo and madder, so the cloth is worked on both sides over many days.",
   "Deep indigo and madder red with geometric and floral blocks. Slight registration shifts between blocks are a sign of hand printing, not a flaw.",
   "Wash separately first few times. Natural dyes soften with age rather than fading flat.",
   "parisera.com; textileexport.in"),

 R("leheriya","Leheriya","Lehariya","Rajasthan","Jaipur; Jodhpur",
   "Resist tie-dye producing diagonal waves","Georgette / chiffon / cotton","Festive","unverified","unverified",
   "1500-15000","2-7",
   "A Rajasthani tie-dye named from the Hindi word for waves. The cloth is rolled diagonally and tied at intervals before dyeing, which produces the running diagonal stripe.",
   "The waves run on the diagonal and vary slightly in width. A printed version has stripes of identical width.",
   "Hand wash cold, separately. Do not soak.",
   "parisera.com; ijabojyu.com"),

 R("sambalpuri","Sambalpuri","Bandha ikat","Odisha","Western Odisha: Bargarh, Sonepur, Sambalpur",
   "Bandha ikat: warp and weft tie-dyed before weaving","Cotton / silk","Festive","unverified","likely",
   "2500-40000","15-45",
   "Handwoven by artisan families across western Odisha. The yarn is tie-dyed to the pattern before weaving, so shankha, chakra and flower motifs emerge from the threads themselves.",
   "Motifs have the soft feathered edge of ikat. The design appears on both sides.",
   "Hand wash cold first time. Dry in shade.",
   "en.wikipedia.org/wiki/Sambalpuri_sari"),

 R("pochampally","Pochampally","Pochampally Ikat, Telia Rumal","Telangana","Bhoodan Pochampally",
   "Single and double ikat","Silk / cotton","Festive","2005","likely",
   "3000-45000","10-30",
   "From Bhoodan Pochampally in Telangana, where sources count around ten thousand weavers. Known for resist-dyed geometric patterns in both single and double ikat.",
   "Sharp geometric diamonds and chevrons with the characteristic blurred ikat edge.",
   "Dry clean silk. Hand wash cotton cold.",
   "en.wikipedia.org/wiki/Pochampally_sari"),

 R("maheshwari","Maheshwari","","Madhya Pradesh","Maheshwar",
   "Handloom weaving with reversible borders","Silk-cotton blend","Daily","2010","likely",
   "2500-20000","5-12",
   "Woven in Maheshwar on the Narmada. Light silk-cotton with plain or striped bodies and distinctive reversible borders, so the saree can be worn either way.",
   "The border is genuinely reversible, showing a different colour on each face.",
   "Hand wash gently. Light starch.",
   "en.wikipedia.org/wiki/Maheshwari_Saree"),

 R("jamdani","Jamdani","Dhakai Jamdani, Uppada Jamdani","West Bengal (also Bangladesh)","Dhaka; Shantipur; Uppada",
   "Supplementary weft hand-picked on the loom","Fine cotton / silk-cotton","Festive","unverified","unverified",
   "4000-60000","15-60",
   "A discontinuous supplementary weft technique in which each motif is picked by hand on the loom, with no mechanical jacquard. Sources disagree on origin and GI: Bangladesh holds a Jamdani GI, and Indian sources list separate registrations.",
   "Motifs appear to float on sheer ground. On the reverse you can see the cut thread ends where each motif was finished by hand.",
   "Dry clean, or very gentle hand wash. Extremely fine; avoid wringing.",
   "en.wikipedia.org/wiki/Jamdani; en.wikipedia.org/wiki/Uppada_Jamdani_sari"),

 R("chikankari","Chikankari","Lucknowi","Uttar Pradesh","Lucknow",
   "Hand embroidery in white thread, 30+ named stitches","Cotton / georgette / chiffon","Festive","2008","likely",
   "2500-40000","10-45",
   "A Lucknow hand-embroidery tradition using more than thirty named stitches, classically white thread on pale cloth, with shadow work read from the reverse of the fabric.",
   "Look at the back: shadow work (bakhiya) is stitched on the reverse so the motif shows softly through. Machine imitation has uniform stitches and loose floats.",
   "Hand wash cold, mild detergent. Do not brush the embroidery.",
   "ijabojyu.com; luxurionworld.com"),

 R("kasavu","Kasavu","Kerala saree, Settu mundu","Kerala","Balaramapuram; Chendamangalam",
   "Plain handloom weave with a gold zari border","Unbleached cotton with zari","Festive","2009","likely",
   "1500-20000","3-10",
   "The off-white cotton saree of Kerala with a gold kasavu border, associated with Balaramapuram and Chendamangalam and worn at Onam and Vishu.",
   "The ground is unbleached cream, not bleached white, and the gold border is woven in rather than attached.",
   "Hand wash cold. Do not bleach. Starch lightly.",
   "luxurionworld.com; ijabojyu.com"),

 R("muga","Muga silk","","Assam","Sualkuchi and the Brahmaputra valley",
   "Handloom weaving in wild Muga silk","Muga silk","Wedding","2007","likely",
   "15000-120000","20-60",
   "Woven from Muga, a wild silk reared only in Assam, with a natural golden colour that deepens rather than fades with each wash.",
   "A deep natural gold that was never dyed. Unusually strong thread for silk.",
   "Dry clean, or traditional gentle wash. Gains lustre with age.",
   "luxurionworld.com; caleidoscope.in"),

 R("tussar","Tussar silk","Kosa silk","Jharkhand / Bihar / Chhattisgarh","Bhagalpur; Kuchai",
   "Handloom weaving in wild tussar silk","Tussar silk","Festive","unverified","unverified",
   "3000-35000","7-21",
   "Woven from wild tussar silk across the eastern states, often painted or block printed afterwards. Jharkhand's Kuchai tussar is listed by some sources as separately GI-tagged.",
   "A dry, slightly coarse hand and a natural honey tone, quite unlike the slipperiness of mulberry silk.",
   "Dry clean. Tussar creases easily; roll rather than fold.",
   "caleidoscope.in; textileexport.in"),

 R("organza","Organza","Kora (when Banarasi)","Not region-specific; Banarasi organza from Varanasi","Varanasi for Kora",
   "Sheer plain weave, often with zari or embroidery added","Silk organza","Festive","not applicable","not applicable",
   "3000-35000","5-15",
   "Organza is a fabric rather than a regional craft: a sheer, crisp plain weave. In Varanasi it is called Kora and is woven with Banarasi zari work, which is where the two traditions meet.",
   "Transparent and crisp rather than soft. Holds its shape and stands slightly away from the body.",
   "Dry clean. Store flat or rolled; hard creases are difficult to remove.",
   "fibre2fashion.com; umaybenaras.in"),
]

out = pathlib.Path(__file__).with_name("saree-types.csv")
with out.open("w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=COLS)
    w.writeheader()
    w.writerows(ROWS)
print(f"wrote {out.name}: {len(ROWS)} saree types, {len(COLS)} columns")
