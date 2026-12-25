export type FoundationSceneKind =
  | "big-small"
  | "tall-short"
  | "long-short"
  | "heavy-light"
  | "more-less"
  | "same-different"
  | "near-far"
  | "full-empty"
  | "inside-outside"
  | "up-down"
  | "shapes-3"
  | "shape-matching"
  | "colors-patterns"
  | "sorting-3d"
  | "grouping-3d"
  | "first-last"
  | "before-after"
  | "one-many";

export interface FoundationRound {
  prompt: string;
  targetId: string;
  successVoice: string;
  hintVoice: string;
}

export interface FoundationLesson {
  id: string;
  number: number;
  title: string;
  emoji: string;
  accentColor: string;
  sceneKind: FoundationSceneKind;
  shortGoal: string;
  rounds: FoundationRound[];
  starsReward: number;
  coinsReward: number;
}

export const MATH_FOUNDATION_LESSONS: FoundationLesson[] = [
  {
    id: "fnd-1-big-small",
    number: 1,
    title: "Big and Small",
    emoji: "🐘",
    accentColor: "#ec4899",
    sceneKind: "big-small",
    shortGoal: "Compare realistic 3D elephants by size",
    rounds: [
      { prompt: "Look at these two elephants! Touch the BIG elephant!", targetId: "big", successVoice: "Wonderful! That is the big elephant!", hintVoice: "Look closely — which elephant is bigger?" },
      { prompt: "Now touch the SMALL baby elephant!", targetId: "small", successVoice: "Excellent! That is the small baby elephant!", hintVoice: "Try the tiny baby elephant!" },
    ],
    starsReward: 3,
    coinsReward: 10,
  },
  {
    id: "fnd-2-tall-short",
    number: 2,
    title: "Tall and Short",
    emoji: "🌲",
    accentColor: "#10b981",
    sceneKind: "tall-short",
    shortGoal: "Compare tall trees and short bushes in 3D",
    rounds: [
      { prompt: "Look at the garden! Touch the TALL tree!", targetId: "tall", successVoice: "Great job! That tree is super tall!", hintVoice: "Look up high — touch the taller tree!" },
      { prompt: "Now touch the SHORT little tree!", targetId: "short", successVoice: "Awesome! That tree is short!", hintVoice: "Touch the shorter tree!" },
    ],
    starsReward: 3,
    coinsReward: 10,
  },
  {
    id: "fnd-3-long-short",
    number: 3,
    title: "Long and Short",
    emoji: "✏️",
    accentColor: "#f59e0b",
    sceneKind: "long-short",
    shortGoal: "Compare long and short 3D pencils side by side",
    rounds: [
      { prompt: "Look at the two pencils! Touch the LONG pencil!", targetId: "long", successVoice: "Yes! That pencil is long!", hintVoice: "Which pencil stretches farther?" },
      { prompt: "Now touch the SHORT pencil!", targetId: "short", successVoice: "Perfect! That pencil is short!", hintVoice: "Try the shorter pencil!" },
    ],
    starsReward: 3,
    coinsReward: 10,
  },
  {
    id: "fnd-4-heavy-light",
    number: 4,
    title: "Heavy and Light",
    emoji: "⚖️",
    accentColor: "#6366f1",
    sceneKind: "heavy-light",
    shortGoal: "Explore weight on a 3D balance scale",
    rounds: [
      { prompt: "Look at the balance scale! Touch the HEAVY stone that pushes down!", targetId: "heavy", successVoice: "Smart! The heavy stone pushes the scale down!", hintVoice: "The heavier object goes down on the scale!" },
      { prompt: "Now touch the LIGHT wooden block that lifts up!", targetId: "light", successVoice: "Awesome! The light block goes up!", hintVoice: "Touch the lighter side that is higher up!" },
    ],
    starsReward: 3,
    coinsReward: 12,
  },
  {
    id: "fnd-5-more-less",
    number: 5,
    title: "More and Less",
    emoji: "🍎",
    accentColor: "#ef4444",
    sceneKind: "more-less",
    shortGoal: "Compare two 3D woven baskets of apples",
    rounds: [
      { prompt: "Look at both fruit baskets! Touch the basket with MORE apples!", targetId: "more", successVoice: "Yummy! That basket has more apples!", hintVoice: "Look inside both baskets — which has more?" },
      { prompt: "Now touch the basket with LESS apples!", targetId: "less", successVoice: "Great! That basket has fewer apples!", hintVoice: "Try the basket with only two apples!" },
    ],
    starsReward: 3,
    coinsReward: 12,
  },
  {
    id: "fnd-6-same-different",
    number: 6,
    title: "Same and Different",
    emoji: "🔍",
    accentColor: "#8b5cf6",
    sceneKind: "same-different",
    shortGoal: "Spot which 3D object is different from the rest",
    rounds: [
      { prompt: "Look at the three objects! Touch the one that is DIFFERENT!", targetId: "different", successVoice: "Sharp eyes! You found the different object!", hintVoice: "Two objects are the same red apples — touch the different one!" },
    ],
    starsReward: 3,
    coinsReward: 10,
  },
  {
    id: "fnd-7-near-far",
    number: 7,
    title: "Near and Far",
    emoji: "🏡",
    accentColor: "#0ea5e9",
    sceneKind: "near-far",
    shortGoal: "Discover nearby vs. distant objects in 3D space",
    rounds: [
      { prompt: "Look at the 3D table! Touch the apple that is NEAR to you!", targetId: "near", successVoice: "Great! That apple is right near you!", hintVoice: "Touch the closer apple in front!" },
      { prompt: "Now touch the apple that is FAR away!", targetId: "far", successVoice: "Awesome! That apple is far away!", hintVoice: "Touch the apple farther back!" },
    ],
    starsReward: 3,
    coinsReward: 10,
  },
  {
    id: "fnd-8-full-empty",
    number: 8,
    title: "Full and Empty",
    emoji: "🥛",
    accentColor: "#06b6d4",
    sceneKind: "full-empty",
    shortGoal: "Compare full and empty 3D glass water containers",
    rounds: [
      { prompt: "Look at both glasses! Touch the FULL glass of water!", targetId: "full", successVoice: "Splash! That glass is completely full!", hintVoice: "Touch the glass filled with blue water!" },
      { prompt: "Now touch the EMPTY glass!", targetId: "empty", successVoice: "Yes! That glass is empty!", hintVoice: "Touch the glass with no water inside!" },
    ],
    starsReward: 3,
    coinsReward: 12,
  },
  {
    id: "fnd-9-inside-outside",
    number: 9,
    title: "Inside and Outside",
    emoji: "📦",
    accentColor: "#d97706",
    sceneKind: "inside-outside",
    shortGoal: "Identify toys inside vs. outside a 3D wooden box",
    rounds: [
      { prompt: "Look at the wooden box! Touch the red ball INSIDE the box!", targetId: "inside", successVoice: "Wonderful! That ball is inside the box!", hintVoice: "Look inside the open wooden box!" },
      { prompt: "Now touch the blue ball OUTSIDE the box!", targetId: "outside", successVoice: "Great job! That ball is outside the box!", hintVoice: "Touch the ball sitting outside next to the box!" },
    ],
    starsReward: 3,
    coinsReward: 10,
  },
  {
    id: "fnd-10-up-down",
    number: 10,
    title: "Up and Down",
    emoji: "🎈",
    accentColor: "#f43f5e",
    sceneKind: "up-down",
    shortGoal: "Explore floating UP high vs. resting DOWN low",
    rounds: [
      { prompt: "Look! Touch the balloon floating UP high in the sky!", targetId: "up", successVoice: "Woohoo! The balloon floats UP high!", hintVoice: "Look up at the floating red balloon!" },
      { prompt: "Now touch the ball resting DOWN on the table!", targetId: "down", successVoice: "Yes! The ball is DOWN on the table!", hintVoice: "Touch the blue ball down on the table!" },
    ],
    starsReward: 3,
    coinsReward: 10,
  },
  {
    id: "fnd-11-shapes-around-us",
    number: 11,
    title: "Shapes Around Us",
    emoji: "🔺",
    accentColor: "#3b82f6",
    sceneKind: "shapes-3",
    shortGoal: "Touch & spin 3D Circle, Square, and Triangle",
    rounds: [
      { prompt: "Look at the 3D shapes! Touch the CIRCLE!", targetId: "circle", successVoice: "Awesome! A circle is round like a ball!", hintVoice: "Touch the round pink circle!" },
      { prompt: "Now touch the SQUARE!", targetId: "square", successVoice: "Great! A square has 4 equal sides!", hintVoice: "Touch the blue square!" },
      { prompt: "Now touch the TRIANGLE!", targetId: "triangle", successVoice: "Fantastic! A triangle has 3 sides!", hintVoice: "Touch the yellow triangle!" },
    ],
    starsReward: 4,
    coinsReward: 12,
  },
  {
    id: "fnd-12-shape-matching",
    number: 12,
    title: "Shape Matching",
    emoji: "🧩",
    accentColor: "#6366f1",
    sceneKind: "shape-matching",
    shortGoal: "Match the 3D shape that looks just like the target",
    rounds: [
      { prompt: "Find the matching round CIRCLE shape!", targetId: "circle", successVoice: "Perfect match! Both are circles!", hintVoice: "Look for the round pink circle!" },
      { prompt: "Now find the matching TRIANGLE shape!", targetId: "triangle", successVoice: "You matched the triangle!", hintVoice: "Look for the 3-sided yellow triangle!" },
    ],
    starsReward: 3,
    coinsReward: 12,
  },
  {
    id: "fnd-13-colors-patterns",
    number: 13,
    title: "Colors and Patterns",
    emoji: "🌈",
    accentColor: "#ec4899",
    sceneKind: "colors-patterns",
    shortGoal: "Discover repeating Red–Blue–Red–Blue 3D blocks",
    rounds: [
      { prompt: "Look at the pattern: Red, Blue, Red... Touch the BLUE block to continue!", targetId: "blue", successVoice: "Brilliant! Red, Blue, Red, Blue!", hintVoice: "After Red comes Blue!" },
    ],
    starsReward: 3,
    coinsReward: 12,
  },
  {
    id: "fnd-14-sorting",
    number: 14,
    title: "Sorting and Classification",
    emoji: "🧺",
    accentColor: "#14b8a6",
    sceneKind: "sorting-3d",
    shortGoal: "Sort 3D fruits and wooden blocks into matching groups",
    rounds: [
      { prompt: "Let's sort! Touch the red FRUIT apple!", targetId: "fruit", successVoice: "Yum! That belongs in the fruit basket!", hintVoice: "Touch the glossy red apple!" },
      { prompt: "Now touch the blue TOY block!", targetId: "toy", successVoice: "Great sorting! That belongs in the toy box!", hintVoice: "Touch the blue wooden block!" },
    ],
    starsReward: 3,
    coinsReward: 12,
  },
  {
    id: "fnd-15-grouping",
    number: 15,
    title: "Grouping Similar Objects",
    emoji: "🍏",
    accentColor: "#22c55e",
    sceneKind: "grouping-3d",
    shortGoal: "Identify groups of similar 3D objects together",
    rounds: [
      { prompt: "Touch the group of RED APPLES!", targetId: "apples", successVoice: "Awesome! All the apples are grouped together!", hintVoice: "Touch the group with red apples!" },
    ],
    starsReward: 3,
    coinsReward: 10,
  },
  {
    id: "fnd-16-first-last",
    number: 16,
    title: "First and Last",
    emoji: "🚂",
    accentColor: "#f97316",
    sceneKind: "first-last",
    shortGoal: "Find the FIRST and LAST block in a 3D line",
    rounds: [
      { prompt: "Look at the line of blocks! Touch the FIRST block on the left!", targetId: "first", successVoice: "Yes! That is the very FIRST block!", hintVoice: "Touch the block at the start on the left!" },
      { prompt: "Now touch the LAST block on the right!", targetId: "last", successVoice: "Great job! That is the LAST block!", hintVoice: "Touch the block at the very end on the right!" },
    ],
    starsReward: 3,
    coinsReward: 12,
  },
  {
    id: "fnd-17-before-after",
    number: 17,
    title: "Before and After",
    emoji: "➡️",
    accentColor: "#0ea5e9",
    sceneKind: "before-after",
    shortGoal: "Spot what comes BEFORE and AFTER the middle object",
    rounds: [
      { prompt: "Look at the yellow block in the middle! Touch the block BEFORE it!", targetId: "before", successVoice: "Wonderful! That comes right before!", hintVoice: "Touch the block to the left of the middle!" },
      { prompt: "Now touch the block AFTER the middle!", targetId: "after", successVoice: "Awesome! That comes right after!", hintVoice: "Touch the block to the right of the middle!" },
    ],
    starsReward: 3,
    coinsReward: 12,
  },
  {
    id: "fnd-18-one-many",
    number: 18,
    title: "One and Many",
    emoji: "🧺",
    accentColor: "#eab308",
    sceneKind: "one-many",
    shortGoal: "Compare ONE single apple vs. MANY apples",
    rounds: [
      { prompt: "Touch the side with ONE single apple!", targetId: "one", successVoice: "Yes! Just ONE shiny apple!", hintVoice: "Touch the side with only 1 apple!" },
      { prompt: "Now touch the side with MANY apples!", targetId: "many", successVoice: "Hooray! That side has MANY apples!", hintVoice: "Touch the basket full of many apples!" },
    ],
    starsReward: 4,
    coinsReward: 15,
  },
];
