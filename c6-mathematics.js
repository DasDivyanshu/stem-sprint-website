/* Class 6 Mathematics: 25 original questions (8 Easy, 10 Medium, 7 Hard). Chapters: NCERT Ganita Prakash. */
(function () {
  const C = { p: "Patterns in Mathematics", l: "Lines and Angles", n: "Number Play", d: "Data Handling and Presentation", r: "Prime Time", f: "Fractions", s: "Symmetry", i: "The Other Side of Zero" };
  const E = "Easy", M = "Medium", H = "Hard";
  const rows = [
    ["p", E, "What is the next number in the pattern 3, 6, 9, 12, ...?", ["14", "15", "16", "18"], 1, "The numbers go up by 3 each time, so 12 + 3 = 15."],
    ["p", M, "What is the next number in 1, 3, 6, 10, 15, ...?", ["18", "20", "21", "25"], 2, "The gaps are 2, 3, 4, 5, so the next gap is 6. 15 + 6 = 21. These are triangular numbers."],
    ["p", H, "A pattern starts 2, 6, 18, 54. What is the 6th number?", ["162", "486", "324", "972"], 1, "Each number is 3 times the one before. 5th = 54 × 3 = 162, 6th = 162 × 3 = 486."],
    ["l", E, "An angle of exactly 90° is called a:", ["acute angle", "right angle", "obtuse angle", "straight angle"], 1, "A right angle measures exactly 90°."],
    ["l", M, "Two angles are complementary. One of them is 35°. What is the other?", ["145°", "55°", "65°", "45°"], 1, "Complementary angles add up to 90°. 90° − 35° = 55°."],
    ["l", H, "How many degrees does the minute hand of a clock turn in 20 minutes?", ["60°", "90°", "120°", "180°"], 2, "In 60 minutes it turns 360°. In 20 minutes it turns 360° × 20/60 = 120°."],
    ["n", E, "What is the sum of the first five natural numbers?", ["10", "15", "20", "25"], 1, "1 + 2 + 3 + 4 + 5 = 15."],
    ["n", M, "A number is doubled and then 6 is added. The result is 20. What is the number?", ["6", "7", "8", "10"], 1, "Work backwards. 20 − 6 = 14, and 14 ÷ 2 = 7. Check: 7 × 2 + 6 = 20."],
    ["n", M, "Which is the greatest number: 405631, 450163, 415630 or 405613?", ["405631", "450163", "415630", "405613"], 1, "All have six digits and start with 4. Compare the next digit: 0, 5, 1, 0. The largest is 5, so 450163 is greatest."],
    ["n", H, "The sum of three consecutive numbers is 63. What is the largest of them?", ["20", "21", "22", "23"], 2, "The middle number is 63 ÷ 3 = 21, so the numbers are 20, 21 and 22. The largest is 22."],
    ["d", E, "In tally marks, one group of five is drawn as four lines with a slash across them. How many items do 3 groups and 2 extra single marks show?", ["13", "15", "17", "20"], 2, "3 groups × 5 = 15, and 2 more makes 17."],
    ["d", M, "In a pictograph, one symbol stands for 10 books. A row has 7 symbols. How many books does it show?", ["17", "70", "7", "700"], 1, "7 symbols × 10 books = 70 books."],
    ["d", H, "In a bar graph, 1 unit of height stands for 5 students. One bar is 7 units tall and another is 4 units tall. How many more students does the taller bar show?", ["3", "15", "20", "35"], 1, "The taller bar shows 7 × 5 = 35 students and the other shows 4 × 5 = 20. The difference is 35 − 20 = 15."],
    ["r", E, "Which of these is a prime number?", ["21", "27", "29", "33"], 2, "29 has only two factors, 1 and 29. The others are divisible by 3: 21 = 3 × 7, 27 = 3 × 9, 33 = 3 × 11."],
    ["r", M, "Which number is divisible by both 2 and 3?", ["14", "27", "18", "25"], 2, "18 is even, so it is divisible by 2. Its digit sum 1 + 8 = 9 is divisible by 3, so 18 is divisible by 3 too."],
    ["r", M, "How many factors does 12 have?", ["4", "5", "6", "8"], 2, "The factors of 12 are 1, 2, 3, 4, 6 and 12. That is 6 factors."],
    ["r", M, "Which shows 36 as a product of prime numbers?", ["2 × 2 × 3 × 3", "2 × 3 × 6", "3 × 3 × 4", "2 × 2 × 9"], 0, "Only 2 and 3 are prime. 2 × 2 × 3 × 3 = 36. The other options include 6, 4 or 9, which are not prime."],
    ["r", H, "A number is divisible by 9 if its digit sum is divisible by 9. Which digit replaces * so that 52*4 is divisible by 9?", ["5", "6", "7", "8"], 2, "The digit sum is 5 + 2 + * + 4 = 11 + *. The next multiple of 9 above 11 is 18, so * = 7. Check: 5274 = 9 × 586."],
    ["f", E, "Which fraction is equal to 1/2?", ["2/3", "3/6", "2/5", "4/6"], 1, "Divide the top and bottom of 3/6 by 3 to get 1/2."],
    ["f", M, "What is 1/4 + 2/4?", ["3/8", "3/4", "1/2", "2/8"], 1, "The denominators are the same, so add the numerators: 1 + 2 = 3. The answer is 3/4."],
    ["f", H, "Which is the greatest fraction: 2/3, 3/4, 5/8 or 7/12?", ["2/3", "3/4", "5/8", "7/12"], 1, "Use denominator 24: 2/3 = 16/24, 3/4 = 18/24, 5/8 = 15/24, 7/12 = 14/24. The largest is 18/24, which is 3/4."],
    ["s", E, "How many lines of symmetry does a square have?", ["1", "2", "4", "8"], 2, "Two diagonals and two lines joining the midpoints of opposite sides give 4 lines."],
    ["s", M, "Which capital letter has a vertical line of symmetry?", ["F", "A", "G", "R"], 1, "The letter A looks the same on both sides of a vertical line through its middle. F, G and R do not."],
    ["s", H, "How many lines of symmetry does a regular hexagon have?", ["3", "4", "6", "12"], 2, "Three lines pass through opposite corners and three pass through the midpoints of opposite sides. That makes 6."],
    ["i", E, "Which is greater, −3 or −7?", ["−7", "−3", "They are equal", "Cannot say"], 1, "On the number line, −3 is to the right of −7, so −3 is greater."]
  ];
  window.STEM_QB = window.STEM_QB || {};
  window.STEM_QB["c6-mathematics"] = rows.map((r, k) => ({
    id: "c6-mathematics-" + String(k + 1).padStart(3, "0"), class: "Class 6", exam: null, subject: "Mathematics",
    chapter: C[r[0]], topic: null, difficulty: r[1], type: "MCQ", question: r[2], options: r[3],
    correctAnswer: r[4], explanation: r[5], marks: 1, negativeMarks: 0
  }));
})();
