// Curated interactive demo book modeled directly on the 4 educational .docx samples
// (Indian Polity Articles/Schedules, Counting of Figures w/ SVG diagrams, Bilingual English-Hindi Vocabulary, Geometry w/ Math & Formulas)

window.SAMPLE_BOOK = {
  title: "Competitive Exam Master Handbook",
  chapters: [
    {
      id: "ch-polity",
      title: "Indian Constitution: Articles, Parts & Schedules",
      sourceName: "Important Articles, Parts and Schedules_Eng.docx",
      hasHindi: false,
      blocks: [
        {
          id: "b-p-h1", type: "heading", level: 1,
          text: "Important Articles, Parts and Schedules",
          html: "Important Articles, Parts and Schedules"
        },
        {
          id: "b-p-intro", type: "paragraph",
          html: "The Indian Constitution currently has <strong>448 Articles</strong>, divided into <strong>25 Parts</strong> and <strong>12 Schedules</strong>. Originally, it had 395 Articles, 22 Parts, and 8 Schedules. Each Article explains a particular rule or provision related to different subjects, such as the structure of government, citizens’ rights, elections, and other constitutional matters."
        },
        {
          id: "b-p-h2a", type: "heading", level: 2,
          text: "Important Articles Listed by Parts",
          html: "Important Articles Listed by Parts"
        },
        {
          id: "b-p-tbl1", type: "table", hasHeader: true,
          rows: [
            [{ html: "Parts" }, { html: "Subject Covered" }, { html: "Articles" }],
            [{ html: "Part I" }, { html: "The Union and its Territory" }, { html: "Articles 1 to 4" }],
            [{ html: "Part II" }, { html: "Citizenship" }, { html: "Articles 5 to 11" }],
            [{ html: "Part III" }, { html: "Fundamental Rights" }, { html: "Articles 12 to 35" }],
            [{ html: "Part IV" }, { html: "Directive Principles" }, { html: "Articles 36 to 51" }],
            [{ html: "Part IVA" }, { html: "Fundamental Duties" }, { html: "Article 51A" }],
            [{ html: "Part V" }, { html: "The Union" }, { html: "Articles 52–151" }],
            [{ html: "Part VI" }, { html: "The States" }, { html: "Articles 152–237" }],
            [{ html: "Part IX" }, { html: "The Panchayats" }, { html: "Articles 243 to 243O" }],
            [{ html: "Part IXA" }, { html: "The Municipalities" }, { html: "Articles 243P to 243ZG" }],
            [{ html: "Part XV" }, { html: "Elections" }, { html: "Articles 324 to 329A" }],
            [{ html: "Part XVIII" }, { html: "Emergency Provisions" }, { html: "Articles 352 to 360" }],
            [{ html: "Part XX" }, { html: "Amendment of the Constitution" }, { html: "Article 368" }]
          ]
        },
        {
          id: "b-p-h2b", type: "heading", level: 2,
          text: "Important Parts and Articles (Grouped View)",
          html: "Important Parts and Articles (Grouped View)"
        },
        {
          id: "b-p-tbl2", type: "table", hasHeader: true,
          rows: [
            [{ html: "Part" }, { html: "Article" }, { html: "Description" }],
            [{ html: "Part I: The Union and its Territories" }, { html: "Article 1" }, { html: "Declares the name and the territory of the union" }],
            [{ html: "" }, { html: "Article 2" }, { html: "Parliament may by law admit into the Union, or establish, new States" }],
            [{ html: "" }, { html: "Article 3" }, { html: "Formation of new states and alteration of areas, boundaries, or names" }],
            [{ html: "Part III: Fundamental Rights" }, { html: "Article 14" }, { html: "Guarantees equality before the law" }],
            [{ html: "" }, { html: "Article 17" }, { html: "Abolishes untouchability" }],
            [{ html: "" }, { html: "Article 21" }, { html: "Right to life and personal liberty" }],
            [{ html: "" }, { html: "Article 21A" }, { html: "Right to elementary education" }],
            [{ html: "" }, { html: "Article 32" }, { html: "Remedies for enforcement of Fundamental Rights including writs" }],
            [{ html: "Part XVIII: Emergency Provisions" }, { html: "Article 352" }, { html: "Proclamation of Emergency (National Emergency)" }],
            [{ html: "" }, { html: "Article 356" }, { html: "Failure of Constitutional machinery in States (President’s Rule)" }],
            [{ html: "" }, { html: "Article 360" }, { html: "Provisions as to Financial Emergency" }]
          ]
        },
        {
          id: "b-p-h2c", type: "heading", level: 2,
          text: "List of Key Schedules",
          html: "List of Key Schedules"
        },
        {
          id: "b-p-tbl3", type: "table", hasHeader: true,
          rows: [
            [{ html: "Schedule" }, { html: "Subject Discussed" }],
            [{ html: "First Schedule" }, { html: "Lists the States name and their territorial jurisdiction, Union Territories" }],
            [{ html: "Seventh Schedule" }, { html: "Division of powers into Union List, State List, and Concurrent List" }],
            [{ html: "Eighth Schedule" }, { html: "List of 22 Indian languages recognized by the Constitution" }],
            [{ html: "Ninth Schedule" }, { html: "Acts related to land reforms and abolition of Zamindari System<span class='eb-cell-note'>Note: Added by the 1st Amendment Act of 1951.</span>" }],
            [{ html: "Tenth Schedule" }, { html: "Anti-defection law for disqualification of MPs and MLAs<span class='eb-cell-note'>Note: Added by the 52nd Amendment Act of 1985.</span>" }],
            [{ html: "Eleventh Schedule" }, { html: "Powers, authority &amp; responsibilities of Panchayats (29 matters)<span class='eb-cell-note'>Note: Added by the 73rd Amendment Act of 1992.</span>" }],
            [{ html: "Twelfth Schedule" }, { html: "Powers, authority &amp; responsibilities of Municipalities (18 matters)<span class='eb-cell-note'>Note: Added by the 74th Amendment Act of 1992.</span>" }]
          ]
        }
      ]
    },
    {
      id: "ch-reasoning",
      title: "Counting of Figures (Reasoning)",
      sourceName: "Counting of figures.docx",
      hasHindi: false,
      blocks: [
        {
          id: "b-r-h1", type: "heading", level: 1,
          text: "Counting of Figures",
          html: "Counting of Figures"
        },
        {
          id: "b-r-intro", type: "paragraph",
          html: "Counting of Figures is a reasoning concept in which a candidate identifies and counts all possible geometric figures (triangles, squares, rectangles, circles, lines, and cubes) present within a given diagram."
        },
        {
          id: "b-r-h2", type: "heading", level: 2,
          text: "1. Counting of Triangles",
          html: "1. Counting of Triangles"
        },
        {
          id: "b-r-concept", type: "callout", calloutType: "note", tag: "Concept",
          html: "Triangles can be formed by combining smaller triangles or by considering larger enclosing boundaries. Count systematically from smallest to largest."
        },
        {
          id: "b-r-t1", type: "callout", calloutType: "type", tag: "Type 1",
          html: "When a triangle is divided into horizontal sections, total triangles = number of layers (e.g., 4 layers → <strong>4 triangles</strong>)."
        },
        {
          id: "b-r-t2", type: "callout", calloutType: "type", tag: "Type 2",
          html: "When lines are drawn from the top vertex to the opposite base, label partitions 1, 2, 3, 4 and add: <strong>1 + 2 + 3 + 4 = 10</strong>."
        },
        {
          id: "b-r-t3", type: "callout", calloutType: "type", tag: "Type 3",
          html: "With both horizontal &amp; vertical partitions: <strong>(1 + 2 + 3 + 4) × 4 = 40 triangles</strong>."
        },
        {
          id: "b-r-ex1", type: "callout", calloutType: "example", tag: "Example 1.1",
          html: "How many triangles are present in the composite figure below?"
        },
        {
          id: "b-r-img1", type: "image",
          svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 175" width="320" height="156">
            <rect x="0" y="0" width="360" height="175" fill="#ffffff"/>
            <g stroke="#1e293b" stroke-width="2.4" fill="none" stroke-linejoin="round">
              <polygon points="30,88 150,20 150,156"/>
              <line x1="30" y1="88" x2="325" y2="88"/>
              <rect x="150" y="20" width="175" height="136"/>
              <line x1="150" y1="20" x2="325" y2="156"/>
              <line x1="325" y1="20" x2="150" y2="156"/>
            </g>
            <g font-family="Inter, sans-serif" font-size="13" font-weight="700" fill="#1e3a8a" text-anchor="middle">
              <text x="115" y="70">7</text><text x="115" y="114">8</text>
              <text x="176" y="73">1</text><text x="176" y="111">2</text>
              <text x="237" y="49">3</text><text x="237" y="137">4</text>
              <text x="299" y="73">6</text><text x="299" y="111">5</text>
            </g>
          </svg>`,
          widthPct: 62,
          align: "center",
          caption: "Fig 1.1: Labelled base regions (8 single triangles + 9 combined = 17 total)"
        },
        {
          id: "b-r-sol1", type: "callout", calloutType: "solution", tag: "Solution",
          html: "Smallest triangles = 8 (labelled 1–8). Pairs = 5 (1+2, 3+6, 4+5, 1+7, 2+8). Larger combinations = 4. Total = <strong>8 + 5 + 4 = 17</strong>."
        },
        {
          id: "b-r-ans1", type: "callout", calloutType: "answer", tag: "",
          html: "Hence, '17' is the correct answer."
        },
        {
          id: "b-r-h2b", type: "heading", level: 2,
          text: "2. Counting of Squares & Rectangles",
          html: "2. Counting of Squares &amp; Rectangles"
        },
        {
          id: "b-r-f1", type: "formula",
          html: "For an n × n grid: &nbsp; Squares = 1<sup>2</sup> + 2<sup>2</sup> + … + n<sup>2</sup> &nbsp;|&nbsp; Rectangles = (1 + 2 + … + n)<sup>2</sup>"
        },
        {
          id: "b-r-ex2", type: "callout", calloutType: "example", tag: "Example 2.1",
          html: "In a 4 × 4 square grid: Squares = 1<sup>2</sup>+2<sup>2</sup>+3<sup>2</sup>+4<sup>2</sup> = <strong>30</strong>. In a 3 × 3 grid: Rectangles = (1+2+3) × (1+2+3) = <strong>36</strong>."
        }
      ]
    },
    {
      id: "ch-vocab",
      title: "English Vocabulary (Bilingual English–Hindi)",
      sourceName: "English Vocabulary.docx",
      hasHindi: true,
      blocks: [
        {
          id: "b-v-h1", type: "heading", level: 1,
          text: "English Vocabulary (Bilingual)",
          html: "English Vocabulary (Bilingual)"
        },
        {
          id: "b-v-h2a", type: "heading", level: 2,
          text: "Synomyms",
          html: "Synomyms"
        },
        {
          id: "b-v-tbl1", type: "table", hasHeader: true,
          rows: [
            [{ html: "Word" }, { html: "English Meaning" }, { html: "Hindi Meaning" }, { html: "Synonyms" }, { html: "Example Sentence" }],
            [{ html: "<strong>Commence</strong>" }, { html: "To begin or start" }, { html: "शुरू करना, आरंभ करना" }, { html: "Begin, Start, Initiate" }, { html: "The ceremony will commence at 10 AM." }],
            [{ html: "<strong>Cordial</strong>" }, { html: "Warm and friendly" }, { html: "हार्दिक, मैत्रीपूर्ण" }, { html: "Warm, Genial, Affable" }, { html: "She gave us a cordial welcome." }],
            [{ html: "<strong>Tranquil</strong>" }, { html: "Calm, peaceful" }, { html: "शांत, शांतिपूर्ण" }, { html: "Serene, Calm, Placid" }, { html: "The lake looked tranquil at sunrise." }],
            [{ html: "<strong>Accurate</strong>" }, { html: "Correct, precise" }, { html: "सटीक, सही" }, { html: "Precise, Exact, Factual" }, { html: "The data must be accurate for the report." }],
            [{ html: "<strong>Affluent</strong>" }, { html: "Wealthy, rich" }, { html: "धनी, समृद्ध" }, { html: "Wealthy, Prosperous, Opulent" }, { html: "They live in an affluent neighborhood." }],
            [{ html: "<strong>Dubious</strong>" }, { html: "Doubtful, suspicious" }, { html: "संदिग्ध, संदेहास्पद" }, { html: "Questionable, Uncertain" }, { html: "His dubious claims need verification." }],
            [{ html: "<strong>Intricate</strong>" }, { html: "Complex, detailed" }, { html: "जटिल, पेचीदा" }, { html: "Complicated, Elaborate" }, { html: "The intricate design took months." }],
            [{ html: "<strong>Lucid</strong>" }, { html: "Clear, easy to understand" }, { html: "स्पष्ट, सुबोध" }, { html: "Coherent, Intelligible" }, { html: "Her explanation was lucid and helpful." }],
            [{ html: "<strong>Alleviate</strong>" }, { html: "Make less severe" }, { html: "कम करना, हल्का करना" }, { html: "Relieve, Ease, Mitigate" }, { html: "Medicine helps alleviate the pain." }],
            [{ html: "<strong>Candid</strong>" }, { html: "Honest, frank" }, { html: "स्पष्टवादी, ईमानदार" }, { html: "Frank, Open, Forthright" }, { html: "She gave a candid interview." }],
            [{ html: "<strong>Judicious</strong>" }, { html: "Wise, sensible" }, { html: "विवेकपूर्ण, बुद्धिमान" }, { html: "Prudent, Sagacious" }, { html: "A judicious decision saves time." }],
            [{ html: "<strong>Resolute</strong>" }, { html: "Determined, firm" }, { html: "दृढ़, संकल्पबद्ध" }, { html: "Firm, Steadfast" }, { html: "He remained resolute in his decision." }]
          ]
        },
        {
          id: "b-v-h2b", type: "heading", level: 2,
          text: "Idioms & Phrases",
          html: "Idioms &amp; Phrases"
        },
        {
          id: "b-v-tbl2", type: "table", hasHeader: true,
          rows: [
            [{ html: "Idiom / Phrase" }, { html: "English Meaning" }, { html: "Hindi Meaning" }, { html: "Example Sentence" }],
            [{ html: "<strong>By the skin of one's teeth</strong>" }, { html: "Barely managed" }, { html: "बाल-बाल बचना" }, { html: "He caught the train by the skin of his teeth." }],
            [{ html: "<strong>A bolt from the blue</strong>" }, { html: "Unexpected event" }, { html: "अचानक अप्रत्याशित घटना" }, { html: "His resignation was a bolt from the blue." }],
            [{ html: "<strong>Crocodile tears</strong>" }, { html: "Fake grief" }, { html: "घड़ियाली आँसू" }, { html: "He shed crocodile tears at the meeting." }],
            [{ html: "<strong>Nip in the bud</strong>" }, { html: "Stop early" }, { html: "शुरुआत में ही रोक देना" }, { html: "We must nip this rumor in the bud." }],
            [{ html: "<strong>Once in a blue moon</strong>" }, { html: "Very rarely" }, { html: "कभी-कभार; बहुत कम" }, { html: "We meet once in a blue moon." }]
          ]
        },
        {
          id: "b-v-h2c", type: "heading", level: 2,
          text: "Spelling Errors",
          html: "Spelling Errors"
        },
        {
          id: "b-v-tbl3", type: "table", hasHeader: true,
          rows: [
            [{ html: "Incorrect Spelling" }, { html: "Correct Spelling" }, { html: "English Meaning" }, { html: "Hindi Meaning" }],
            [{ html: "Accomodation" }, { html: "<strong>Accommodation</strong>" }, { html: "Place to stay or live" }, { html: "आवास, रहने का स्थान" }],
            [{ html: "Acheive" }, { html: "<strong>Achieve</strong>" }, { html: "Reach a goal" }, { html: "प्राप्त करना, हासिल करना" }],
            [{ html: "Goverment" }, { html: "<strong>Government</strong>" }, { html: "Ruling body" }, { html: "सरकार, शासन" }],
            [{ html: "Neccessary" }, { html: "<strong>Necessary</strong>" }, { html: "Required" }, { html: "आवश्यक, जरूरी" }],
            [{ html: "Recieve" }, { html: "<strong>Receive</strong>" }, { html: "To get something" }, { html: "प्राप्त करना, पाना" }]
          ]
        }
      ]
    },
    {
      id: "ch-geometry",
      title: "Geometry: Triangles, Circles & Polygons",
      sourceName: "Geometry (English).docx",
      hasHindi: false,
      blocks: [
        {
          id: "b-g-h1", type: "heading", level: 1,
          text: "Geometry",
          html: "Geometry"
        },
        {
          id: "b-g-h2a", type: "heading", level: 2,
          text: "Triangle: Key Theorems & Rules",
          html: "Triangle: Key Theorems &amp; Rules"
        },
        {
          id: "b-g-ul", type: "list", ordered: false,
          items: [
            "The sum of any two sides is always greater than the third side (a + b &gt; c).",
            "The difference between any two sides is always less than the third side (|a − b| &lt; c).",
            "In △ABC, if the internal bisector of ∠B and external bisector of ∠C meet at P, then ∠BPC = <span class='math-frac'><span class='mf-num'>1</span><span class='mf-den'>2</span></span>∠BAC."
          ]
        },
        {
          id: "b-g-img1", type: "image",
          svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 158" width="320" height="140">
            <rect width="360" height="158" fill="#ffffff"/>
            <g stroke="#0f172a" stroke-width="2" fill="none" stroke-linejoin="round">
              <polygon points="36,130 120,24 218,130"/>
              <line x1="218" y1="130" x2="296" y2="130" stroke-dasharray="6,4"/>
              <line x1="36" y1="130" x2="312" y2="38" stroke="#1e3a8a"/>
              <line x1="218" y1="130" x2="312" y2="38" stroke="#0f766e"/>
              <path d="M 105,43 A 26,26 0 0 0 138,44" stroke="#1e3a8a" stroke-width="1.5"/>
              <path d="M 294,44 A 20,20 0 0 0 301,56" stroke="#0f766e" stroke-width="1.5"/>
            </g>
            <g font-family="STIX Two Text, Georgia, serif" font-size="14" fill="#0f172a" font-style="italic">
              <text x="115" y="17" text-anchor="middle">A</text>
              <text x="24" y="136">B</text>
              <text x="213" y="148">C</text>
              <text x="319" y="38">P</text>
              <text x="121" y="59" text-anchor="middle" fill="#1e3a8a">θ</text>
              <text x="282" y="64" text-anchor="middle" fill="#0f766e">θ/2</text>
            </g>
          </svg>`,
          widthPct: 60,
          align: "center",
          caption: "Fig: Internal bisector of ∠B and external bisector of ∠C meet at P (∠BPC = θ/2)"
        },
        {
          id: "b-g-h3a", type: "heading", level: 3,
          text: "Sine Rule & Cosine Rule",
          html: "Sine Rule &amp; Cosine Rule"
        },
        {
          id: "b-g-f1", type: "formula",
          html: "<span class='math-frac'><span class='mf-num'>sin A</span><span class='mf-den'>a</span></span> = <span class='math-frac'><span class='mf-num'>sin B</span><span class='mf-den'>b</span></span> = <span class='math-frac'><span class='mf-num'>sin C</span><span class='mf-den'>c</span></span> = 2R &nbsp;&nbsp;|&nbsp;&nbsp; cos A = <span class='math-frac'><span class='mf-num'>b<sup>2</sup> + c<sup>2</sup> − a<sup>2</sup></span><span class='mf-den'>2bc</span></span>"
        },
        {
          id: "b-g-h2b", type: "heading", level: 2,
          text: "Distance Between Centres (Right-Angle Triangle)",
          html: "Distance Between Centres (Right-Angle Triangle)"
        },
        {
          id: "b-g-tbl1", type: "table", hasHeader: true,
          rows: [
            [{ html: "Centre Pair" }, { html: "Distance Formula" }],
            [{ html: "Orthocentre to Circumcentre" }, { html: "R = <span class='math-frac'><span class='mf-num'>Hypotenuse</span><span class='mf-den'>2</span></span>" }],
            [{ html: "Orthocentre to Incentre" }, { html: "r<span class='math-sqrt'><span class='ms-sym'>√</span><span class='ms-rad'>2</span></span>" }],
            [{ html: "Circumcentre to Incentre" }, { html: "<span class='math-sqrt'><span class='ms-sym'>√</span><span class='ms-rad'>R<sup>2</sup> − 2R·r</span></span>" }],
            [{ html: "Centroid to Orthocentre" }, { html: "<span class='math-frac'><span class='mf-num'>Hypotenuse</span><span class='mf-den'>3</span></span>" }],
            [{ html: "Centroid to Circumcentre" }, { html: "<span class='math-frac'><span class='mf-num'>R</span><span class='mf-den'>3</span></span> = <span class='math-frac'><span class='mf-num'>Hypotenuse</span><span class='mf-den'>6</span></span>" }]
          ]
        },
        {
          id: "b-g-h2c", type: "heading", level: 2,
          text: "Common Tangents & Regular Polygons",
          html: "Common Tangents &amp; Regular Polygons"
        },
        {
          id: "b-g-f2", type: "formula",
          html: "DCT = <span class='math-sqrt'><span class='ms-sym'>√</span><span class='ms-rad'>d<sup>2</sup> − (r<sub>1</sub> − r<sub>2</sub>)<sup>2</sup></span></span> &nbsp;&nbsp;|&nbsp;&nbsp; TCT = <span class='math-sqrt'><span class='ms-sym'>√</span><span class='ms-rad'>d<sup>2</sup> − (r<sub>1</sub> + r<sub>2</sub>)<sup>2</sup></span></span> &nbsp;&nbsp;|&nbsp;&nbsp; Diagonals = <span class='math-frac'><span class='mf-num'>n(n − 3)</span><span class='mf-den'>2</span></span>"
        }
      ]
    }
  ]
};
