import { speak, cancelSpeech } from "@/lib/tts";

export type NurseryNarrationType = "lesson" | "instruction" | "feedback" | "navigation";

export interface NurseryVoiceScriptEntry {
  chapterId: string;
  activityId: string;
  type: NurseryNarrationType;
  text: string;
  rate?: number;
  pitch?: number;
}

export interface NurseryChapterVoicePack {
  chapterId: string;
  discoverIntro: string;
  playLearnIntro: string;
  playtimeIntro: string;
  idleHint: string;
  correctFeedback: string[];
  incorrectFeedback: string[];
}

/**
 * Consistent, warm, expressive teacher-like Nursery narrator.
 * - Cancels previous speech immediately so clips never overlap.
 * - Uses slightly slower, gentle cadence ideal for 3–4 year olds.
 */
export function speakNursery(
  text: string,
  muted: boolean,
  options?: { rate?: number; pitch?: number; onStart?: () => void; onEnd?: () => void }
): void {
  cancelSpeech();
  if (muted || !text.trim()) return;
  speak(text, {
    profile: "girl",
    rate: options?.rate ?? 0.92,
    pitch: options?.pitch ?? 1.08,
    onStart: options?.onStart,
    onEnd: options?.onEnd,
  });
}

/**
 * Dynamically announces the child's actual earned stars (1–5) in My Stars.
 * Never announces a fixed or hardcoded star count.
 */
export function announceMyStars(
  earnedStars: number,
  chapterTitle: string,
  muted: boolean
): void {
  const clamped = Math.max(1, Math.min(5, Math.round(earnedStars)));
  const starWord = clamped === 1 ? "star" : "stars";
  const praise =
    clamped === 5
      ? "Fantastic learning today!"
      : clamped >= 4
      ? "Wonderful work!"
      : clamped >= 3
      ? "Great job practicing!"
      : "Good effort! You completed the chapter!";
  speakNursery(
    `${praise} You earned ${clamped} ${starWord} in ${chapterTitle}! Tap Replay to play again, or tap Next Chapter!`,
    muted
  );
}

/**
 * Structured, chapter-specific voice-over scripts for all 10 Nursery chapters.
 */
export const NURSERY_VOICE_PACKS: Record<string, NurseryChapterVoicePack> = {
  "nur-1-understanding-numbers-1-10": {
    chapterId: "nur-1-understanding-numbers-1-10",
    discoverIntro:
      "Hello, little learner! Today we will meet the numbers from 1 to 10. Tap any big 3D number block to hear its name!",
    playLearnIntro:
      "Let's play and learn! Tap each number block and match it with the right group.",
    playtimeIntro: "Time for a fun number game! Listen carefully and choose the right number.",
    idleHint: "Tap any big number block to hear its name!",
    correctFeedback: [
      "Wonderful! You got it!",
      "That's the correct number!",
      "Amazing! Let's try another one!",
    ],
    incorrectFeedback: [
      "Good try! Let's look again.",
      "Not quite. Listen carefully and try once more.",
    ],
  },
  "nur-2-one-to-one-counting": {
    chapterId: "nur-2-one-to-one-counting",
    discoverIntro:
      "Hello, little learner! Today we are going to count some yummy berries from 1 to 5. Tap any basket to count together!",
    playLearnIntro:
      "Let's fill the berry basket! Tap the plus button to put the exact number of berries inside.",
    playtimeIntro: "Let's play a berry counting game! Listen carefully and choose or fill the right basket.",
    idleHint: "Tap a berry basket to count the berries inside!",
    correctFeedback: [
      "Great counting! You got it!",
      "Wonderful! That is the exact number of berries!",
      "Amazing counting! Let's try the next one!",
    ],
    incorrectFeedback: [
      "Good try! Let's count the berries one by one.",
      "Not quite. Let's look again together.",
    ],
  },
  "nur-3-number-quantity": {
    chapterId: "nur-3-number-quantity",
    discoverIntro:
      "Welcome to the fruit market! Every number tells us how many apples are in the basket. Tap a number from 1 to 5 to see!",
    playLearnIntro:
      "Let's match numbers and baskets! Choose the basket that matches the number shown.",
    playtimeIntro: "Time for fruit market playtime! Match each number to the exact group of apples.",
    idleHint: "Tap a number from 1 to 5 to see its matching basket!",
    correctFeedback: [
      "Wonderful! That number matches the basket!",
      "That's the correct answer!",
      "Great job matching numbers and quantities!",
    ],
    incorrectFeedback: [
      "Good try! Count the apples in each basket and try again.",
      "Not quite. Let's look carefully and try once more.",
    ],
  },
  "nur-4-number-sequence": {
    chapterId: "nur-4-number-sequence",
    discoverIntro:
      "Let's help the number train! First comes 1, then 2, then 3! Tap Play Train to watch all ten carriages line up in order.",
    playLearnIntro:
      "Let's arrange the number train! Drag or tap the mixed-up carriages into the right order.",
    playtimeIntro: "All aboard for playtime! Put the numbers in order and find what comes before and after.",
    idleHint: "Tap Play Train or tap any carriage number below!",
    correctFeedback: [
      "Wonderful! The train carriages are in the right order!",
      "Great job! You know your number order!",
      "That's the correct number!",
    ],
    incorrectFeedback: [
      "Good try! Count from 1 and try again.",
      "Not quite. Let's look at the numbers next to it.",
    ],
  },
  "nur-5-understanding-zero": {
    chapterId: "nur-5-understanding-zero",
    discoverIntro:
      "Look at this basket of apples. Take them out one by one. When there is nothing inside, we say zero!",
    playLearnIntro:
      "Let's find zero! Tap the empty container or take everything out until zero remains.",
    playtimeIntro: "Time for zero games! Find the empty container that has nothing inside.",
    idleHint: "Tap Take 1 Apple Out to see what happens when nothing is left!",
    correctFeedback: [
      "Wonderful! Nothing is inside — that means zero!",
      "That's right! Empty means zero!",
      "Great job finding zero!",
    ],
    incorrectFeedback: [
      "Good try! That one still has something inside. Look for the empty one.",
      "Not quite. Let's find the container with nothing inside.",
    ],
  },
  "nur-6-intro-addition": {
    chapterId: "nur-6-intro-addition",
    discoverIntro:
      "Welcome to the bakery! Look at the two plates of cupcakes. Tap Put Them Together to see them join into one bigger group!",
    playLearnIntro:
      "Let's put two groups together! Tap the button to combine the objects and count the total.",
    playtimeIntro: "Time for addition games! Join both groups together and choose the total.",
    idleHint: "Tap Put Them Together to join both groups!",
    correctFeedback: [
      "Wonderful! You put them together and found the total!",
      "Great adding! That's the correct answer!",
      "Amazing! Let's try the next one!",
    ],
    incorrectFeedback: [
      "Good try! Count all the objects on the big plate and try again.",
      "Not quite. Let's count them together once more.",
    ],
  },
  "nur-7-intro-subtraction": {
    chapterId: "nur-7-intro-subtraction",
    discoverIntro:
      "Look! We have five colorful balloons floating! Tap a balloon to pop it and see how taking away leaves fewer balloons.",
    playLearnIntro:
      "Let's practice taking away! Tap the objects to remove them and see how many are left.",
    playtimeIntro: "Time for taking away games! Remove the right number of objects and count what remains.",
    idleHint: "Tap any balloon to pop it!",
    correctFeedback: [
      "Wonderful! You know how many are left!",
      "Great job taking away!",
      "That's the correct answer!",
    ],
    incorrectFeedback: [
      "Good try! Count the objects that are still there and try again.",
      "Not quite. Let's look carefully and try once more.",
    ],
  },
  "nur-8-missing-numbers-patterns": {
    chapterId: "nur-8-missing-numbers-patterns",
    discoverIntro:
      "Look at the number bridge! One stepping stone is empty. Look at the numbers before and after to find the missing number!",
    playLearnIntro:
      "Let's complete the sequence! Drag or tap the missing number block into the empty spot.",
    playtimeIntro: "Time for missing number games! Choose the number that fills the empty spot.",
    idleHint: "Tap Reveal Missing Number to see which number fits!",
    correctFeedback: [
      "Wonderful! You found the missing number!",
      "Great detective work! That number fits right in!",
      "That's the correct answer!",
    ],
    incorrectFeedback: [
      "Good try! Look at the numbers before and after the gap.",
      "Not quite. Count along the stones and try once more.",
    ],
  },
  "nur-9-intro-measurement": {
    chapterId: "nur-9-intro-measurement",
    discoverIntro:
      "Look at these two pencils lined up at the red line! Let's place equal unit blocks end-to-end to measure their length!",
    playLearnIntro:
      "Let's measure! Compare long and short objects and snap equal unit blocks along each item.",
    playtimeIntro: "Time for measurement games! Compare lengths and measure using equal unit blocks.",
    idleHint: "Tap the buttons below to line up equal unit blocks!",
    correctFeedback: [
      "Wonderful measuring! You got it!",
      "Great job comparing lengths!",
      "That's the correct answer!",
    ],
    incorrectFeedback: [
      "Good try! Look closely at the red start line and compare both ends.",
      "Not quite. Let's count the blocks together and try again.",
    ],
  },
  "nur-10-everyday-math-stories": {
    chapterId: "nur-10-everyday-math-stories",
    discoverIntro:
      "Welcome to our miniature town! Listen to each short story at the toy shop and fruit shop, then watch what happens!",
    playLearnIntro:
      "Let's solve everyday math stories! First tap the story button to act it out, then choose the right number.",
    playtimeIntro: "Time for everyday math challenges! Listen to each story and find the answer.",
    idleHint: "Tap the story action button below to watch the story!",
    correctFeedback: [
      "Wonderful! You solved the math story!",
      "Great thinking! That's the correct answer!",
      "Amazing! Let's go to the next story!",
    ],
    incorrectFeedback: [
      "Good try! Count the objects in the scene and try again.",
      "Not quite. Listen to the story again and try once more.",
    ],
  },
};

export function getNurseryVoicePack(chapterId: string): NurseryChapterVoicePack {
  return (
    NURSERY_VOICE_PACKS[chapterId] || {
      chapterId,
      discoverIntro: "Hello, little learner! Let's explore this math activity together!",
      playLearnIntro: "Let's play and learn! Touch the objects to practice.",
      playtimeIntro: "Time for a fun game! Listen carefully and choose the right answer.",
      idleHint: "Tap an object on the screen to begin!",
      correctFeedback: ["Wonderful! You got it!", "Great job!"],
      incorrectFeedback: ["Good try! Let's look again."],
    }
  );
}
