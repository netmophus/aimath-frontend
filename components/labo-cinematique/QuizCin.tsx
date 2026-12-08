"use client";

import { Quiz } from "@/components/labo-adn/ui";
import { QUESTIONS_CIN, type IdQuizCin } from "@/lib/cinematiqueQuiz";
import { Panneau } from "./ui";

/** Mini-quiz corrigé (deux questions) d'une simulation : mécanisme de quiz existant du laboratoire, sans enregistrement. */
export default function QuizCin({ id }: { id: IdQuizCin }) {
  return (
    <Panneau titre="Mini-quiz">
      <Quiz questions={QUESTIONS_CIN[id]} />
    </Panneau>
  );
}
