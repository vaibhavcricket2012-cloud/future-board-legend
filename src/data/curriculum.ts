import { ChapterInfo } from '../types';

export const VAIBHAV_WELCOME_PARAGRAPHS: Array<
  Array<{ text: string; bold?: boolean }>
> = [
  [{ text: 'Hey there, Future Board Legend! Vaibhav here!' }],
  [
    {
      text: 'First off—huge high-five for being one of the very first people to land on my site! 🎉',
    },
  ],
  [
    {
      text: 'Let’s be honest: staring at a Class 10 Maths textbook can sometimes feel like trying to read an alien language. (Wait… why are there suddenly more letters than numbers?!)',
    },
  ],
  [
    {
      text: 'That’s why I built this website—so you never have to panic over Maths again. Whether you need a quick refresher on the absolute basics (like remembering what a radius actually is—no judgment here!), a cheat-sheet of formulas, a ',
    },
    { text: '60-Question Formula Mastery Bank', bold: true },
    {
      text: ' (20 Easy, 20 Moderate, and 20 Board Level questions for every single formula and chapter!), or unlimited fresh sample papers that won\'t bore you with the same old questions, I’ve got your back.',
    },
  ],
  [
    {
      text: 'Even better? Everything you generate in the Study Guide and 60-Question Bank gets locked into your ',
    },
    { text: 'Lifetime Offline Vault', bold: true },
    {
      text: "—so once it's built, it stays saved on your device forever with zero waiting time!",
    },
  ],
  [
    {
      text: 'And if a tricky MCQ or a 5-mark monster question tries to ruin your day? Just hit the AI Doubt Explainer and let it break the problem down step-by-step until it feels easy.',
    },
  ],
  [
    {
      text: 'Grab your rough notebook, take a deep breath, and let’s show CBSE Basic Maths (Code 241) who’s boss. You’ve totally got this! 🚀',
    },
  ],
  [{ text: 'Cheering you on,\n— Vaibhav' }],
];

export const CHAPTERS: ChapterInfo[] = [
  {
    id: 1,
    title: 'Real Numbers',
    shortTitle: 'Real Numbers',
    unit: 'Number Systems',
    basicsSummary:
      'Factors, multiples, prime vs. composite numbers, factor trees (Class 4–6) → HCF & LCM meaning → Fundamental Theorem of Arithmetic & irrationality proofs (Class 10).',
    formulas: [
      {
        id: 'ch1-fta',
        name: 'Fundamental Theorem of Arithmetic',
        expression: 'n = p_1^{a_1} \\cdot p_2^{a_2} \\cdots p_k^{a_k}',
        description:
          'Every composite number can be factorised as a unique product of prime numbers (apart from order). Also covers ending with digit 0 ($2 \\times 5$ factor check).',
      },
      {
        id: 'ch1-hcf-lcm-prime',
        name: 'Prime Factorization for HCF & LCM',
        expression:
          '\\text{HCF} = \\text{smallest powers of common primes}, \\quad \\text{LCM} = \\text{greatest powers of all primes}',
        description:
          'Finding HCF and LCM of 2 or 3 positive integers using prime factor trees, plus word problems on bells, circular tracks, and equal columns.',
      },
      {
        id: 'ch1-hcf-lcm-product',
        name: 'HCF × LCM Relationship',
        expression: '\\text{HCF}(a, b) \\times \\text{LCM}(a, b) = a \\times b',
        description:
          'Product of two positive integers equals the product of their HCF and LCM (note: holds strictly for 2 numbers).',
      },
      {
        id: 'ch1-irrationality',
        name: 'Proof of Irrationality',
        expression: '\\sqrt{p} \\notin \\mathbb{Q}, \\quad a + b\\sqrt{p} \\notin \\mathbb{Q}',
        description:
          'Using Theorem 1.2 (if prime $p$ divides $a^2$, then $p$ divides $a$) and contradiction method to prove $\\sqrt{2}, \\sqrt{3}, \\sqrt{5}$ or $3 + 2\\sqrt{5}$ irrational.',
      },
    ],
  },
  {
    id: 2,
    title: 'Polynomials',
    shortTitle: 'Polynomials',
    unit: 'Algebra',
    basicsSummary:
      'Constants, variables, algebraic terms & coefficients (Class 6–7) → degree of polynomial, linear/quadratic/cubic, zeroes on a graph & coefficient relations (Class 9–10).',
    formulas: [
      {
        id: 'ch2-graph-zeroes',
        name: 'Geometrical Meaning of Zeroes',
        expression: 'y = p(x) \\text{ crosses x-axis at } (k, 0) \\implies p(k) = 0',
        description:
          'Counting the number of zeroes of a polynomial $p(x)$ from the number of times its graph intersects or touches the x-axis.',
      },
      {
        id: 'ch2-zero-coeff',
        name: 'Zeroes & Coefficients of Quadratic Polynomial',
        expression:
          '\\alpha + \\beta = -\\frac{b}{a}, \\qquad \\alpha\\beta = \\frac{c}{a}',
        description:
          'For $p(x) = ax^2 + bx + c$ ($a \\neq 0$), finding zeroes by factorization and verifying sum & product relationships.',
      },
      {
        id: 'ch2-form-poly',
        name: 'Forming a Quadratic Polynomial',
        expression: 'p(x) = k\\left[x^2 - (\\alpha + \\beta)x + \\alpha\\beta\\right]',
        description:
          'Constructing a quadratic polynomial when the sum and product of its zeroes (or individual zeroes) are given.',
      },
      {
        id: 'ch2-symmetric-zeroes',
        name: 'Symmetric Algebraic Identities of Zeroes',
        expression:
          '\\alpha^2 + \\beta^2 = (\\alpha + \\beta)^2 - 2\\alpha\\beta, \\quad \\frac{1}{\\alpha} + \\frac{1}{\\beta} = \\frac{\\alpha + \\beta}{\\alpha\\beta}',
        description:
          'Evaluating expressions involving $\\alpha$ and $\\beta$ without necessarily solving for the roots individually.',
      },
    ],
  },
  {
    id: 3,
    title: 'Pair of Linear Equations in Two Variables',
    shortTitle: 'Linear Equations',
    unit: 'Algebra',
    basicsSummary:
      'What an equation is, LHS = RHS balancing & plotting $(x, y)$ points (Class 6–8) → pair of lines, consistency ratios, substitution & elimination (Class 10).',
    formulas: [
      {
        id: 'ch3-consistency',
        name: 'Consistency & Line Conditions',
        expression:
          '\\frac{a_1}{a_2} \\neq \\frac{b_1}{b_2} \\text{ (Unique)}, \\quad \\frac{a_1}{a_2} = \\frac{b_1}{b_2} = \\frac{c_1}{c_2} \\text{ (Infinite)}, \\quad \\frac{a_1}{a_2} = \\frac{b_1}{b_2} \\neq \\frac{c_1}{c_2} \\text{ (Parallel)}',
        description:
          'Predicting intersecting, coincident, or parallel lines and consistent vs. inconsistent systems using coefficient ratios.',
      },
      {
        id: 'ch3-substitution',
        name: 'Substitution Method',
        expression: 'x = f(y) \\implies a_2 f(y) + b_2 y + c_2 = 0',
        description:
          'Expressing one variable in terms of the other from the first equation and substituting into the second equation.',
      },
      {
        id: 'ch3-elimination',
        name: 'Elimination Method',
        expression: 'k_1(a_1x + b_1y + c_1) \\pm k_2(a_2x + b_2y + c_2) = 0',
        description:
          'Making coefficients of $x$ or $y$ numerically equal by multiplication and adding/subtracting to eliminate one variable.',
      },
      {
        id: 'ch3-word-problems',
        name: 'Linear Equation Word Problems',
        expression: 'a_1 x + b_1 y = c_1, \\quad a_2 x + b_2 y = c_2',
        description:
          'Real-world framing for two-digit numbers ($10x + y$), fractions, ages, fixed + running charges, and geometry angle problems.',
      },
    ],
  },
  {
    id: 4,
    title: 'Quadratic Equations',
    shortTitle: 'Quadratic Equations',
    unit: 'Algebra',
    basicsSummary:
      'Squares, square roots & splitting the middle term (Class 7–8) → standard form $ax^2 + bx + c = 0$, quadratic formula & discriminant $D$ (Class 10).',
    formulas: [
      {
        id: 'ch4-standard-form',
        name: 'Standard Form & Roots Verification',
        expression: 'ax^2 + bx + c = 0 \\quad (a \\neq 0)',
        description:
          'Checking whether a given algebraic equation reduces to quadratic form and finding unknown constants when a root is given.',
      },
      {
        id: 'ch4-factorization',
        name: 'Factorization (Splitting the Middle Term)',
        expression: 'ax^2 + bx + c = (px + q)(rx + s) = 0',
        description:
          'Finding two numbers whose sum is $b$ and product is $ac$ to factorize and find roots.',
      },
      {
        id: 'ch4-quadratic-formula',
        name: 'Quadratic Formula',
        expression: 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}',
        description:
          'Direct formula to compute roots of any quadratic equation whenever $b^2 - 4ac \\ge 0$.',
      },
      {
        id: 'ch4-discriminant',
        name: 'Discriminant & Nature of Roots',
        expression:
          'D = b^2 - 4ac: \\quad D > 0 \\text{ (2 distinct real)}, \\; D = 0 \\text{ (2 equal real)}, \\; D < 0 \\text{ (no real)}',
        description:
          'Determining nature of roots and solving for unknown parameter $k$ when roots are real and equal.',
      },
      {
        id: 'ch4-word-problems',
        name: 'Quadratic Word Problems',
        expression: 'ax^2 + bx + c = 0 \\text{ from real scenarios}',
        description:
          'Translating consecutive integers, right triangles, rectangular field areas, age products, and speed-time problems into quadratic equations.',
      },
    ],
  },
  {
    id: 5,
    title: 'Arithmetic Progressions',
    shortTitle: 'Arithmetic Progressions',
    unit: 'Algebra',
    basicsSummary:
      'Number patterns & skip counting (Class 3–5) → first term $a$, common difference $d$, $n^{\\text{th}}$ term $a_n$, and sum of $n$ terms $S_n$ (Class 10).',
    formulas: [
      {
        id: 'ch5-ap-def',
        name: 'AP Recognition & Common Difference',
        expression: 'd = a_2 - a_1 = a_{n+1} - a_n, \\quad a, a+d, a+2d, \\dots',
        description:
          'Checking if a sequence forms an AP, finding $a$ and $d$, and writing consecutive terms of an AP.',
      },
      {
        id: 'ch5-nth-term',
        name: 'nth Term of an AP',
        expression: 'a_n = a + (n - 1)d',
        description:
          'Finding a specific term, number of terms $n$, checking if a number belongs to an AP, and $n^{\\text{th}}$ term from the end ($l - (n-1)d$).',
      },
      {
        id: 'ch5-sum-n',
        name: 'Sum of First n Terms',
        expression:
          'S_n = \\frac{n}{2}\\left[2a + (n - 1)d\\right] = \\frac{n}{2}(a + l)',
        description:
          'Calculating sum of $n$ terms using $(a, d, n)$ or first & last terms $(a, l, n)$, and finding $n$ for a given sum.',
      },
      {
        id: 'ch5-sn-to-an',
        name: 'Extracting nth Term from Sum',
        expression: 'a_n = S_n - S_{n-1} \\quad (n \\ge 2), \\quad a_1 = S_1',
        description:
          'Finding $a, d$, and $a_n$ when the formula for $S_n$ is given, plus AP word problems (installments, rows, savings).',
      },
    ],
  },
  {
    id: 6,
    title: 'Triangles',
    shortTitle: 'Triangles',
    unit: 'Geometry',
    basicsSummary:
      'Types of triangles, angle sum $180^\\circ$, congruence vs. similarity (Class 5–9) → Basic Proportionality Theorem (Thales) & AA/SAS/SSS similarity (Class 10).',
    formulas: [
      {
        id: 'ch6-bpt',
        name: 'Basic Proportionality Theorem (Thales)',
        expression: 'DE \\parallel BC \\implies \\frac{AD}{DB} = \\frac{AE}{EC}',
        description:
          'Finding missing segment lengths in a triangle when a line is drawn parallel to one side, plus proving lines parallel via Converse of BPT.',
      },
      {
        id: 'ch6-aa-similarity',
        name: 'AAA / AA Similarity Criterion',
        expression:
          '\\angle A = \\angle P,\\; \\angle B = \\angle Q \\implies \\triangle ABC \\sim \\triangle PQR',
        description:
          'Proving two triangles similar by matching two corresponding angles and calculating unknown sides via proportional ratios.',
      },
      {
        id: 'ch6-sas-sss',
        name: 'SAS & SSS Similarity Criteria',
        expression:
          '\\frac{AB}{PQ} = \\frac{BC}{QR} = \\frac{AC}{PR} \\quad \\text{or} \\quad \\frac{AB}{PQ} = \\frac{AC}{PR},\\; \\angle A = \\angle P',
        description:
          'Testing similarity from side ratios or two proportional sides with equal included angle, plus shadow & pole applications.',
      },
      {
        id: 'ch6-perimeter-ratio',
        name: 'Perimeter & Altitude Ratios of Similar Triangles',
        expression:
          '\\frac{\\text{Perimeter}(\\triangle ABC)}{\\text{Perimeter}(\\triangle PQR)} = \\frac{AB}{PQ} = \\frac{BC}{QR} = \\frac{AC}{PR}',
        description:
          'Using proportional side, median, altitude, and perimeter relationships of similar triangles.',
      },
    ],
  },
  {
    id: 7,
    title: 'Coordinate Geometry',
    shortTitle: 'Coordinate Geometry',
    unit: 'Coordinate Geometry',
    basicsSummary:
      'Number line, X-axis, Y-axis, origin $(0,0)$ & quadrants (Class 6–9) → Distance formula and Section / Midpoint formulas (Class 10).',
    formulas: [
      {
        id: 'ch7-distance',
        name: 'Distance Formula',
        expression:
          'PQ = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}, \\quad OP = \\sqrt{x^2 + y^2}',
        description:
          'Finding distance between two points or from the origin $(0,0)$, and solving equidistant point problems on axes.',
      },
      {
        id: 'ch7-collinear-shapes',
        name: 'Collinearity & Geometric Shapes',
        expression: 'AB + BC = AC \\text{ (Collinear)}, \\; \\text{Triangles & Quadrilaterals}',
        description:
          'Using distances to check collinearity or classify equilateral, isosceles, right triangles, squares, rectangles, and parallelograms.',
      },
      {
        id: 'ch7-section',
        name: 'Section Formula (Internal Division)',
        expression:
          'P(x, y) = \\left(\\frac{m_1 x_2 + m_2 x_1}{m_1 + m_2}, \\; \\frac{m_1 y_2 + m_2 y_1}{m_1 + m_2}\\right)',
        description:
          'Finding coordinates dividing a segment in ratio $m_1:m_2$ or finding the ratio $k:1$ in which an axis/point divides a line segment.',
      },
      {
        id: 'ch7-midpoint',
        name: 'Midpoint & Trisection / Parallelogram Vertex',
        expression: 'M(x, y) = \\left(\\frac{x_1 + x_2}{2}, \\; \\frac{y_1 + y_2}{2}\\right)',
        description:
          'Finding midpoints, circle center/end of diameter, points of trisection, and the 4th vertex of a parallelogram using equal diagonal midpoints.',
      },
    ],
  },
  {
    id: 8,
    title: 'Introduction to Trigonometry',
    shortTitle: 'Trigonometry',
    unit: 'Trigonometry',
    basicsSummary:
      'Right-angled triangle parts (hypotenuse, perpendicular, base) & Pythagoras theorem (Class 7–8) → 6 trig ratios, standard angles & identities (Class 10).',
    formulas: [
      {
        id: 'ch8-ratios',
        name: 'Six Trigonometric Ratios & Reciprocals',
        expression:
          '\\sin\\theta = \\frac{P}{H}, \\; \\cos\\theta = \\frac{B}{H}, \\; \\tan\\theta = \\frac{P}{B} = \\frac{\\sin\\theta}{\\cos\\theta}',
        description:
          'Computing all trigonometric ratios from a right triangle using Pythagoras theorem and reciprocal relations ($\\csc, \\sec, \\cot$).',
      },
      {
        id: 'ch8-standard-angles',
        name: 'Standard Angles Table (0°, 30°, 45°, 60°, 90°)',
        expression:
          '\\sin 30^\\circ = \\frac{1}{2}, \\; \\cos 45^\\circ = \\frac{1}{\\sqrt{2}}, \\; \\tan 60^\\circ = \\sqrt{3}',
        description:
          'Evaluating exact numerical expressions at $0^\\circ, 30^\\circ, 45^\\circ, 60^\\circ, 90^\\circ$ and solving for angles $A$ and $B$.',
      },
      {
        id: 'ch8-identity-sin-cos',
        name: 'Fundamental Identity: sin²θ + cos²θ = 1',
        expression: '\\sin^2\\theta + \\cos^2\\theta = 1',
        description:
          'Simplifying expressions and proving identities involving $\\sin\\theta$ and $\\cos\\theta$.',
      },
      {
        id: 'ch8-identities-sec-csc',
        name: 'Pythagorean Identities: sec²-tan² & csc²-cot²',
        expression:
          '1 + \\tan^2\\theta = \\sec^2\\theta, \\qquad 1 + \\cot^2\\theta = \\csc^2\\theta',
        description:
          'Using $\\sec^2\\theta - \\tan^2\\theta = 1$ and $\\csc^2\\theta - \\cot^2\\theta = 1$ for Code 241 proofs and evaluation problems.',
      },
    ],
  },
  {
    id: 9,
    title: 'Some Applications of Trigonometry',
    shortTitle: 'Trig Applications',
    unit: 'Trigonometry',
    basicsSummary:
      'Line of sight, horizontal level, angle of elevation (looking up) vs. angle of depression (looking down) with right-triangle models (Class 10).',
    formulas: [
      {
        id: 'ch9-elevation',
        name: 'Angle of Elevation (Single Right Triangle)',
        expression: '\\tan\\theta = \\frac{\\text{Height}}{\\text{Distance}}, \\quad \\sin\\theta = \\frac{\\text{Height}}{\\text{Hypotenuse}}',
        description:
          'Finding tower height, ladder length, kite string length, or shadow length from an observer looking up.',
      },
      {
        id: 'ch9-depression',
        name: 'Angle of Depression Problems',
        expression: '\\text{Angle of Depression} = \\text{Angle of Elevation (Alternate Interior)}',
        description:
          'Solving lighthouse, building-top, or cliff problems looking down at boats, cars, or ground points.',
      },
      {
        id: 'ch9-two-triangles',
        name: 'Two-Triangle Heights & Distances',
        expression: '\\tan\\alpha = \\frac{h}{x}, \\quad \\tan\\beta = \\frac{h + d}{x} \\text{ or } \\frac{h}{x + d}',
        description:
          'Two observation points, flagstaff on a building, moving ship/car distances, or two poles of equal/unequal height.',
      },
    ],
  },
  {
    id: 10,
    title: 'Circles',
    shortTitle: 'Circles',
    unit: 'Geometry',
    basicsSummary:
      'Circle basics—center, radius, diameter ($d = 2r$), chord, arc, circumference, secant vs. tangent, point of contact & the two tangent theorems (Class 3–10).',
    formulas: [
      {
        id: 'ch10-tangent-radius',
        name: 'Theorem 10.1: Tangent ⊥ Radius',
        expression: 'OP \\perp XY \\text{ at point of contact } P \\implies OT^2 = OP^2 + PT^2',
        description:
          'Applying Pythagoras theorem in the right triangle formed by the radius, tangent segment, and distance from the center.',
      },
      {
        id: 'ch10-external-tangents',
        name: 'Theorem 10.2: Equal Tangents from External Point',
        expression: 'PA = PB, \\quad \\angle APO = \\angle BPO, \\quad \\angle AOB + \\angle APB = 180^\\circ',
        description:
          'Using equal tangent lengths from an external point and supplementary center-tangent angles.',
      },
      {
        id: 'ch10-quad-concentric',
        name: 'Concentric Circles & Circumscribed Polygons',
        expression: 'AB + CD = AD + BC \\text{ (Quadrilateral circumscribing a circle)}',
        description:
          'Finding chord length of a larger concentric circle touching the inner circle, and perimeter/side proofs for circumscribed triangles and quadrilaterals.',
      },
    ],
  },
  {
    id: 11,
    title: 'Areas Related to Circles',
    shortTitle: 'Areas of Circles',
    unit: 'Mensuration',
    basicsSummary:
      'Area ($\\pi r^2$) & circumference ($2\\pi r$) basics (Class 5–7) → minor/major sector, minor/major segment, arc length & area formulas (Class 10).',
    formulas: [
      {
        id: 'ch11-arc-length',
        name: 'Length of an Arc of a Sector',
        expression: 'l = \\frac{\\theta}{360^\\circ} \\times 2\\pi r',
        description:
          'Calculating minor/major arc length and perimeter of a sector ($l + 2r$).',
      },
      {
        id: 'ch11-sector-area',
        name: 'Area of Minor & Major Sector',
        expression:
          '\\text{Area of Sector} = \\frac{\\theta}{360^\\circ} \\times \\pi r^2 = \\frac{1}{2} l r',
        description:
          'Computing area of minor sector, quadrant ($\\theta = 90^\\circ$), semicircle, and major sector ($\\pi r^2 - \\text{Minor Sector}$).',
      },
      {
        id: 'ch11-segment-area',
        name: 'Area of Minor & Major Segment',
        expression:
          '\\text{Area of Segment} = \\frac{\\theta}{360^\\circ}\\pi r^2 - \\text{Area of } \\triangle OAB',
        description:
          'Finding segment area for central angles $60^\\circ$ (equilateral), $90^\\circ$ ($\\frac{1}{2}r^2$), and $120^\\circ$.',
      },
      {
        id: 'ch11-clock-apps',
        name: 'Clock Hands, Wipers & Real-Life Sectors',
        expression: '\\text{Minute hand: } 6^\\circ \\text{ per min}, \\quad \\text{Hour hand: } 0.5^\\circ \\text{ per min}',
        description:
          'Real-life problems involving clock sweep areas, car wipers, brooches, and horse grazing ropes.',
      },
    ],
  },
  {
    id: 12,
    title: 'Surface Areas and Volumes',
    shortTitle: 'Surface Areas & Volumes',
    unit: 'Mensuration',
    basicsSummary:
      '2D vs. 3D shapes, faces/edges/vertices, cube, cuboid, cylinder, cone, sphere & hemisphere (Class 4–9) → CSA, TSA & Volume of combined 3D solids (Class 10).',
    formulas: [
      {
        id: 'ch12-cube-cuboid',
        name: 'Cube & Cuboid Surface Area and Volume',
        expression:
          '\\text{Cube: } V = a^3,\\; \\text{TSA} = 6a^2; \\quad \\text{Cuboid: } V = lbh,\\; \\text{TSA} = 2(lb + bh + hl)',
        description:
          'Joining two cubes end-to-end, cuboidal boxes, and rooms/tanks.',
      },
      {
        id: 'ch12-cylinder',
        name: 'Right Circular Cylinder',
        expression:
          '\\text{CSA} = 2\\pi rh, \\quad \\text{TSA} = 2\\pi r(r + h), \\quad V = \\pi r^2 h',
        description:
          'Cylindrical pillars, pipes, pens, and hollow cylinders.',
      },
      {
        id: 'ch12-cone',
        name: 'Right Circular Cone',
        expression:
          'l = \\sqrt{r^2 + h^2}, \\quad \\text{CSA} = \\pi rl, \\quad \\text{TSA} = \\pi r(l + r), \\quad V = \\frac{1}{3}\\pi r^2 h',
        description:
          'Conical tents, ice-cream cones, and cavities hollowed out from cylinders.',
      },
      {
        id: 'ch12-sphere-hemi',
        name: 'Sphere & Hemisphere',
        expression:
          '\\text{Sphere: } \\text{SA} = 4\\pi r^2,\\; V = \\frac{4}{3}\\pi r^3; \\quad \\text{Hemi: } \\text{CSA} = 2\\pi r^2,\\; \\text{TSA} = 3\\pi r^2,\\; V = \\frac{2}{3}\\pi r^3',
        description:
          'Spherical marbles, hemispherical bowls, and domes.',
      },
      {
        id: 'ch12-combined-solids',
        name: 'Combined 3D Solids (CSA & Volume)',
        expression:
          '\\text{Exposed SA} = \\text{CSA}_1 + \\text{CSA}_2, \\quad V_{\\text{total}} = V_1 \\pm V_2',
        description:
          'Capsule (cylinder + 2 hemispheres), toy (cone on hemisphere), tent (cylinder + cone), and scooping hemispheres from a cube/cylinder.',
      },
    ],
  },
  {
    id: 13,
    title: 'Statistics',
    shortTitle: 'Statistics',
    unit: 'Statistics & Probability',
    basicsSummary:
      'Tally marks, pictographs, raw data & ungrouped mean/median/mode (Class 4–9) → grouped frequency tables, Direct/Assumed Mean, Mode & Median (Class 10).',
    formulas: [
      {
        id: 'ch13-mean-direct',
        name: 'Mean — Direct Method & Class Mark',
        expression:
          'x_i = \\frac{\\text{Upper} + \\text{Lower}}{2}, \\qquad \\bar{x} = \\frac{\\sum f_i x_i}{\\sum f_i}',
        description:
          'Computing class marks and grouped mean using the direct method, including single missing-frequency questions.',
      },
      {
        id: 'ch13-mean-assumed',
        name: 'Mean — Assumed Mean Method',
        expression: '\\bar{x} = a + \\frac{\\sum f_i d_i}{\\sum f_i}, \\quad d_i = x_i - a',
        description:
          'Using an assumed mean $a$ and deviations $d_i$ to simplify large grouped data tables.',
      },
      {
        id: 'ch13-mode',
        name: 'Mode of Grouped Data',
        expression:
          '\\text{Mode} = l + \\left(\\frac{f_1 - f_0}{2f_1 - f_0 - f_2}\\right) \\times h',
        description:
          'Identifying the modal class (highest frequency $f_1$) and computing the grouped mode.',
      },
      {
        id: 'ch13-median',
        name: 'Median of Grouped Data',
        expression:
          '\\text{Median} = l + \\left(\\frac{\\frac{n}{2} - cf}{f}\\right) \\times h',
        description:
          'Building cumulative frequency ($cf$) column, finding median class ($\\ge n/2$), and solving missing frequencies $x, y$.',
      },
      {
        id: 'ch13-empirical',
        name: 'Empirical Relationship',
        expression: '3\\,\\text{Median} = \\text{Mode} + 2\\,\\text{Mean}',
        description:
          'Finding any one of Mean, Median, or Mode when the other two measures of central tendency are given.',
      },
    ],
  },
  {
    id: 14,
    title: 'Probability',
    shortTitle: 'Probability',
    unit: 'Statistics & Probability',
    basicsSummary:
      'Chance, coin toss, dice roll & 52-card deck breakdown (Class 6–9) → equally likely outcomes, $P(E)$ bounds & complementary events $P(\\overline{E})$ (Class 10).',
    formulas: [
      {
        id: 'ch14-basic-prob',
        name: 'Theoretical Probability & Complementary Events',
        expression:
          'P(E) = \\frac{\\text{Favourable outcomes}}{\\text{Total outcomes}}, \\quad 0 \\le P(E) \\le 1, \\quad P(E) + P(\\overline{E}) = 1',
        description:
          'Core probability definition, sure/impossible events ($1$ and $0$), and finding "not $E$" probability.',
      },
      {
        id: 'ch14-coins',
        name: 'Coin Toss Experiments (1, 2, or 3 Coins)',
        expression: 'n(S) = 2^n \\quad (2, 4, \\text{ or } 8 \\text{ outcomes})',
        description:
          'Listing sample spaces for tossing 1, 2, or 3 coins and computing probabilities of "at least", "at most", or "exact" heads/tails.',
      },
      {
        id: 'ch14-dice',
        name: 'Dice Roll Experiments (1 or 2 Dice)',
        expression: 'n(S) = 6^n \\quad (6 \\text{ or } 36 \\text{ outcomes})',
        description:
          'Prime/even/odd/multiple events on 1 die, plus doublet, sum, and product probabilities on a pair of dice.',
      },
      {
        id: 'ch14-cards-balls',
        name: '52 Playing Cards, Balls & Number Cards',
        expression: '52 \\text{ Cards} = 4 \\text{ Suits } (13 \\text{ each}), \\; 12 \\text{ Face Cards}, \\; 26 \\text{ Red/Black}',
        description:
          'Standard 52-card deck probabilities (suits, face cards, aces, kings/queens after removal), coloured bags, and numbered discs.',
      },
    ],
  },
];

export const MARKS_TO_MINUTES: Record<20 | 40 | 60 | 80, number> = {
  20: 45,
  40: 90,
  60: 135,
  80: 180,
};

export function getChapterById(id: number): ChapterInfo {
  const ch = CHAPTERS.find((c) => c.id === id);
  if (!ch) return CHAPTERS[0];
  return ch;
}
