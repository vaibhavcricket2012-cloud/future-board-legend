export const CHAPTER_CATALOG = [
  {
    id: 1,
    title: 'Real Numbers',
    basicsRequired:
      'Factors, multiples, prime vs. composite numbers, prime factor tree (Class 4–6) -> HCF & LCM meaning -> Euclid’s Fundamental Theorem of Arithmetic & irrationality proofs (Class 10).',
  },
  {
    id: 2,
    title: 'Polynomials',
    basicsRequired:
      'Constants, variables, algebraic terms, coefficients (Class 6–7) -> degree of polynomial, linear/quadratic/cubic, zeroes on a graph, and relationship between zeroes and coefficients (Class 9–10).',
  },
  {
    id: 3,
    title: 'Pair of Linear Equations in Two Variables',
    basicsRequired:
      'What is an equation, LHS = RHS balancing, plotting (x, y) points (Class 6–8) -> pair of lines, intersecting/parallel/coincident conditions, substitution & elimination methods (Class 10).',
  },
  {
    id: 4,
    title: 'Quadratic Equations',
    basicsRequired:
      'Squares, square roots, splitting the middle term (Class 7–8) -> standard form ax^2 + bx + c = 0, quadratic formula, discriminant D = b^2 - 4ac and nature of roots (Class 10).',
  },
  {
    id: 5,
    title: 'Arithmetic Progressions',
    basicsRequired:
      'Number patterns & skip counting (Class 3–5) -> common difference d, first term a, nth term a_n, and sum of n terms S_n (Class 10).',
  },
  {
    id: 6,
    title: 'Triangles',
    basicsRequired:
      'Types of triangles, angle sum 180°, congruence vs. similarity (Class 5–9) -> Basic Proportionality Theorem (Thales Theorem) and AAA, SAS, SSS similarity criteria (Class 10).',
  },
  {
    id: 7,
    title: 'Coordinate Geometry',
    basicsRequired:
      'Number line, X-axis, Y-axis, origin (0,0), quadrants (Class 6–9) -> Distance formula and Section formula (midpoint & internal division) (Class 10).',
  },
  {
    id: 8,
    title: 'Introduction to Trigonometry',
    basicsRequired:
      'Right-angled triangle parts—hypotenuse, perpendicular, base, Pythagoras theorem (Class 7–8) -> sin, cos, tan, csc, sec, cot ratios, standard angles (0°, 30°, 45°, 60°, 90°), and fundamental trigonometric identities (Class 10).',
  },
  {
    id: 9,
    title: 'Some Applications of Trigonometry',
    basicsRequired:
      'Line of sight, horizontal level, angle of elevation (looking up) vs. angle of depression (looking down) with clear text/ASCII diagrams (Class 10).',
  },
  {
    id: 10,
    title: 'Circles',
    basicsRequired:
      'What is a circle, center, radius, diameter (d = 2r), chord, arc, circumference, secant vs. tangent, point of contact, and the two Class 10 tangent theorems (Class 3–10).',
  },
  {
    id: 11,
    title: 'Areas Related to Circles',
    basicsRequired:
      'Area (πr^2) & circumference (2πr) basics (Class 5–7) -> minor/major sector, minor/major segment, length of arc, and area of sector/segment (Class 10).',
  },
  {
    id: 12,
    title: 'Surface Areas and Volumes',
    basicsRequired:
      '2D vs. 3D shapes, faces, edges, vertices, cube, cuboid, cylinder, cone, sphere, hemisphere (Class 4–9) -> Curved Surface Area (CSA), Total Surface Area (TSA), and Volume of combined 3D solids (Class 10).',
  },
  {
    id: 13,
    title: 'Statistics',
    basicsRequired:
      'Tally marks, pictographs, raw data, ungrouped mean/median/mode (Class 4–9) -> grouped frequency tables, class intervals, class mark, Mean (Direct/Assumed Mean), Mode, and Median formulas (Class 10).',
  },
  {
    id: 14,
    title: 'Probability',
    basicsRequired:
      'Chance, coin toss, dice roll, deck of 52 cards breakdown (suits, face cards, aces) (Class 6–9) -> equally likely outcomes, P(E) = Favourable outcomes / Total outcomes, 0 <= P(E) <= 1, and complementary event P(not E) = 1 - P(E) (Class 10).',
  },
];

export const PAPER_BLUEPRINTS = {
  80: {
    maxMarks: 80,
    timeAllowedMinutes: 180,
    sections: [
      {
        name: 'A',
        title: 'Section A — Multiple Choice & Assertion-Reason Questions',
        instruction:
          'Questions 1 to 18 are Multiple Choice Questions (MCQs) and Questions 19 & 20 are Assertion-Reason questions of 1 mark each.',
        count: 20,
        marksEach: 1,
        mcqCount: 18,
        arCount: 2,
        orChoices: 0,
        startQ: 1,
        totalMarks: 20,
      },
      {
        name: 'B',
        title: 'Section B — Very Short Answer (VSA) Questions',
        instruction:
          'Questions 21 to 25 carry 2 marks each. Internal choice is provided in 2 questions.',
        count: 5,
        marksEach: 2,
        orChoices: 2,
        startQ: 21,
        totalMarks: 10,
      },
      {
        name: 'C',
        title: 'Section C — Short Answer (SA) Questions',
        instruction:
          'Questions 26 to 31 carry 3 marks each. Internal choice is provided in 2 questions.',
        count: 6,
        marksEach: 3,
        orChoices: 2,
        startQ: 26,
        totalMarks: 18,
      },
      {
        name: 'D',
        title: 'Section D — Long Answer (LA) Questions',
        instruction:
          'Questions 32 to 35 carry 5 marks each. Internal choice is provided in 2 questions.',
        count: 4,
        marksEach: 5,
        orChoices: 2,
        startQ: 32,
        totalMarks: 20,
      },
      {
        name: 'E',
        title: 'Section E — Case Study-Based Questions',
        instruction:
          'Questions 36 to 38 are Case Study-Based Questions carrying 4 marks each: sub-part (i) 1 mark, (ii) 1 mark, (iii) 2 marks with internal OR choice.',
        count: 3,
        marksEach: 4,
        orChoices: 3,
        startQ: 36,
        totalMarks: 12,
      },
    ],
  },
  60: {
    maxMarks: 60,
    timeAllowedMinutes: 135,
    sections: [
      {
        name: 'A',
        title: 'Section A — Multiple Choice & Assertion-Reason Questions',
        instruction:
          'Questions 1 to 13 are MCQs and Questions 14 & 15 are Assertion-Reason questions of 1 mark each.',
        count: 15,
        marksEach: 1,
        mcqCount: 13,
        arCount: 2,
        orChoices: 0,
        startQ: 1,
        totalMarks: 15,
      },
      {
        name: 'B',
        title: 'Section B — Very Short Answer (VSA) Questions',
        instruction:
          'Questions 16 to 19 carry 2 marks each. Internal choice is provided in 1 question.',
        count: 4,
        marksEach: 2,
        orChoices: 1,
        startQ: 16,
        totalMarks: 8,
      },
      {
        name: 'C',
        title: 'Section C — Short Answer (SA) Questions',
        instruction:
          'Questions 20 to 24 carry 3 marks each. Internal choice is provided in 2 questions.',
        count: 5,
        marksEach: 3,
        orChoices: 2,
        startQ: 20,
        totalMarks: 15,
      },
      {
        name: 'D',
        title: 'Section D — Long Answer (LA) Questions',
        instruction:
          'Questions 25 and 26 carry 5 marks each. Internal choice is provided in 1 question.',
        count: 2,
        marksEach: 5,
        orChoices: 1,
        startQ: 25,
        totalMarks: 10,
      },
      {
        name: 'E',
        title: 'Section E — Case Study-Based Questions',
        instruction:
          'Questions 27 to 29 are Case Study-Based Questions carrying 4 marks each: sub-part (i) 1 mark, (ii) 1 mark, (iii) 2 marks with internal OR choice.',
        count: 3,
        marksEach: 4,
        orChoices: 3,
        startQ: 27,
        totalMarks: 12,
      },
    ],
  },
  40: {
    maxMarks: 40,
    timeAllowedMinutes: 90,
    sections: [
      {
        name: 'A',
        title: 'Section A — Multiple Choice & Assertion-Reason Questions',
        instruction:
          'Questions 1 to 9 are MCQs and Questions 10 & 11 are Assertion-Reason questions of 1 mark each.',
        count: 11,
        marksEach: 1,
        mcqCount: 9,
        arCount: 2,
        orChoices: 0,
        startQ: 1,
        totalMarks: 11,
      },
      {
        name: 'B',
        title: 'Section B — Very Short Answer (VSA) Questions',
        instruction:
          'Questions 12 to 14 carry 2 marks each. Internal choice is provided in 1 question.',
        count: 3,
        marksEach: 2,
        orChoices: 1,
        startQ: 12,
        totalMarks: 6,
      },
      {
        name: 'C',
        title: 'Section C — Short Answer (SA) Questions',
        instruction:
          'Questions 15 to 17 carry 3 marks each. Internal choice is provided in 1 question.',
        count: 3,
        marksEach: 3,
        orChoices: 1,
        startQ: 15,
        totalMarks: 9,
      },
      {
        name: 'D',
        title: 'Section D — Long Answer (LA) Questions',
        instruction:
          'Questions 18 and 19 carry 5 marks each. Internal choice is provided in 1 question.',
        count: 2,
        marksEach: 5,
        orChoices: 1,
        startQ: 18,
        totalMarks: 10,
      },
      {
        name: 'E',
        title: 'Section E — Case Study-Based Question',
        instruction:
          'Question 20 is a Case Study-Based Question carrying 4 marks: sub-part (i) 1 mark, (ii) 1 mark, (iii) 2 marks with internal OR choice.',
        count: 1,
        marksEach: 4,
        orChoices: 1,
        startQ: 20,
        totalMarks: 4,
      },
    ],
  },
  20: {
    maxMarks: 20,
    timeAllowedMinutes: 45,
    sections: [
      {
        name: 'A',
        title: 'Section A — Multiple Choice Questions',
        instruction:
          'Questions 1 to 6 are Multiple Choice Questions of 1 mark each (Question 6 is Assertion-Reason).',
        count: 6,
        marksEach: 1,
        mcqCount: 5,
        arCount: 1,
        orChoices: 0,
        startQ: 1,
        totalMarks: 6,
      },
      {
        name: 'B',
        title: 'Section B — Very Short Answer (VSA) Questions',
        instruction:
          'Questions 7 and 8 carry 2 marks each. Internal choice is provided in 1 question.',
        count: 2,
        marksEach: 2,
        orChoices: 1,
        startQ: 7,
        totalMarks: 4,
      },
      {
        name: 'C',
        title: 'Section C — Short Answer (SA) Questions',
        instruction:
          'Questions 9 and 10 carry 3 marks each. Internal choice is provided in 1 question.',
        count: 2,
        marksEach: 3,
        orChoices: 1,
        startQ: 9,
        totalMarks: 6,
      },
      {
        name: 'E',
        title: 'Section D — Case Study-Based Question',
        instruction:
          'Question 11 is a Case Study-Based Question carrying 4 marks: sub-part (i) 1 mark, (ii) 1 mark, (iii) 2 marks with internal OR choice.',
        count: 1,
        marksEach: 4,
        orChoices: 1,
        startQ: 11,
        totalMarks: 4,
      },
    ],
  },
};
