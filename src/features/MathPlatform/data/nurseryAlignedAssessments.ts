import type { Nursery3DLessonKind } from "../nursery3d/Nursery3DScene";
import type { FoundationSceneKind } from "./foundationCurriculum";

export interface AlignedAssessmentQuestion {
  prompt: string;
  conceptKey: string;
  conceptLabel: string;
  options: string[];
  correctIndex: number;
  hint: string;
}

export interface NurseryChapterAlignment {
  chapterId: string;
  sceneEngine: "nursery3d" | "foundation3d";
  nursery3DKind?: Nursery3DLessonKind;
  foundation3DKind?: FoundationSceneKind;
  assessment: AlignedAssessmentQuestion[];
}

export const NURSERY_CHAPTER_ALIGNMENT: Record<string, NurseryChapterAlignment> = {
  // Chapter 1: Understanding Numbers 1-10
  "nur-1-understanding-numbers-1-10": {
    chapterId: "nur-1-understanding-numbers-1-10",
    sceneEngine: "nursery3d",
    nursery3DKind: "number-detective-1-10",
    assessment: [
      { prompt: "Which numeral represents THREE?", conceptKey: "nur1-id-3", conceptLabel: "Number Identification (3)", options: ["1", "3", "5", "7"], correctIndex: 1, hint: "3 has two curved bumps!" },
      { prompt: "Which numeral represents SEVEN?", conceptKey: "nur1-id-7", conceptLabel: "Number Identification (7)", options: ["4", "6", "7", "9"], correctIndex: 2, hint: "7 comes right after 6!" },
      { prompt: "Which numeral matches 5 apples?", conceptKey: "nur1-qty-5", conceptLabel: "Matches Numeral 5 to Quantity", options: ["3", "4", "5", "6"], correctIndex: 2, hint: "Count up to 5!" },
      { prompt: "Which numeral represents TEN?", conceptKey: "nur1-id-10", conceptLabel: "Number Identification (10)", options: ["1", "8", "9", "10"], correctIndex: 3, hint: "1 followed by 0 makes 10!" },
      { prompt: "Which numeral is SIX (not 9)?", conceptKey: "nur1-dist-6-9", conceptLabel: "Distinguishes 6 vs 9", options: ["6", "9", "8", "3"], correctIndex: 0, hint: "6 has its round loop at the bottom!" },
    ],
  },

  // Chapter 2: Counting and One-to-One Correspondence
  "nur-2-one-to-one-counting": {
    chapterId: "nur-2-one-to-one-counting",
    sceneEngine: "nursery3d",
    nursery3DKind: "counting-1-5",
    assessment: [
      { prompt: "When counting objects, how many times should you count each object?", conceptKey: "nur2-one-to-one", conceptLabel: "One-to-One Rule", options: ["Exactly once", "Twice", "Skip some"], correctIndex: 0, hint: "Every object gets exactly one count!" },
      { prompt: "You tap 4 apples one by one: 1, 2, 3, 4. What is the total?", conceptKey: "nur2-cardinality", conceptLabel: "Cardinality (Total Count)", options: ["3", "4", "5", "2"], correctIndex: 1, hint: "The last number you say is the total: 4!" },
      { prompt: "Count: 1, 2, 4, 5. Which number was skipped?", conceptKey: "nur2-skip-error", conceptLabel: "Detects Skipped Count", options: ["1", "2", "3", "5"], correctIndex: 2, hint: "3 was skipped between 2 and 4!" },
      { prompt: "5 strawberries placed in a circle vs. a straight line — how many strawberries?", conceptKey: "nur2-arrangement", conceptLabel: "Arrangement-Independent Counting", options: ["Still 5", "Only 3", "Now 7"], correctIndex: 0, hint: "Moving objects does not change how many there are!" },
      { prompt: "Count sequentially: 1, 2, 3, __, 5", conceptKey: "nur2-seq-4", conceptLabel: "Sequential Counting 1–5", options: ["2", "3", "4", "6"], correctIndex: 2, hint: "1, 2, 3, 4, 5!" },
    ],
  },

  // Chapter 3: Number and Quantity Relationships (Apples matching numerals)
  "nur-3-number-quantity": {
    chapterId: "nur-3-number-quantity",
    sceneEngine: "nursery3d",
    nursery3DKind: "counting-1-5",
    assessment: [
      { prompt: "Which group represents the numeral 4?", conceptKey: "nur3-rep-4", conceptLabel: "Quantity Representation (4)", options: ["2 apples", "4 apples", "6 apples"], correctIndex: 1, hint: "4 means four apples!" },
      { prompt: "A tray holds 8 balloons. Which numeral represents this quantity?", conceptKey: "nur3-rep-8", conceptLabel: "Quantity Representation (8)", options: ["6", "7", "8", "9"], correctIndex: 2, hint: "8 balloons = numeral 8!" },
      { prompt: "You need 6 blocks and have 5. How many more to match 6?", conceptKey: "nur3-build-6", conceptLabel: "Builds Target Quantity", options: ["1 more", "2 more", "3 more"], correctIndex: 0, hint: "5 and 1 more make 6!" },
      { prompt: "Which numeral represents a larger quantity: 9 or 4?", conceptKey: "nur3-compare-num", conceptLabel: "Compares Numeral Quantities", options: ["9", "4"], correctIndex: 0, hint: "9 objects is more than 4 objects!" },
      { prompt: "3 red balls and 3 blue balls — do both groups match the numeral 3?", conceptKey: "nur3-equal-qty", conceptLabel: "Equal Quantity Equivalence", options: ["Yes, both are 3", "No, they are different"], correctIndex: 0, hint: "Color does not change the quantity 3!" },
    ],
  },

  // Chapter 4: Number Sequence and Ordering (1-10 ordered 3D blocks)
  "nur-4-number-sequence": {
    chapterId: "nur-4-number-sequence",
    sceneEngine: "nursery3d",
    nursery3DKind: "number-detective-1-10",
    assessment: [
      { prompt: "Which list is in ascending order (smallest to largest)?", conceptKey: "nur4-asc-order", conceptLabel: "Ascending Number Order", options: ["1, 2, 3, 4, 5", "5, 4, 3, 2, 1", "2, 1, 4, 3, 5"], correctIndex: 0, hint: "1, 2, 3, 4, 5 goes up in order!" },
      { prompt: "What number comes right AFTER 7?", conceptKey: "nur4-after-7", conceptLabel: "Next Number in Sequence", options: ["6", "8", "9", "5"], correctIndex: 1, hint: "6, 7, 8!" },
      { prompt: "What number comes right BEFORE 6?", conceptKey: "nur4-before-6", conceptLabel: "Previous Number in Sequence", options: ["4", "5", "7", "8"], correctIndex: 1, hint: "5 comes right before 6!" },
      { prompt: "Which number sits BETWEEN 8 and 10?", conceptKey: "nur4-between-9", conceptLabel: "Number Between", options: ["7", "9", "11", "6"], correctIndex: 1, hint: "8, 9, 10!" },
      { prompt: "Arrange in ascending order: 5, 2, 8", conceptKey: "nur4-sort-3", conceptLabel: "Orders 3 Numerals", options: ["2, 5, 8", "8, 5, 2", "5, 2, 8"], correctIndex: 0, hint: "2 is smallest, then 5, then 8!" },
    ],
  },

  // Chapter 5: Understanding Zero
  "nur-5-understanding-zero": {
    chapterId: "nur-5-understanding-zero",
    sceneEngine: "foundation3d",
    foundation3DKind: "full-empty",
    assessment: [
      { prompt: "What number represents an EMPTY basket with no apples?", conceptKey: "nur5-zero-empty", conceptLabel: "Zero Means Empty", options: ["0", "1", "2", "5"], correctIndex: 0, hint: "Zero (0) means none!" },
      { prompt: "You have 3 cookies and eat all 3. How many remain?", conceptKey: "nur5-remove-to-0", conceptLabel: "Removing All Leaves Zero", options: ["0", "1", "2", "3"], correctIndex: 0, hint: "3 minus 3 equals 0!" },
      { prompt: "Which is MORE: 0 apples or 2 apples?", conceptKey: "nur5-zero-compare", conceptLabel: "Compares Zero with Positive Quantity", options: ["0 apples", "2 apples"], correctIndex: 1, hint: "2 apples is more than 0!" },
      { prompt: "If you have 2 pencils and add 0 more, how many pencils do you have?", conceptKey: "nur5-add-zero", conceptLabel: "Adding Zero Changes Nothing", options: ["0", "2", "3", "4"], correctIndex: 1, hint: "Adding 0 keeps the same 2 pencils!" },
      { prompt: "What number comes right BEFORE 1?", conceptKey: "nur5-before-1", conceptLabel: "Zero Precedes One", options: ["0", "2", "3", "10"], correctIndex: 0, hint: "0, 1, 2, 3!" },
    ],
  },

  // Chapter 6: Introduction to Addition (within 5)
  "nur-6-intro-addition": {
    chapterId: "nur-6-intro-addition",
    sceneEngine: "nursery3d",
    nursery3DKind: "counting-1-5",
    assessment: [
      { prompt: "Put 1 apple and 1 apple together: 1 + 1 = ?", conceptKey: "nur6-add-1-1", conceptLabel: "Addition Within 5 (1+1)", options: ["1", "2", "3", "4"], correctIndex: 1, hint: "1 and 1 make 2!" },
      { prompt: "2 apples + 1 apple = ?", conceptKey: "nur6-add-2-1", conceptLabel: "Addition Within 5 (2+1)", options: ["2", "3", "4", "5"], correctIndex: 1, hint: "2 and 1 more make 3!" },
      { prompt: "2 stars + 2 stars = ?", conceptKey: "nur6-add-2-2", conceptLabel: "Addition Within 5 (2+2)", options: ["3", "4", "5", "2"], correctIndex: 1, hint: "2 plus 2 equals 4!" },
      { prompt: "3 blocks + 2 blocks = ?", conceptKey: "nur6-add-3-2", conceptLabel: "Addition Within 5 (3+2)", options: ["4", "5", "6", "3"], correctIndex: 1, hint: "3 and 2 together make 5!" },
      { prompt: "What does the PLUS (+) sign mean?", conceptKey: "nur6-plus-meaning", conceptLabel: "Understands Addition Concept", options: ["Put groups together", "Take away"], correctIndex: 0, hint: "Plus (+) means putting together!" },
    ],
  },

  // Chapter 7: Taking Away (Subtraction — 3D Balloons)
  "nur-7-intro-subtraction": {
    chapterId: "nur-7-intro-subtraction",
    sceneEngine: "nursery3d",
    nursery3DKind: "counting-1-10",
    assessment: [
      { prompt: "3 balloons − 1 popped = ?", conceptKey: "nur7-sub-3-1", conceptLabel: "Subtraction Within 5 (3−1)", options: ["1", "2", "3", "4"], correctIndex: 1, hint: "3 take away 1 leaves 2!" },
      { prompt: "4 apples − 2 eaten = ?", conceptKey: "nur7-sub-4-2", conceptLabel: "Subtraction Within 5 (4−2)", options: ["1", "2", "3", "4"], correctIndex: 1, hint: "4 take away 2 leaves 2!" },
      { prompt: "5 cupcakes − 1 eaten = ?", conceptKey: "nur7-sub-5-1", conceptLabel: "Subtraction Within 5 (5−1)", options: ["3", "4", "5", "2"], correctIndex: 1, hint: "One less than 5 is 4!" },
      { prompt: "5 blocks − 3 removed = ?", conceptKey: "nur7-sub-5-3", conceptLabel: "Subtraction Within 5 (5−3)", options: ["1", "2", "3", "4"], correctIndex: 1, hint: "5 take away 3 leaves 2!" },
      { prompt: "What does the MINUS (−) sign mean?", conceptKey: "nur7-minus-meaning", conceptLabel: "Understands Subtraction Concept", options: ["Take away", "Add more"], correctIndex: 0, hint: "Minus (−) means taking away!" },
    ],
  },

  // Chapter 8: Missing Numbers and Number Patterns
  "nur-8-missing-numbers-patterns": {
    chapterId: "nur-8-missing-numbers-patterns",
    sceneEngine: "nursery3d",
    nursery3DKind: "number-detective-1-10",
    assessment: [
      { prompt: "Find the missing number: 1, 2, __, 4, 5", conceptKey: "nur8-miss-3", conceptLabel: "Missing Number (1–5)", options: ["2", "3", "4", "6"], correctIndex: 1, hint: "1, 2, 3, 4, 5!" },
      { prompt: "Find the missing number: 6, 7, __, 9, 10", conceptKey: "nur8-miss-8", conceptLabel: "Missing Number (6–10)", options: ["5", "7", "8", "9"], correctIndex: 2, hint: "6, 7, 8, 9, 10!" },
      { prompt: "Continue the counting-by-2s pattern: 2, 4, 6, __", conceptKey: "nur8-pat-2s", conceptLabel: "Skip-by-2s Number Pattern", options: ["7", "8", "9", "5"], correctIndex: 1, hint: "2, 4, 6, 8!" },
      { prompt: "What comes next in the repeating number pattern: 1, 2, 1, 2, __?", conceptKey: "nur8-pat-abab", conceptLabel: "Repeating Number Pattern", options: ["1", "2", "3", "4"], correctIndex: 0, hint: "1, 2, 1, 2... 1!" },
      { prompt: "Find the missing start: __, 2, 3, 4", conceptKey: "nur8-miss-1", conceptLabel: "Missing Starting Number", options: ["1", "5", "6", "0"], correctIndex: 0, hint: "1, 2, 3, 4!" },
    ],
  },

  // Chapter 9: Introduction to Measurement
  "nur-9-intro-measurement": {
    chapterId: "nur-9-intro-measurement",
    sceneEngine: "foundation3d",
    foundation3DKind: "long-short",
    assessment: [
      { prompt: "A pencil measures 6 unit blocks and an eraser measures 2 blocks. Which is LONGER?", conceptKey: "nur9-len-compare", conceptLabel: "Compares Measured Lengths", options: ["Pencil (6 blocks)", "Eraser (2 blocks)"], correctIndex: 0, hint: "6 blocks is longer than 2 blocks!" },
      { prompt: "Which container holds MORE water (greater capacity)?", conceptKey: "nur9-capacity", conceptLabel: "Understands Container Capacity", options: ["A water pitcher", "A teaspoon"], correctIndex: 0, hint: "A pitcher holds much more water!" },
      { prompt: "If a book is 4 blocks wide and a crayon is 4 blocks long, they are:", conceptKey: "nur9-equal-len", conceptLabel: "Equal Length Measurement", options: ["The same length", "Different lengths"], correctIndex: 0, hint: "Both measure 4 blocks!" },
      { prompt: "To measure how long your desk is, you can line up:", conceptKey: "nur9-unit-tool", conceptLabel: "Uses Non-Standard Measurement Units", options: ["Equal unit blocks", "Random toys"], correctIndex: 0, hint: "Equal-sized blocks give a fair measurement!" },
      { prompt: "A water bottle is HALF full vs. COMPLETELY full. Which holds more water?", conceptKey: "nur9-cap-level", conceptLabel: "Compares Liquid Levels", options: ["Completely full bottle", "Half full bottle"], correctIndex: 0, hint: "Completely full has more water!" },
    ],
  },

  // Chapter 10: Everyday Apple Math Stories (3D Apple Baskets)
  "nur-10-everyday-math-stories": {
    chapterId: "nur-10-everyday-math-stories",
    sceneEngine: "foundation3d",
    foundation3DKind: "more-less",
    assessment: [
      { prompt: "Riya has 2 apples and Mom gives her 2 more. How many apples now?", conceptKey: "nur10-story-add", conceptLabel: "Real-Life Addition Story", options: ["3", "4", "5", "2"], correctIndex: 1, hint: "2 + 2 = 4 apples!" },
      { prompt: "5 birds sat on a tree and 2 flew away. How many birds are left?", conceptKey: "nur10-story-sub", conceptLabel: "Real-Life Subtraction Story", options: ["2", "3", "4", "1"], correctIndex: 1, hint: "5 − 2 = 3 birds!" },
      { prompt: "3 friends are at a picnic. How many juice cups do we need so each gets 1?", conceptKey: "nur10-story-1to1", conceptLabel: "Real-Life One-to-One Problem", options: ["2 cups", "3 cups", "5 cups"], correctIndex: 1, hint: "3 friends need 3 cups!" },
      { prompt: "Aarav had 3 cookies and ate all 3. How many cookies are left?", conceptKey: "nur10-story-zero", conceptLabel: "Real-Life Zero Problem", options: ["0", "1", "2", "3"], correctIndex: 0, hint: "3 − 3 = 0 cookies left!" },
      { prompt: "There is 1 red car and 4 blue cars in the toy box. How many cars altogether?", conceptKey: "nur10-story-total", conceptLabel: "Real-Life Total Problem", options: ["3", "4", "5", "6"], correctIndex: 2, hint: "1 + 4 = 5 cars altogether!" },
    ],
  },
};

export function getAlignedChapterSpec(chapterId: string): NurseryChapterAlignment {
  return (
    NURSERY_CHAPTER_ALIGNMENT[chapterId] ||
    NURSERY_CHAPTER_ALIGNMENT["nur-1-understanding-numbers-1-10"]
  );
}
